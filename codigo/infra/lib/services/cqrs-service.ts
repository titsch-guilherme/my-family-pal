// Building blocks shared by the stacks of the CQRS services (ADR-0033, 03-cqrs-e-eventos): the service Lambdas, the
// projector queue (+ DLQ) and its subscriptions on the environment bus, the outbox relay (write table Stream ->
// EventBridge Pipe -> bus) and the command/query routes (ADR-0018). Every resource is created directly in the given
// stack, under the construct ids the identity stack always used, so moving code here changes no logical id. Every
// function has X-Ray active tracing and every service gets the same minimum alarms (ADR-0011, alertas-e-slos §2).
import { Duration, type Stack } from 'aws-cdk-lib';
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
import type * as s3 from 'aws-cdk-lib/aws-s3';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { pseudonymSecretName } from '../data-stack.ts';
import { dlqAlarm, type AlarmTarget } from '../observability/alarms.ts';
import { infraFunction, serviceDist } from '../paths.ts';
import { retainInProd } from '../removal.ts';
import { SERVICE as FAMILY_SERVICE } from './identidade-familia-data-stack.ts';

/** `source` of the events a service publishes on the bus (the Pipe sets it; the CloudEvent carries the same value). */
export const eventSource = (service: string): string => `mfp/servico-${service}`;

export type ServiceFunctionFactory = (
  name: string,
  code: string,
  handler: string,
  environment: Record<string, string>,
  timeout?: number,
  memorySize?: number,
) => lambda.Function;

/**
 * Node 26 arm64 functions named `<prefix>-<name>`, with X-Ray active tracing, each with its own log group and the
 * environment's retention.
 */
export const serviceFunctions =
  (scope: Stack, prefix: string, config: EnvConfig, common: Record<string, string>): ServiceFunctionFactory =>
  (name, code, handler, environment, timeout = 10, memorySize = 512) =>
    new lambda.Function(scope, name, {
      functionName: `${prefix}-${name.toLowerCase()}`,
      runtime: lambda.Runtime.NODEJS_26_X,
      architecture: lambda.Architecture.ARM_64,
      tracing: lambda.Tracing.ACTIVE,
      code: lambda.Code.fromAsset(code),
      handler,
      memorySize,
      timeout: Duration.seconds(timeout),
      environment: { ...common, ...environment },
      logGroup: new logs.LogGroup(scope, `${name}Logs`, {
        logGroupName: `/aws/lambda/${prefix}-${name.toLowerCase()}`,
        retention: config.observability.logRetentionDays,
        removalPolicy: retainInProd(config),
      }),
    });

export interface PseudonymSecretAccess {
  /** Only the secret's name (`PSEUDONYM_SECRET_ID`): the function reads the value at the cold start. */
  readonly variables: Readonly<Record<string, string>>;
  /** Lets a function read the secret, decrypting with the environment key only through Secrets Manager. */
  readonly grantRead: (fn: lambda.IFunction) => void;
}

/**
 * HMAC key of `actor_hash`/`family_hash` (secret created by `mfp-<env>-data`). Only its name goes into the Lambda
 * configuration and the service reads the value at the cold start (`resolveSecretVariables` of the service kit): a
 * resolved value would sit in the function's variables, readable by anyone with `lambda:GetFunctionConfiguration`
 * (TRV-009). The HTTP apps and the workers refuse to start in prod without it.
 */
export const pseudonymSecretAccess = (scope: Stack, config: EnvConfig, key: kms.IKey): PseudonymSecretAccess => {
  const name = pseudonymSecretName(config.name);
  const secret = secretsmanager.Secret.fromSecretNameV2(scope, 'PseudonymSecret', name);
  return {
    variables: { PSEUDONYM_SECRET_ID: name },
    grantRead: (fn) => {
      secret.grantRead(fn);
      fn.addToRolePolicy(
        new iam.PolicyStatement({
          actions: ['kms:Decrypt'],
          resources: [key.keyArn],
          conditions: { StringEquals: { 'kms:ViaService': `secretsmanager.${scope.region}.amazonaws.com` } },
        }),
      );
    },
  };
};

