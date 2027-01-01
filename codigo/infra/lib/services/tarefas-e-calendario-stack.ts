// `mfp-<env>-svc-tarefas-e-calendario`: functions and routes of the tasks and calendar service (ADR-0033, ADR-0086,
// 08-tarefas-e-calendario) and its event flow (03-cqrs-e-eventos): write table Stream -> EventBridge Pipe (outbox) ->
// environment bus -> rules `mfp.planner.*` (its own events) and `mfp.family.*` (the member directory every access check
// reads) -> SQS (+ DLQ) -> projector -> read table. Same layout as `mfp-<env>-svc-saude`. The connected calendars
// (ADR-0088) add one worker: events and a schedule -> SQS (+ DLQ) -> calendar sync -> copy in the read table. So do the
// reminders (ADR-0089): events and a schedule -> SQS (+ DLQ) -> reminders -> `mfp.planner.Reminder*` in the outbox.
import { Duration, Stack, type StackProps } from 'aws-cdk-lib';
import type * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import type { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import type * as kms from 'aws-cdk-lib/aws-kms';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import type * as s3 from 'aws-cdk-lib/aws-s3';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { dlqAlarm, type AlarmTarget } from '../observability/alarms.ts';
import { serviceDist } from '../paths.ts';
import { DIRECT_FAMILY_EVENTS, dataErasure, dataExport, eventSource, outboxRelay, projectorQueue, pseudonymSecretAccess, serviceAlarms, serviceFunctions, serviceRoutes, subscribe, subscribeTo, workerQueue } from './cqrs-service.ts';
import { SERVICE as FAMILY_SERVICE } from './identidade-familia-data-stack.ts';
import { SLUG as FAMILY_SLUG } from './identidade-familia-stack.ts';
import { SERVICE } from './tarefas-e-calendario-data-stack.ts';

export interface TarefasECalendarioStackProps extends StackProps {
  readonly key: kms.IKey;
  readonly writeTable: dynamodb.ITableV2;
  readonly readTable: dynamodb.ITableV2;
  /** Encrypts the links and tokens of the connected calendars, and nothing else (RNF-SEG-021). */
  readonly calendarKey: kms.IKey;
  /** Key of the titles of the reminders, of the notifications service (RNF-PRIV-019). */
  readonly reminderKey: kms.IKey;
  readonly bus: events.IEventBus;
  readonly api: apigw.HttpApi;
  readonly authorizer: HttpJwtAuthorizer;
  readonly version: string;
  /** Alarm topic of the environment (`mfp-<env>-observability`). */
  readonly alarms: AlarmTarget;
  /** Where the copies of the data of a person go; an environment without the backoffice makes none. */
  readonly exports?: s3.IBucket | undefined;
}

/** Route slug and event type prefix of the service (`/api/planner/...`, `mfp.planner.*`). */
export const SLUG = 'planner';
const SOURCE = eventSource(SERVICE);
/** Events that start, change or end the copy of a connected calendar. */
const CALENDAR_EVENTS = ['ExternalCalendarAdded', 'ExternalCalendarUpdated', 'ExternalCalendarRemoved', 'CalendarAccountDisconnected'];
/** Whoever leaves takes along the calendars they connected (RN-TAR-AGENDA-012). */
const LEAVING_EVENTS = ['MemberLeft', 'MemberRemoved', 'FamilyDeleted'];
/** Events that may change when somebody is reminded, or of what. */
const REMINDER_EVENTS = [
  'TaskCreated',
  'TaskUpdated',
  'TaskDeleted',
  'TaskOccurrenceCompleted',
  'TaskOccurrenceReopened',
  'TaskOccurrenceSkipped',
  'TaskOccurrenceUnskipped',
  'TaskOccurrenceClaimed',
  'CalendarEventCreated',
  'CalendarEventUpdated',
  'CalendarEventDeleted',
];
/** Events that change who is reminded. */
const MEMBER_EVENTS = ['MemberJoined', 'MemberLeft', 'MemberRemoved', 'AccountLinkedToMember', 'AccountUnlinkedFromMember', 'DependentConvertedToAdult', 'FamilyDeleted'];
const REMINDERS_TIMEOUT = 30;
/** Seconds to read one calendar, which has 10 s to answer, and to write its copy. */
const SYNC_TIMEOUT = 60;

export class TarefasECalendarioStack extends Stack {
  constructor(scope: Construct, id: string, config: EnvConfig, props: TarefasECalendarioStackProps) {
    super(scope, id, props);
    const prefix = `mfp-${config.name}-${SERVICE}`;
    const fn = serviceFunctions(this, prefix, config, {
      SERVICE_ENV: config.name,
      SERVICE_VERSION: props.version,
      STORE: 'dynamodb',
      NODE_OPTIONS: '--enable-source-maps',
    });
    const pseudonym = pseudonymSecretAccess(this, config, props.key);

    // Connected calendars: one calendar per message, few at a time so that a busy hour does not take the concurrency
    // of the account.
    const { queue: syncQueue, dlq: syncDlq } = workerQueue(this, 'CalendarSync', `${prefix}-calendar-sync`, SYNC_TIMEOUT);
    // Google accounts, where the environment has the client. The value of the secret is read at the cold start.
    const google = config.googleCalendar;
    const calendars = {
      CALENDAR_KMS_KEY_ID: props.calendarKey.keyArn,
      CALENDAR_SYNC_QUEUE_URL: syncQueue.queueUrl,
      ...(google
        ? {
            GOOGLE_CALENDAR_CLIENT_ID: google.clientId,
            GOOGLE_CALENDAR_CLIENT_SECRET_ID: google.clientSecretName,
            GOOGLE_CALENDAR_RETURN_URL: `${config.domain.origin}/app/calendar/callback`,
          }
        : {}),
    };

    // Command side: writes the aggregates and the outbox in one transaction; reads the member directory the projector
    // keeps in the read table (consistent read) for every access check.
    const command = fn(
      'Command',
      serviceDist(SERVICE, 'command-side'),
      'index.handler',
      { TABLE_NAME: props.writeTable.tableName, READ_TABLE_NAME: props.readTable.tableName, ...calendars, ...pseudonym.variables },
      // Subscribing to a link opens it before answering, and the link has 10 s (RNF-SEG-022).
      15,
    );
    props.writeTable.grantReadWriteData(command);
    pseudonym.grantRead(command);
    props.readTable.grantReadData(command);
    // It keeps the link and never reads it back.
    props.calendarKey.grantEncrypt(command);
    syncQueue.grantSendMessages(command);

    // Calendar sync: opens the addresses of the family and writes the copy of their events (RF-TAR-AGENDA-004). It
    // reaches only the tables, the queue and the key of this service (RNF-SEG-022).
    const calendarSync = fn(
      'CalendarSync',
      serviceDist(SERVICE, 'command-side', 'calendar-sync'),
      'index.handler',
      { TABLE_NAME: props.writeTable.tableName, READ_TABLE_NAME: props.readTable.tableName, ...calendars, ...pseudonym.variables },
      SYNC_TIMEOUT,
    );
    props.writeTable.grantReadWriteData(calendarSync);
    props.readTable.grantReadWriteData(calendarSync);
    pseudonym.grantRead(calendarSync);
    props.calendarKey.grantDecrypt(calendarSync);
    syncQueue.grantSendMessages(calendarSync);
    calendarSync.addEventSource(new SqsEventSource(syncQueue, { batchSize: 1, maxConcurrency: 5, reportBatchItemFailures: true }));
    if (google) {
      // The access to the environment key through Secrets Manager comes with the pseudonymization secret.
      const secret = secretsmanager.Secret.fromSecretNameV2(this, 'GoogleCalendarSecret', google.clientSecretName);
      for (const reader of [command, calendarSync]) secret.grantRead(reader);
    }
    const own = { bus: props.bus, source: SOURCE, slug: SLUG };
    const family = { bus: props.bus, source: eventSource(FAMILY_SERVICE), slug: FAMILY_SLUG };
    subscribeTo(this, 'CalendarEvents', { ...own, ruleName: `${prefix}-calendar-sync`, types: CALENDAR_EVENTS, queue: syncQueue });
    subscribeTo(this, 'CalendarLeavingEvents', { ...family, ruleName: `${prefix}-calendar-sync-family`, types: LEAVING_EVENTS, queue: syncQueue });
    new events.Rule(this, 'CalendarSchedule', {
      ruleName: `${prefix}-calendar-sweep`,
      schedule: events.Schedule.rate(Duration.minutes(1)),
      // The next minute looks at the same list again.
      targets: [new targets.LambdaFunction(calendarSync, { retryAttempts: 0 })],
    });

    // Reminders: asks the notifications service for the next one of each chore and event, with the title encrypted by a
    // key that nothing here decrypts (ADR-0089). It is late work of the same aggregates, so it writes the write table.
    const { queue: reminderQueue, dlq: reminderDlq } = workerQueue(this, 'Reminders', `${prefix}-reminders`, REMINDERS_TIMEOUT);
    const reminders = fn(
      'Reminders',
      serviceDist(SERVICE, 'command-side', 'reminders'),
      'index.handler',
      {
        TABLE_NAME: props.writeTable.tableName,
        READ_TABLE_NAME: props.readTable.tableName,
        REMINDER_KMS_KEY_ID: props.reminderKey.keyArn,
        REMINDER_QUEUE_URL: reminderQueue.queueUrl,
        ...pseudonym.variables,
      },
      REMINDERS_TIMEOUT,
    );
    props.writeTable.grantReadWriteData(reminders);
    props.readTable.grantReadData(reminders);
    pseudonym.grantRead(reminders);
    props.reminderKey.grantEncrypt(reminders);
    reminderQueue.grantSendMessages(reminders);
    // One message in each call: a change of the family plans every item again, after waiting for the projection.
    reminders.addEventSource(new SqsEventSource(reminderQueue, { batchSize: 1, maxConcurrency: 5, reportBatchItemFailures: true }));
    subscribeTo(this, 'ReminderEvents', { ...own, ruleName: `${prefix}-reminders`, types: REMINDER_EVENTS, queue: reminderQueue });
    subscribeTo(this, 'ReminderFamilyEvents', { ...family, ruleName: `${prefix}-reminders-family`, types: MEMBER_EVENTS, queue: reminderQueue });
    new events.Rule(this, 'ReminderSchedule', {
      ruleName: `${prefix}-reminders-sweep`,
      schedule: events.Schedule.rate(Duration.minutes(1)),
      targets: [new targets.LambdaFunction(reminders, { retryAttempts: 0 })],
    });

    // Query side: reads its projections only.
    const query = fn('Query', serviceDist(SERVICE, 'query-side', 'query-api'), 'index.handler', {
      TABLE_NAME: props.readTable.tableName,
      ...pseudonym.variables,
    });
    props.readTable.grantReadData(query);
    pseudonym.grantRead(query);

    // Projector: SQS -> read table (reads the state the thin events point to from the write table).
    const projector = fn(
      'Projector',
      serviceDist(SERVICE, 'query-side', 'projector'),
      'index.handler',
      // The projector logs `family_hash` too, so it needs the same HMAC key (refuses to start in prod without it).
      { TABLE_NAME: props.readTable.tableName, WRITE_TABLE_NAME: props.writeTable.tableName, ...pseudonym.variables },
      30,
    );
    props.readTable.grantReadWriteData(projector);
    pseudonym.grantRead(projector);
    props.writeTable.grantReadData(projector);

    // One queue, two subscriptions (as in ambiente-local/config/services.json).
    const { queue, dlq } = projectorQueue(this, prefix, projector);
    const plannerRule = subscribe(this, 'PlannerEvents', { ruleName: `${prefix}-projector`, bus: props.bus, source: SOURCE, slug: SLUG, queue });
    const familyRule = subscribe(this, 'FamilyEvents', {
      ruleName: `${prefix}-projector-family`,
      bus: props.bus,
      source: eventSource(FAMILY_SERVICE),
      slug: FAMILY_SLUG,
      queue,
      early: DIRECT_FAMILY_EVENTS,
    });

    const { enricher, outboxDlq } = outboxRelay(this, prefix, config, { writeTable: props.writeTable, key: props.key, bus: props.bus, source: SOURCE });

    // Minimum alarms of the service (ADR-0011; alertas-e-slos §2), the same as the identity service's.
    serviceAlarms(this, props.alarms, SERVICE, { dlq, outboxDlq });
    dlqAlarm(this, props.alarms, 'CalendarSyncDlqAlarm', syncDlq, `${SERVICE}-calendar-sync`);
    dlqAlarm(this, props.alarms, 'RemindersDlqAlarm', reminderDlq, `${SERVICE}-reminders`);

    dataErasure(this, prefix, fn, { bus: props.bus, alarms: props.alarms, service: SERVICE, key: props.key, variables: { TABLE_NAME: props.writeTable.tableName, READ_TABLE_NAME: props.readTable.tableName }, tables: [props.writeTable.tableArn, props.readTable.tableArn], partitions: ['FAMILY#*', 'EXTCAL#*', 'SYNC', 'REMINDERS'], ofMembers: true, commits: true, pseudonym });
    if (props.exports) {
      const personalData = fn('DataExport', serviceDist(SERVICE, 'command-side', 'data-export'), 'index.handler', {
        TABLE_NAME: props.writeTable.tableName,
        READ_TABLE_NAME: props.readTable.tableName,
        ...pseudonym.variables,
      }, 60);
      dataExport(this, prefix, personalData, { bus: props.bus, alarms: props.alarms, service: SERVICE, exports: props.exports, key: props.key, tables: [props.writeTable.tableArn, props.readTable.tableArn], pseudonym });
    }

    // Routes (ADR-0018 paths); every query needs a session.
    serviceRoutes({ api: props.api, authorizer: props.authorizer, slug: SLUG, command, query });
  }
}
