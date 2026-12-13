// `mfp-<env>-svc-identidade-familia`: functions and routes of the identity service (ADR-0033) and its event flow
// (03-cqrs-e-eventos): write table Stream -> EventBridge Pipe (outbox items only, enriched into the CloudEvent) ->
// environment bus -> rule `mfp.family.*` -> SQS (+ DLQ) -> projector -> read table.
import { Duration, RemovalPolicy, SecretValue, Stack, type StackProps } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import type { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as kms from 'aws-cdk-lib/aws-kms';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as pipes from 'aws-cdk-lib/aws-pipes';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { pseudonymSecretName } from '../data-stack.ts';
import { dlqAlarm, lambdaAlarms, queueAgeAlarm, ruleAlarm, tableAlarms, type AlarmTarget } from '../observability/alarms.ts';
import { infraFunction, serviceDist } from '../paths.ts';
import { SERVICE } from './identidade-familia-data-stack.ts';

export interface IdentidadeFamiliaStackProps extends StackProps {
  readonly key: kms.IKey;
  readonly writeTable: dynamodb.ITableV2;
  readonly readTable: dynamodb.ITableV2;
  readonly bus: events.IEventBus;
  readonly api: apigw.HttpApi;
  readonly authorizer: HttpJwtAuthorizer;
  readonly version: string;
  /** Alarm topic of the environment (`mfp-<env>-observability`). */
  readonly alarms: AlarmTarget;
}

const SLUG = 'family';
const SOURCE = `mfp/servico-${SERVICE}`;

export class IdentidadeFamiliaStack extends Stack {
  constructor(scope: Construct, id: string, config: EnvConfig, props: IdentidadeFamiliaStackProps) {
    super(scope, id, props);
    const prefix = `mfp-${config.name}-${SERVICE}`;
    const common = {
      SERVICE_ENV: config.name,
      SERVICE_VERSION: props.version,
      STORE: 'dynamodb',
      TOKEN_CIPHER: 'kms',
      INVITE_TOKEN_KMS_KEY_ID: props.key.keyArn,
      INVITE_BASE_URL: config.domain.origin,
      NODE_OPTIONS: '--enable-source-maps',
    };

    const fn = (name: string, code: string, handler: string, environment: Record<string, string>, timeout = 10) =>
      new lambda.Function(this, name, {
        functionName: `${prefix}-${name.toLowerCase()}`,
        runtime: lambda.Runtime.NODEJS_26_X,
        architecture: lambda.Architecture.ARM_64,
        tracing: lambda.Tracing.ACTIVE,
        code: lambda.Code.fromAsset(code),
        handler,
        memorySize: 512,
        timeout: Duration.seconds(timeout),
        environment: { ...common, ...environment },
        logGroup: new logs.LogGroup(this, `${name}Logs`, {
          logGroupName: `/aws/lambda/${prefix}-${name.toLowerCase()}`,
          retention: config.observability.logRetentionDays,
          removalPolicy: RemovalPolicy.DESTROY,
        }),
      });

    // Command side: writes the aggregate and the outbox in one transaction; seals invite tokens with KMS (ADR-0041).
    // HMAC key of actor_hash/family_hash (secret created by `mfp-<env>-data`, resolved by CloudFormation at deploy): the
    // HTTP apps refuse to start in prod without it, and outside prod they would fall back to the development key that
    // is published in the repository.
    const pseudonym = { PSEUDONYM_SECRET: SecretValue.secretsManager(pseudonymSecretName(config.name)).unsafeUnwrap() };
    const command = fn('Command', serviceDist(SERVICE, 'command-side'), 'index.handler', {
      TABLE_NAME: props.writeTable.tableName,
      ...pseudonym,
    });
    props.writeTable.grantReadWriteData(command);
    props.key.grantEncrypt(command);

    // Query side: reads its projections; opens invite tokens for "share again" (ADR-0041).
    const query = fn('Query', serviceDist(SERVICE, 'query-side', 'query-api'), 'index.handler', {
      TABLE_NAME: props.readTable.tableName,
      WRITE_TABLE_NAME: props.writeTable.tableName,
      ...pseudonym,
    });
    props.readTable.grantReadData(query);
    props.key.grantDecrypt(query);

    // Projector: SQS -> read table (reads the state the thin events point to from the write table).
    const projector = fn(
      'Projector',
      serviceDist(SERVICE, 'query-side', 'projector'),
      'index.handler',
      // The projector logs `family_hash` too, so it needs the same HMAC key (refuses to start in prod without it).
      { TABLE_NAME: props.readTable.tableName, WRITE_TABLE_NAME: props.writeTable.tableName, ...pseudonym },
      30,
    );
    props.readTable.grantReadWriteData(projector);
    props.writeTable.grantReadData(projector);

    const dlq = new sqs.Queue(this, 'ProjectorDlq', {
      queueName: `${prefix}-projector-dlq`,
      retentionPeriod: Duration.days(14),
      encryption: sqs.QueueEncryption.SQS_MANAGED,
    });
    const queue = new sqs.Queue(this, 'ProjectorQueue', {
      queueName: `${prefix}-projector`,
      visibilityTimeout: Duration.seconds(180),
      encryption: sqs.QueueEncryption.SQS_MANAGED,
      deadLetterQueue: { queue: dlq, maxReceiveCount: 5 },
    });
    projector.addEventSource(new SqsEventSource(queue, { batchSize: 10, reportBatchItemFailures: true }));
    const projectorRule = new events.Rule(this, 'FamilyEvents', {
      ruleName: `${prefix}-projector`,
      eventBus: props.bus,
      eventPattern: { source: [SOURCE], detailType: [{ prefix: `mfp.${SLUG}.` }] as unknown as string[] },
      targets: [new targets.SqsQueue(queue)],
    });

    // Outbox relay: Pipe from the write table Stream (only new `Event` items) to the bus, the enrichment turning
    // the DynamoDB image into the CloudEvent (the `detail` every consumer reads).
    const enricher = new lambda.Function(this, 'OutboxEnricher', {
      functionName: `${prefix}-outbox-enricher`,
      runtime: lambda.Runtime.NODEJS_26_X,
      architecture: lambda.Architecture.ARM_64,
      tracing: lambda.Tracing.ACTIVE,
      code: lambda.Code.fromAsset(infraFunction('outbox-enricher')),
      handler: 'index.handler',
      memorySize: 128,
      timeout: Duration.seconds(10),
      logGroup: new logs.LogGroup(this, 'OutboxEnricherLogs', {
        logGroupName: `/aws/lambda/${prefix}-outbox-enricher`,
        retention: config.observability.logRetentionDays,
        removalPolicy: RemovalPolicy.DESTROY,
      }),
    });
    // Records the Pipe still cannot deliver after its retries land here instead of being dropped: a lost outbox record
    // would leave the read model behind for good (no later event repairs it until the family changes again).
    const outboxDlq = new sqs.Queue(this, 'OutboxDlq', {
      queueName: `${prefix}-outbox-dlq`,
      retentionPeriod: Duration.days(14),
      encryption: sqs.QueueEncryption.SQS_MANAGED,
      enforceSSL: true,
    });
    const pipeRole = new iam.Role(this, 'OutboxPipeRole', { assumedBy: new iam.ServicePrincipal('pipes.amazonaws.com') });
    outboxDlq.grantSendMessages(pipeRole);
    props.writeTable.grantStreamRead(pipeRole);
    props.key.grantDecrypt(pipeRole);
    enricher.grantInvoke(pipeRole);
    props.bus.grantPutEventsTo(pipeRole);
    const streamArn = props.writeTable.tableStreamArn;
    if (!streamArn) throw new Error('write table without stream');
    const pipe = new pipes.CfnPipe(this, 'OutboxPipe', {
      name: `${prefix}-outbox`,
      roleArn: pipeRole.roleArn,
      source: streamArn,
      sourceParameters: {
        dynamoDbStreamParameters: {
          startingPosition: 'LATEST',
          batchSize: 10,
          maximumRetryAttempts: 10,
          deadLetterConfig: { arn: outboxDlq.queueArn },
        },
        filterCriteria: {
          filters: [{ pattern: JSON.stringify({ eventName: ['INSERT'], dynamodb: { NewImage: { entity: { S: ['Event'] } } } }) }],
        },
      },
      enrichment: enricher.functionArn,
      target: props.bus.eventBusArn,
      targetParameters: { eventBridgeEventBusParameters: { source: SOURCE, detailType: '$.type' } },
    });
    // Pipes checks the dead-letter queue by sending to it while the pipe stabilizes: the role's policy and the queue
    // (with its policy) must exist first, or the create/update fails with "Error occurred while sending message to SQS".
    pipe.node.addDependency(pipeRole, outboxDlq);

    // Minimum alarms of the service (ADR-0011; alertas-e-slos §2).
    const target = props.alarms;
    for (const [id, f, name] of [
      ['Command', command, 'command'],
      ['Query', query, 'query'],
      ['Projector', projector, 'projector'],
      ['OutboxEnricher', enricher, 'outbox-enricher'],
    ] as const) {
      lambdaAlarms(this, target, `${id}Alarms`, f, `${SERVICE}-${name}`);
    }
    dlqAlarm(this, target, 'ProjectorDlqAlarm', dlq, `${SERVICE}-projector`);
    dlqAlarm(this, target, 'OutboxDlqAlarm', outboxDlq, `${SERVICE}-outbox`);
    queueAgeAlarm(this, target, 'ProjectorQueueAge', queue, `${SERVICE}-projector`);
    ruleAlarm(this, target, 'ProjectorRuleAlarm', projectorRule.ruleName, props.bus.eventBusName);
    tableAlarms(this, target, 'WriteTableAlarms', props.writeTable, `${SERVICE}-write`);
    tableAlarms(this, target, 'ReadTableAlarms', props.readTable, `${SERVICE}-read`);

    // Routes (ADR-0018 paths). GetInvitePreview is the only query without login (RN-IDF-CONVITE-015).
    const commands = new HttpLambdaIntegration('CommandIntegration', command);
    const queries = new HttpLambdaIntegration('QueryIntegration', query);
    props.api.addRoutes({
      path: `/api/${SLUG}/v1/commands/{name}`,
      methods: [apigw.HttpMethod.POST],
      integration: commands,
      authorizer: props.authorizer,
    });
    props.api.addRoutes({ path: `/api/${SLUG}/v1/queries/{name}`, methods: [apigw.HttpMethod.GET], integration: queries, authorizer: props.authorizer });
    props.api.addRoutes({ path: `/api/${SLUG}/v1/queries/GetInvitePreview`, methods: [apigw.HttpMethod.GET], integration: queries });
  }
}