/** Queue of a worker with its DLQ (5 receives, 14 days): `<id>Queue` and `<id>Dlq`. `deliveryDelay`: how long a message waits before the first receive. */
export const workerQueue = (scope: Stack, id: string, name: string, timeout: number, deliveryDelay?: Duration): { queue: sqs.Queue; dlq: sqs.Queue } => {
  const common = { encryption: sqs.QueueEncryption.SQS_MANAGED, enforceSSL: true };
  const dlq = new sqs.Queue(scope, `${id}Dlq`, { ...common, queueName: `${name}-dlq`, retentionPeriod: Duration.days(14) });
  const queue = new sqs.Queue(scope, `${id}Queue`, {
    ...common,
    queueName: name,
    visibilityTimeout: Duration.seconds(6 * timeout),
    ...(deliveryDelay ? { deliveryDelay } : {}),
    deadLetterQueue: { queue: dlq, maxReceiveCount: 5 },
  });
  return { queue, dlq };
};

/** Queue of a projector with its DLQ (5 receives, 14 days), feeding the function with partial batch failures. */
export const projectorQueue = (scope: Stack, prefix: string, projector: lambda.Function, name: 'Projector' | 'Timeline' = 'Projector'): { queue: sqs.Queue; dlq: sqs.Queue } => {
  const dlq = new sqs.Queue(scope, `${name}Dlq`, {
    queueName: `${prefix}-${name.toLowerCase()}-dlq`,
    retentionPeriod: Duration.days(14),
    encryption: sqs.QueueEncryption.SQS_MANAGED,
    enforceSSL: true,
  });
  const queue = new sqs.Queue(scope, `${name}Queue`, {
    queueName: `${prefix}-${name.toLowerCase()}`,
    visibilityTimeout: Duration.seconds(180),
    encryption: sqs.QueueEncryption.SQS_MANAGED,
    enforceSSL: true,
    deadLetterQueue: { queue: dlq, maxReceiveCount: 5 },
  });
  projector.addEventSource(new SqsEventSource(queue, { batchSize: 10, reportBatchItemFailures: true }));
  return { queue, dlq };
};

interface AccountReaction {
  readonly bus: events.IEventBus;
  readonly alarms: AlarmTarget;
  readonly service: string;
}

/** An event -> SQS (+ DLQ, 5 receives, 14 days) -> `fn`, so a failure is retried and never lost. */
export const eventReaction = (
  scope: Stack,
  prefix: string,
  fn: lambda.Function,
  { bus, alarms, service, id, name, rule, events: names, source = eventSource(FAMILY_SERVICE) }: AccountReaction & { /** The family service, unless told. */ readonly source?: string; readonly id: string; readonly name: string; readonly rule: string; /** Prefixes of the types of the events. */ readonly events: readonly string[] },
): void => {
  const dlq = new sqs.Queue(scope, `${id}Dlq`, {
    queueName: `${prefix}-${name}-dlq`,
    retentionPeriod: Duration.days(14),
    encryption: sqs.QueueEncryption.SQS_MANAGED,
    enforceSSL: true,
  });
  const queue = new sqs.Queue(scope, `${id}Queue`, {
    queueName: `${prefix}-${name}`,
    visibilityTimeout: Duration.seconds(180),
    encryption: sqs.QueueEncryption.SQS_MANAGED,
    enforceSSL: true,
    deadLetterQueue: { queue: dlq, maxReceiveCount: 5 },
  });
  fn.addEventSource(new SqsEventSource(queue, { batchSize: 10, reportBatchItemFailures: true }));
  new events.Rule(scope, rule, {
    ruleName: `${prefix}-${name}`,
    eventBus: bus,
    eventPattern: { source: [source], detailType: names.map((prefix) => ({ prefix })) as unknown as string[] },
    targets: [new targets.SqsQueue(queue)],
  });
  dlqAlarm(scope, alarms, `${id}DlqAlarm`, dlq, `${service}-${name}`);
};

