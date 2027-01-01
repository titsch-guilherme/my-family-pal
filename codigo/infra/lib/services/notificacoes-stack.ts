// `mfp-<env>-svc-notificacoes`: devices, choices and delivery of the reminders (ADR-0089). The bus -> SQS (+ DLQ) ->
// intake -> one schedule per reminder in EventBridge Scheduler -> SQS (+ DLQ) -> delivery -> FCM. No projector: the
// queries read the only table of the service.
import { Duration, Stack, type StackProps } from 'aws-cdk-lib';
import type * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import type { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as events from 'aws-cdk-lib/aws-events';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type * as s3 from 'aws-cdk-lib/aws-s3';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import * as scheduler from 'aws-cdk-lib/aws-scheduler';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { dlqAlarm, type AlarmTarget } from '../observability/alarms.ts';
import { serviceDist } from '../paths.ts';
import { retainInProd } from '../removal.ts';
import { dataErasure, dataExport, eventSource, outboxRelay, pseudonymSecretAccess, serviceFunctions, serviceRoutes, subscribeTo, workerQueue } from './cqrs-service.ts';
import { SERVICE as FAMILY_SERVICE } from './identidade-familia-data-stack.ts';
import { SLUG as FAMILY_SLUG } from './identidade-familia-stack.ts';
import { SERVICE } from './notificacoes-data-stack.ts';
import { SERVICE as PLANNER_SERVICE } from './tarefas-e-calendario-data-stack.ts';
import { SLUG as PLANNER_SLUG } from './tarefas-e-calendario-stack.ts';

export interface NotificacoesStackProps extends StackProps {
  readonly key: kms.IKey;
  readonly writeTable: dynamodb.ITableV2;
  /** Encrypts the titles of the reminders, and nothing else (RNF-PRIV-019). */
  readonly reminderKey: kms.IKey;
  readonly bus: events.IEventBus;
  /** Bucket of the copies of the data of a person, where the environment has the backoffice. */
  readonly exports?: s3.IBucket | undefined;
  readonly api: apigw.HttpApi;
  readonly authorizer: HttpJwtAuthorizer;
  readonly version: string;
  /** Alarm topic of the environment (`mfp-<env>-observability`). */
  readonly alarms: AlarmTarget;
}

/** Route slug and event type prefix of the service (`/api/notifications/...`, `mfp.notifications.*`). */
export const SLUG = 'notifications';
const REMINDER_EVENTS = ['ReminderScheduled', 'ReminderCancelled'];
/** Who has an account in each family, and the accounts blocked, signed out by an operator or deleted. */
const FAMILY_EVENTS = [
  'MemberJoined',
  'MemberLeft',
  'MemberRemoved',
  'AccountLinkedToMember',
  'AccountUnlinkedFromMember',
  'DependentConvertedToAdult',
  'FamilyDeleted',
  'UserAccountDeleted',
  'UserBlocked',
  'UserUnblocked',
  'FamilyBlocked',
  'FamilyUnblocked',
  'UserSessionsEnded',
];
/** Seconds to send one reminder to every device of the family. */
const WORKER_TIMEOUT = 30;

/** Federation of Google with the AWS account: the function signs with its own role, and there is no key to keep. */
const federationOf = ({ projectNumber, pool, provider, serviceAccount }: NonNullable<EnvConfig['push']>): string =>
  JSON.stringify({
    type: 'external_account',
    audience: `//iam.googleapis.com/projects/${projectNumber}/locations/global/workloadIdentityPools/${pool}/providers/${provider}`,
    subject_token_type: 'urn:ietf:params:aws:token-type:aws4_request',
    service_account_impersonation_url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${serviceAccount}:generateAccessToken`,
    token_url: 'https://sts.googleapis.com/v1/token',
    credential_source: {
      environment_id: 'aws1',
      region_url: 'http://169.254.169.254/latest/meta-data/placement/availability-zone',
      url: 'http://169.254.169.254/latest/meta-data/iam/security-credentials',
      regional_cred_verification_url: 'https://sts.{region}.amazonaws.com?Action=GetCallerIdentity&Version=2011-06-15',
    },
  });

export class NotificacoesStack extends Stack {
  constructor(scope: Construct, id: string, config: EnvConfig, props: NotificacoesStackProps) {
    super(scope, id, props);
    const prefix = `mfp-${config.name}-${SERVICE}`;
    const pseudonym = pseudonymSecretAccess(this, config, props.key);
    const fn = serviceFunctions(this, prefix, config, {
      SERVICE_ENV: config.name,
      SERVICE_VERSION: props.version,
      STORE: 'dynamodb',
      NODE_OPTIONS: '--enable-source-maps',
      TABLE_NAME: props.writeTable.tableName,
      ...pseudonym.variables,
    });

    // Devices and choices of the person.
    const command = fn('Command', serviceDist(SERVICE, 'command-side'), 'index.handler', {});
    props.writeTable.grantReadWriteData(command);
    const query = fn('Query', serviceDist(SERVICE, 'query-side', 'query-api'), 'index.handler', {});
    props.writeTable.grantReadData(query);

    // Reminders whose time came: from the schedules, and from the intake when it is near.
    const deliveries = workerQueue(this, 'Delivery', `${prefix}-delivery`, WORKER_TIMEOUT);
    const schedules = new scheduler.ScheduleGroup(this, 'Schedules', { scheduleGroupName: prefix, removalPolicy: retainInProd(config) });
    const schedulerRole = new iam.Role(this, 'SchedulerRole', {
      description: 'EventBridge Scheduler puts the reminders in the queue of the deliveries',
      assumedBy: new iam.ServicePrincipal('scheduler.amazonaws.com', {
        conditions: { StringEquals: { 'aws:SourceAccount': this.account, 'aws:SourceArn': schedules.scheduleGroupArn } },
      }),
    });
    deliveries.queue.grantSendMessages(schedulerRole);

    // Intake: who is in each family, and the schedules. It never opens a title.
    const intake = fn(
      'Intake',
      serviceDist(SERVICE, 'command-side', 'intake'),
      'index.handler',
      {
        DELIVERY_QUEUE_URL: deliveries.queue.queueUrl,
        DELIVERY_QUEUE_ARN: deliveries.queue.queueArn,
        SCHEDULE_GROUP: schedules.scheduleGroupName,
        SCHEDULE_ROLE_ARN: schedulerRole.roleArn,
      },
      WORKER_TIMEOUT,
    );
    props.writeTable.grantReadWriteData(intake);
    deliveries.queue.grantSendMessages(intake);
    intake.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['scheduler:CreateSchedule', 'scheduler:DeleteSchedule'],
        resources: [this.formatArn({ service: 'scheduler', resource: 'schedule', resourceName: `${prefix}/*` })],
      }),
    );
    intake.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['iam:PassRole'],
        resources: [schedulerRole.roleArn],
        conditions: { StringEquals: { 'iam:PassedToService': 'scheduler.amazonaws.com' } },
      }),
    );
    const requests = workerQueue(this, 'Intake', `${prefix}-intake`, WORKER_TIMEOUT);
    intake.addEventSource(new SqsEventSource(requests.queue, { batchSize: 10, maxConcurrency: 5, reportBatchItemFailures: true }));
    subscribeTo(this, 'ReminderEvents', {
      ruleName: `${prefix}-intake`,
      bus: props.bus,
      source: eventSource(PLANNER_SERVICE),
      slug: PLANNER_SLUG,
      types: REMINDER_EVENTS,
      queue: requests.queue,
    });
    subscribeTo(this, 'FamilyEvents', {
      ruleName: `${prefix}-intake-family`,
      bus: props.bus,
      source: eventSource(FAMILY_SERVICE),
      slug: FAMILY_SLUG,
      types: FAMILY_EVENTS,
      queue: requests.queue,
    });

    // Delivery: the only one that opens the titles and reaches FCM. Without `push` in the environment it sends nothing.
    const delivery = fn(
      'Delivery',
      serviceDist(SERVICE, 'command-side', 'delivery'),
      'index.handler',
      {
        DELIVERY_QUEUE_URL: deliveries.queue.queueUrl,
        REMINDER_KMS_KEY_ID: props.reminderKey.keyArn,
        ...(config.push ? { FCM_PROJECT_ID: config.push.projectId, FCM_CREDENTIALS: federationOf(config.push) } : {}),
      },
      WORKER_TIMEOUT,
    );
    props.writeTable.grantReadWriteData(delivery);
    props.reminderKey.grantDecrypt(delivery);
    deliveries.queue.grantSendMessages(delivery);
    // One at a time in each call: a slow device does not hold the reminder of another family.
    delivery.addEventSource(new SqsEventSource(deliveries.queue, { batchSize: 1, maxConcurrency: 20, reportBatchItemFailures: true }));

    for (const reader of [command, query, intake, delivery]) pseudonym.grantRead(reader);

    const { outboxDlq } = outboxRelay(this, prefix, config, { writeTable: props.writeTable, key: props.key, bus: props.bus, source: eventSource(SERVICE) });
    dlqAlarm(this, props.alarms, 'IntakeDlqAlarm', requests.dlq, `${SERVICE}-intake`);
    dlqAlarm(this, props.alarms, 'DeliveryDlqAlarm', deliveries.dlq, `${SERVICE}-delivery`);
    dlqAlarm(this, props.alarms, 'OutboxDlqAlarm', outboxDlq, `${SERVICE}-outbox`);

    dataErasure(this, prefix, fn, { bus: props.bus, alarms: props.alarms, service: SERVICE, key: props.key, variables: {}, tables: [props.writeTable.tableArn], ofMembers: true, pseudonym });
    if (props.exports) {
      const personalData = fn('DataExport', serviceDist(SERVICE, 'command-side', 'data-export'), 'index.handler', {}, 60);
      dataExport(this, prefix, personalData, { bus: props.bus, alarms: props.alarms, service: SERVICE, exports: props.exports, key: props.key, tables: [props.writeTable.tableArn], pseudonym });
    }

    // Routes (ADR-0018 paths); every query needs a session.
    serviceRoutes({ api: props.api, authorizer: props.authorizer, slug: SLUG, command, query });
  }
}
