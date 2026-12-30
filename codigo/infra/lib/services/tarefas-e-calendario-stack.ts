// `mfp-<env>-svc-tarefas-e-calendario`: functions and routes of the tasks and calendar service (ADR-0033, ADR-0086,
// 08-tarefas-e-calendario) and its event flow (03-cqrs-e-eventos): write table Stream -> EventBridge Pipe (outbox) ->
// environment bus -> rules `mfp.planner.*` (its own events) and `mfp.family.*` (the member directory every access check
// reads) -> SQS (+ DLQ) -> projector -> read table. Same layout as `mfp-<env>-svc-saude`.
import { Stack, type StackProps } from 'aws-cdk-lib';
import type * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import type { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as events from 'aws-cdk-lib/aws-events';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type * as s3 from 'aws-cdk-lib/aws-s3';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import type { AlarmTarget } from '../observability/alarms.ts';
import { serviceDist } from '../paths.ts';
import { DIRECT_FAMILY_EVENTS, dataExport, eventSource, outboxRelay, projectorQueue, pseudonymSecretAccess, serviceAlarms, serviceFunctions, serviceRoutes, subscribe } from './cqrs-service.ts';
import { SERVICE as FAMILY_SERVICE } from './identidade-familia-data-stack.ts';
import { SLUG as FAMILY_SLUG } from './identidade-familia-stack.ts';
import { SERVICE } from './tarefas-e-calendario-data-stack.ts';

export interface TarefasECalendarioStackProps extends StackProps {
  readonly key: kms.IKey;
  readonly writeTable: dynamodb.ITableV2;
  readonly readTable: dynamodb.ITableV2;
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

    // Command side: writes the aggregates and the outbox in one transaction; reads the member directory the projector
    // keeps in the read table (consistent read) for every access check.
    const command = fn('Command', serviceDist(SERVICE, 'command-side'), 'index.handler', {
      TABLE_NAME: props.writeTable.tableName,
      READ_TABLE_NAME: props.readTable.tableName,
      ...pseudonym.variables,
    });
    props.writeTable.grantReadWriteData(command);
    pseudonym.grantRead(command);
    props.readTable.grantReadData(command);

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