/** Reaction of a service to a deleted account (RN-IDF-AUTH-010). */
export const accountErasure = (scope: Stack, prefix: string, erasure: lambda.Function, { alsoOf = [], ...props }: AccountReaction & { /** Prefixes of other events the function also takes. */ readonly alsoOf?: readonly string[] }): void =>
  eventReaction(scope, prefix, erasure, { ...props, id: 'AccountErasure', name: 'account-erasure', rule: 'AccountDeleted', events: ['mfp.family.UserAccountDeleted.', ...alsoOf] });

/** `tables`: ARNs. Part of a service in the copy of the data a person asked for: reads what it keeps and writes it in the bucket of the exports (RF-BKO-ACAO-007). */
export const dataExport = (
  scope: Stack,
  prefix: string,
  fn: lambda.Function,
  { exports, key, tables, pseudonym, ...props }: AccountReaction & { readonly exports: s3.IBucket; readonly key: kms.IKey; readonly tables: readonly string[]; readonly pseudonym: PseudonymSecretAccess },
): void => {
  fn.addEnvironment('EXPORT_BUCKET', exports.bucketName);
  fn.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:PutObject'], resources: [exports.arnForObjects('*/parts/*')] }));
  fn.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:GetItem', 'dynamodb:Query'], resources: [...tables] }));
  key.grantEncryptDecrypt(fn);
  pseudonym.grantRead(fn);
  eventReaction(scope, prefix, fn, { ...props, id: 'DataExport', name: 'data-export', rule: 'DataExportRequested', events: ['mfp.family.UserDataExportRequested.'] });
};

/** Seconds to erase a family; what is left goes on in the next try. */
const ERASURE_TIMEOUT = 120;
/** The most SQS allows: what was under way when the family was deleted (commands, projections, calendars to disconnect, reminders to cancel) has landed by then. */
const ERASURE_DELAY = Duration.minutes(15);

/**
 * Erasure of what a service keeps about a deleted family (RN-IDF-FAMILIA-009, RNF-PRIV-006), in every environment. The rule
 * and the queue are its own, so sending old events again to another subscriber never erases anything.
 * `ofMembers`: also of a member who is no longer in the family (RN-IDF-FAMILIA-008, RN-IDF-AUTH-010).
 * `commits`: it also changes documents by the transactions of the commands, which read and check before they write.
 * `partitions`: the partitions it reaches (`dynamodb:LeadingKeys`), never the ones that belong to no family.
 */
export const dataErasure = (
  scope: Stack,
  prefix: string,
  fn: ServiceFunctionFactory,
  { bus, alarms, service, key, variables, tables, partitions = ['FAMILY#*'], ofMembers = false, commits = false, pseudonym }: AccountReaction & { readonly key: kms.IKey; readonly variables: Record<string, string>; /** ARNs. */ readonly tables: readonly string[]; readonly partitions?: readonly string[]; readonly ofMembers?: boolean; readonly commits?: boolean; readonly pseudonym: PseudonymSecretAccess },
): void => {
  const erasure = fn('DataErasure', serviceDist(service, 'command-side', 'data-erasure'), 'index.handler', { ...variables, ...pseudonym.variables }, ERASURE_TIMEOUT);
  erasure.addToRolePolicy(
    new iam.PolicyStatement({
      actions: ['dynamodb:Query', 'dynamodb:BatchWriteItem', 'dynamodb:PutItem', 'dynamodb:DeleteItem', ...(commits ? ['dynamodb:GetItem', 'dynamodb:BatchGetItem', 'dynamodb:ConditionCheckItem'] : [])],
      resources: [...tables],
      conditions: { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': [...partitions] } },
    }),
  );
  key.grantEncryptDecrypt(erasure);
  pseudonym.grantRead(erasure);
  const { queue, dlq } = workerQueue(scope, 'DataErasure', `${prefix}-data-erasure`, ERASURE_TIMEOUT, ERASURE_DELAY);
  erasure.addEventSource(new SqsEventSource(queue, { batchSize: 1, maxConcurrency: 2, reportBatchItemFailures: true }));
  subscribeTo(scope, 'DataErasureRule', { ruleName: `${prefix}-data-erasure`, bus, source: eventSource(FAMILY_SERVICE), slug: 'family', types: ['FamilyDeleted', ...(ofMembers ? ['MemberLeft', 'MemberRemoved'] : [])], queue });
  dlqAlarm(scope, alarms, 'DataErasureDlqAlarm', dlq, `${service}-data-erasure`);
};

/** Functions behind the routes of a service, for another API that serves the same routes. */
export interface ServiceSides {
  readonly slug: string;
  readonly command: lambda.IFunction;
  readonly query: lambda.IFunction;
}

/** `detail-type` of what the commands publish on the bus themselves, before the Pipe delivers it (`DIRECT` of the service kit). */
export const direct = (type: string): string => `direct.${type}`;

/**
 * What the projections of the family in the other services take before the Pipe: only the entry of a member. It is the first
 * event about them, so nothing can come ahead of it; the later ones build on each other and need the order of the Pipe.
 */
export const DIRECT_FAMILY_EVENTS: readonly string[] = [direct('mfp.family.MemberJoined.')];

/**
 * Rule on the environment bus: events of `source` whose type starts with `mfp.<slug>.` go to the queue (ADR-0019).
 * `early`: prefixes the queue also takes by the direct path; its consumer must stand their arriving twice and out of order.
 */
export const subscribe = (
  scope: Stack,
  id: string,
  props: { ruleName: string; bus: events.IEventBus; source: string; slug: string; queue: sqs.IQueue; early?: readonly string[] },
): events.Rule =>
  new events.Rule(scope, id, {
    ruleName: props.ruleName,
    eventBus: props.bus,
    eventPattern: { source: [props.source], detailType: [`mfp.${props.slug}.`, ...(props.early ?? [])].map((prefix) => ({ prefix })) as unknown as string[] },
    targets: [new targets.SqsQueue(props.queue)],
  });

/** The same, for a consumer of only some of the events of `source`. */
export const subscribeTo = (
  scope: Stack,
  id: string,
  props: { ruleName: string; bus: events.IEventBus; source: string; slug: string; types: readonly string[]; queue: sqs.IQueue },
): events.Rule =>
  new events.Rule(scope, id, {
    ruleName: props.ruleName,
    eventBus: props.bus,
    eventPattern: { source: [props.source], detailType: props.types.map((type) => ({ prefix: `mfp.${props.slug}.${type}.` })) as unknown as string[] },
    targets: [new targets.SqsQueue(props.queue)],
  });

/**
 * Outbox relay: Pipe from the write table Stream (only new `Event` items) to the bus, the enrichment turning the
 * DynamoDB image into the CloudEvent (the `detail` every consumer reads).
 */
export const outboxRelay = (
  scope: Stack,
  prefix: string,
  config: EnvConfig,
  props: { writeTable: dynamodb.ITableV2; key: kms.IKey; bus: events.IEventBus; source: string },
): { pipe: pipes.CfnPipe; enricher: lambda.Function; outboxDlq: sqs.Queue } => {
  const enricher = new lambda.Function(scope, 'OutboxEnricher', {
    functionName: `${prefix}-outbox-enricher`,
    runtime: lambda.Runtime.NODEJS_26_X,
    architecture: lambda.Architecture.ARM_64,
    tracing: lambda.Tracing.ACTIVE,
    code: lambda.Code.fromAsset(infraFunction('outbox-enricher')),
    handler: 'index.handler',
    memorySize: 128,
    timeout: Duration.seconds(10),
    logGroup: new logs.LogGroup(scope, 'OutboxEnricherLogs', {
      logGroupName: `/aws/lambda/${prefix}-outbox-enricher`,
      retention: config.observability.logRetentionDays,
      removalPolicy: retainInProd(config),
    }),
  });
  // Records the Pipe still cannot deliver after its retries land here instead of being dropped: a lost outbox record
  // would leave the read model behind for good (no later event repairs it until the aggregate changes again).
  const outboxDlq = new sqs.Queue(scope, 'OutboxDlq', {
    queueName: `${prefix}-outbox-dlq`,
    retentionPeriod: Duration.days(14),
    encryption: sqs.QueueEncryption.SQS_MANAGED,
    enforceSSL: true,
  });
  const pipeRole = new iam.Role(scope, 'OutboxPipeRole', { assumedBy: new iam.ServicePrincipal('pipes.amazonaws.com') });
  outboxDlq.grantSendMessages(pipeRole);
  props.writeTable.grantStreamRead(pipeRole);
  props.key.grantDecrypt(pipeRole);
  enricher.grantInvoke(pipeRole);
  props.bus.grantPutEventsTo(pipeRole);
  const streamArn = props.writeTable.tableStreamArn;
  if (!streamArn) throw new Error('write table without stream');
  const pipe = new pipes.CfnPipe(scope, 'OutboxPipe', {
    name: `${prefix}-outbox`,
    roleArn: pipeRole.roleArn,
    source: streamArn,
    sourceParameters: {
      dynamoDbStreamParameters: {
        // A replaced pipe skips what was written while it did not exist (TRV-007): see the outbox runbook in
        // 07-devops/operacao. TRIM_HORIZON would resend 24 h of events instead.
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
    targetParameters: { eventBridgeEventBusParameters: { source: props.source, detailType: '$.type' } },
  });
  // Pipes checks the dead-letter queue by sending to it while the pipe stabilizes: the role's policy and the queue
  // (with its policy) must exist first, or the create/update fails with "Error occurred while sending message to SQS".
  pipe.node.addDependency(pipeRole, outboxDlq);
  return { pipe, enricher, outboxDlq };
};

/**
 * Alarms of a CQRS service (ADR-0011, ADR-0073): messages in either DLQ, in prod. Errors and throttles of its functions,
 * failed rule deliveries and DynamoDB failures are covered by the account-wide alarms of `mfp-<env>-observability`.
 */
export const serviceAlarms = (scope: Stack, target: AlarmTarget, service: string, props: { dlq: sqs.IQueue; outboxDlq: sqs.IQueue }): void => {
  dlqAlarm(scope, target, 'ProjectorDlqAlarm', props.dlq, `${service}-projector`);
  dlqAlarm(scope, target, 'OutboxDlqAlarm', props.outboxDlq, `${service}-outbox`);
};

/**
 * `POST /api/<slug>/v1/commands/{name}` and `GET /api/<slug>/v1/queries/{name}` behind the JWT authorizer (ADR-0018).
 * Returns the integrations, for the routes a service adds on its own (an anonymous query, for instance).
 */
export const serviceRoutes = (props: {
  api: apigw.HttpApi;
  authorizer: HttpJwtAuthorizer;
  slug: string;
  command: lambda.IFunction;
  query: lambda.IFunction;
}): { commands: HttpLambdaIntegration; queries: HttpLambdaIntegration } => {
  const commands = new HttpLambdaIntegration('CommandIntegration', props.command);
  const queries = new HttpLambdaIntegration('QueryIntegration', props.query);
  props.api.addRoutes({
    path: `/api/${props.slug}/v1/commands/{name}`,
    methods: [apigw.HttpMethod.POST],
    integration: commands,
    authorizer: props.authorizer,
  });
  props.api.addRoutes({ path: `/api/${props.slug}/v1/queries/{name}`, methods: [apigw.HttpMethod.GET], integration: queries, authorizer: props.authorizer });
  return { commands, queries };
};
