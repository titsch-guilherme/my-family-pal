// `mfp-<env>-svc-lista-de-espera`: the waitlist service (ADR-0037). Public commands on the environment HTTP API (no JWT
// authorizer, throttled per route), the outbox relay (write table Stream -> Pipe -> bus), the confirmation email reaction
// (rule `mfp.waitlist.WaitlistSignupRequested.*` -> SQS -> SES) and the SES bounces and complaints
// (configuration set -> SNS -> SQS -> delete the entry). SES domain identity with Easy DKIM: the records go in the
// environment zone (dev) or, through `mfp-dns-prod-writer`, in the apex zone of mfp-shared (prod).
import { CfnOutput, Duration, Stack, type StackProps } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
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
import type * as route53 from 'aws-cdk-lib/aws-route53';
import * as ses from 'aws-cdk-lib/aws-ses';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as subscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { ApexRecord, apexZoneId } from '../apex-zone.ts';
import { pseudonymSecretName } from '../data-stack.ts';
import { dlqAlarm, lambdaAlarms, queueAgeAlarm, ruleAlarm, tableAlarms, type AlarmTarget } from '../observability/alarms.ts';
import { infraFunction, serviceDist } from '../paths.ts';
import { SERVICE, waitlistSecretName } from './lista-de-espera-data-stack.ts';
import { retainInProd } from '../removal.ts';

export interface ListaDeEsperaStackProps extends StackProps {
  readonly key: kms.IKey;
  readonly writeTable: dynamodb.ITableV2;
  readonly bus: events.IEventBus;
  readonly api: apigw.HttpApi;
  readonly version: string;
  readonly alarms: AlarmTarget;
  /** Zone of the environment in this account (dev); prod uses `config.apexZone`. */
  readonly zone?: route53.IPublicHostedZone;
}

const SLUG = 'waitlist';
const SOURCE = `mfp/servico-${SERVICE}`;

export class ListaDeEsperaStack extends Stack {
  constructor(scope: Construct, id: string, config: EnvConfig, props: ListaDeEsperaStackProps) {
    super(scope, id, props);
    const prefix = `mfp-${config.name}-${SERVICE}`;

    // SES (ADR-0037 §2): domain identity with Easy DKIM and a configuration set that publishes bounces and complaints.
    const identity = new ses.EmailIdentity(this, 'Identity', {
      identity: props.zone ? ses.Identity.publicHostedZone(props.zone) : ses.Identity.domain(config.mail.domain),
    });
    if (!props.zone) {
      if (!config.apexZone) throw new Error(`${config.name} has neither its own zone nor the apex zone.`);
      const zone = config.apexZone;
      const zoneId = apexZoneId(this, 'ApexZoneId', zone);
      const dkim = [
        [identity.dkimDnsTokenName1, identity.dkimDnsTokenValue1],
        [identity.dkimDnsTokenName2, identity.dkimDnsTokenValue2],
        [identity.dkimDnsTokenName3, identity.dkimDnsTokenValue3],
      ] as const;
      dkim.forEach(([name, value], index) => new ApexRecord(this, `Dkim${index + 1}`, { zone, zoneId, name, type: 'CNAME', value, ttl: 1800 }));
    }
    const notifications = new sns.Topic(this, 'SesNotifications', { topicName: `${prefix}-ses-notifications`, enforceSSL: true });
    const configurationSet = new ses.ConfigurationSet(this, 'ConfigurationSet', {
      configurationSetName: `${prefix}`,
      reputationMetrics: true,
    });
    configurationSet.addEventDestination('BouncesAndComplaints', {
      destination: ses.EventDestination.snsTopic(notifications),
      events: [ses.EmailSendingEvent.BOUNCE, ses.EmailSendingEvent.COMPLAINT],
    });

    const common = {
      SERVICE_ENV: config.name,
      SERVICE_VERSION: props.version,
      STORE: 'dynamodb',
      TABLE_NAME: props.writeTable.tableName,
      SITE_ORIGIN: config.domain.origin,
      NODE_OPTIONS: '--enable-source-maps',
      // Only the secret names: the functions read the values from Secrets Manager at cold start, so they never sit in
      // the Lambda configuration (`lambda:GetFunctionConfiguration` would expose them and let anyone forge links).
      WAITLIST_SECRET_ID: waitlistSecretName(config.name),
      PSEUDONYM_SECRET_ID: pseudonymSecretName(config.name),
      MAILER: 'ses',
      MAIL_FROM: config.mail.from,
      SES_CONFIGURATION_SET: configurationSet.configurationSetName,
    };
    const fn = (name: string, bundle: string, timeout = 10) =>
      new lambda.Function(this, name, {
        functionName: `${prefix}-${name.toLowerCase()}`,
        runtime: lambda.Runtime.NODEJS_26_X,
        architecture: lambda.Architecture.ARM_64,
        tracing: lambda.Tracing.ACTIVE,
        code: lambda.Code.fromAsset(serviceDist(SERVICE, 'command-side', bundle)),
        handler: 'index.handler',
        memorySize: 512,
        timeout: Duration.seconds(timeout),
        environment: common,
        logGroup: new logs.LogGroup(this, `${name}Logs`, {
          logGroupName: `/aws/lambda/${prefix}-${name.toLowerCase()}`,
          retention: config.observability.logRetentionDays,
          removalPolicy: retainInProd(config),
        }),
      });

    const secrets = [
      secretsmanager.Secret.fromSecretNameV2(this, 'WaitlistSecret', waitlistSecretName(config.name)),
      secretsmanager.Secret.fromSecretNameV2(this, 'PseudonymSecret', pseudonymSecretName(config.name)),
    ];
    const readSecrets = (fn: lambda.IFunction) => {
      for (const secret of secrets) secret.grantRead(fn);
      // Both secrets are encrypted with the environment key; decrypt only through Secrets Manager.
      fn.addToRolePolicy(
        new iam.PolicyStatement({
          actions: ['kms:Decrypt'],
          resources: [props.key.keyArn],
          conditions: { StringEquals: { 'kms:ViaService': `secretsmanager.${this.region}.amazonaws.com` } },
        }),
      );
    };

    // Public commands: write the entry, its lookups, the request counters and the outbox.
    const command = fn('Command', 'lambda');
    readSecrets(command);
    props.writeTable.grantReadWriteData(command);

    // Confirmation email reaction: reads the entry, sends through SES.
    const mailer = fn('Mailer', 'mailer', 30);
    readSecrets(mailer);
    props.writeTable.grantReadData(mailer);
    const sendEmail = new iam.PolicyStatement({
      actions: ['ses:SendEmail'],
      resources: [identity.emailIdentityArn, `arn:aws:ses:${this.region}:${this.account}:configuration-set/${configurationSet.configurationSetName}`],
    });
    mailer.addToRolePolicy(sendEmail);

    const mailDlq = new sqs.Queue(this, 'MailerDlq', { queueName: `${prefix}-mailer-dlq`, retentionPeriod: Duration.days(14), encryption: sqs.QueueEncryption.SQS_MANAGED, enforceSSL: true });
    const mailQueue = new sqs.Queue(this, 'MailerQueue', {
      queueName: `${prefix}-mailer`,
      visibilityTimeout: Duration.seconds(180),
      encryption: sqs.QueueEncryption.SQS_MANAGED,
      enforceSSL: true,
      deadLetterQueue: { queue: mailDlq, maxReceiveCount: 5 },
    });
    mailer.addEventSource(new SqsEventSource(mailQueue, { batchSize: 5, reportBatchItemFailures: true }));
    const mailerRule = new events.Rule(this, 'SignupRequested', {
      ruleName: `${prefix}-mailer`,
      eventBus: props.bus,
      eventPattern: { source: [SOURCE], detailType: [{ prefix: `mfp.${SLUG}.WaitlistSignupRequested.` }] as unknown as string[] },
      targets: [new targets.SqsQueue(mailQueue)],
    });

    // Bounces and complaints: delete the entry (same effect as leaving, actortype system).
    const remover = fn('Notifications', 'notifications', 30);
    readSecrets(remover);
    props.writeTable.grantReadWriteData(remover);
    const notificationsDlq = new sqs.Queue(this, 'NotificationsDlq', {
      queueName: `${prefix}-notifications-dlq`,
      retentionPeriod: Duration.days(14),
      encryption: sqs.QueueEncryption.SQS_MANAGED,
      enforceSSL: true,
    });
    const notificationsQueue = new sqs.Queue(this, 'NotificationsQueue', {
      queueName: `${prefix}-notifications`,
      visibilityTimeout: Duration.seconds(180),
      encryption: sqs.QueueEncryption.SQS_MANAGED,
      enforceSSL: true,
      deadLetterQueue: { queue: notificationsDlq, maxReceiveCount: 5 },
    });
    notifications.addSubscription(new subscriptions.SqsSubscription(notificationsQueue));
    remover.addEventSource(new SqsEventSource(notificationsQueue, { batchSize: 10, reportBatchItemFailures: true }));

    // Outbox relay (same as the other services): Stream -> Pipe (only new `Event` items) -> enrichment -> bus.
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
        removalPolicy: retainInProd(config),
      }),
    });
    const outboxDlq = new sqs.Queue(this, 'OutboxDlq', { queueName: `${prefix}-outbox-dlq`, retentionPeriod: Duration.days(14), encryption: sqs.QueueEncryption.SQS_MANAGED, enforceSSL: true });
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
        dynamoDbStreamParameters: { startingPosition: 'LATEST', batchSize: 10, maximumRetryAttempts: 10, deadLetterConfig: { arn: outboxDlq.queueArn } },
        filterCriteria: { filters: [{ pattern: JSON.stringify({ eventName: ['INSERT'], dynamodb: { NewImage: { entity: { S: ['Event'] } } } }) }] },
      },
      enrichment: enricher.functionArn,
      target: props.bus.eventBusArn,
      targetParameters: { eventBridgeEventBusParameters: { source: SOURCE, detailType: '$.type' } },
    });
    pipe.node.addDependency(pipeRole, outboxDlq);

    // Minimum alarms (ADR-0011; alertas-e-slos §2).
    const target = props.alarms;
    for (const [alarmId, f, name] of [
      ['Command', command, 'command'],
      ['Mailer', mailer, 'mailer'],
      ['Notifications', remover, 'notifications'],
      ['OutboxEnricher', enricher, 'outbox-enricher'],
    ] as const) {
      lambdaAlarms(this, target, `${alarmId}Alarms`, f, `${SERVICE}-${name}`);
    }
    dlqAlarm(this, target, 'MailerDlqAlarm', mailDlq, `${SERVICE}-mailer`);
    dlqAlarm(this, target, 'NotificationsDlqAlarm', notificationsDlq, `${SERVICE}-notifications`);
    dlqAlarm(this, target, 'OutboxDlqAlarm', outboxDlq, `${SERVICE}-outbox`);
    queueAgeAlarm(this, target, 'MailerQueueAge', mailQueue, `${SERVICE}-mailer`);
    ruleAlarm(this, target, 'MailerRuleAlarm', mailerRule.ruleName, props.bus.eventBusName);
    tableAlarms(this, target, 'WriteTableAlarms', props.writeTable, `${SERVICE}-write`);

    // Public routes (ADR-0037 §1: no JWT authorizer). The per-IP WAF rule of §6 needs the edge (CloudFront); until it
    // exists, the service counts requests per caller address (20 every 10 minutes) and emails per email address, and
    // the stage throttles these routes as a whole as the global cap.
    const integration = new HttpLambdaIntegration('CommandIntegration', command);
    const routes = [
      ...props.api.addRoutes({ path: `/api/${SLUG}/v1/commands/{name}`, methods: [apigw.HttpMethod.POST], integration }),
      ...props.api.addRoutes({ path: `/api/${SLUG}/v1/unsubscribe`, methods: [apigw.HttpMethod.POST], integration }),
    ];
    const stage = props.api.defaultStage?.node.defaultChild as apigw.CfnStage | undefined;
    if (stage) {
      // `RouteSettings` is a free-form map in the L1: CloudFormation's own (PascalCase) keys.
      stage.routeSettings = {
        ...((stage.routeSettings as Record<string, unknown> | undefined) ?? {}),
        [`POST /api/${SLUG}/v1/commands/{name}`]: { ThrottlingBurstLimit: 20, ThrottlingRateLimit: 10 },
        [`POST /api/${SLUG}/v1/unsubscribe`]: { ThrottlingBurstLimit: 20, ThrottlingRateLimit: 10 },
      };
      for (const route of routes) stage.node.addDependency(route);
    }

    new CfnOutput(this, 'MailDomain', { value: config.mail.domain });
  }
}
