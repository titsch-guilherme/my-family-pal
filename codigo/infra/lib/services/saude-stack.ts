// `mfp-<env>-svc-saude`: functions and routes of the health service (ADR-0033, 03-saude-e-exercicios) and its event
// flow (03-cqrs-e-eventos): write table Stream -> EventBridge Pipe (outbox items only, enriched into the CloudEvent) ->
// environment bus -> rules `mfp.health.*` (its own events) and `mfp.family.*` (the identity service's, which keep the
// member directory every access check reads) -> SQS (+ DLQ) -> projector -> read table. Same layout as
// `mfp-<env>-svc-identidade-familia`.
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
import { DIRECT_FAMILY_EVENTS, dataErasure, dataExport, eventSource, outboxRelay, projectorQueue, pseudonymSecretAccess, serviceAlarms, serviceFunctions, serviceRoutes, subscribe, type ServiceSides } from './cqrs-service.ts';
import { managementFunctions, type ManagementAccess } from './management-access.ts';
import { SERVICE as FAMILY_SERVICE } from './identidade-familia-data-stack.ts';
import { SLUG as FAMILY_SLUG } from './identidade-familia-stack.ts';
import { SERVICE } from './saude-data-stack.ts';

export interface SaudeStackProps extends StackProps {
  readonly key: kms.IKey;
  readonly writeTable: dynamodb.ITableV2;
  readonly readTable: dynamodb.ITableV2;
  readonly bus: events.IEventBus;
  readonly api: apigw.HttpApi;
  readonly authorizer: HttpJwtAuthorizer;
  readonly version: string;
  /** Alarm topic of the environment (`mfp-<env>-observability`). */
  readonly alarms: AlarmTarget;
  /** Management API of the operators; an environment without the backoffice has none. */
  readonly management?: ManagementAccess | undefined;
  /** Where the copies of the data of a person go; an environment without the backoffice makes none. */
  readonly exports?: s3.IBucket | undefined;
}

/** Route slug and event type prefix of the service (`/api/health/...`, `mfp.health.*`). */
export const SLUG = 'health';
const SOURCE = eventSource(SERVICE);

export class SaudeStack extends Stack {
  readonly sides: ServiceSides;

  constructor(scope: Construct, id: string, config: EnvConfig, props: SaudeStackProps) {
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

    // Query side: reads its projections, and the write table for the state it serves straight from there (the active
    // workout session).
    const query = fn('Query', serviceDist(SERVICE, 'query-side', 'query-api'), 'index.handler', {
      TABLE_NAME: props.readTable.tableName,
      WRITE_TABLE_NAME: props.writeTable.tableName,
      ...pseudonym.variables,
    });
    props.readTable.grantReadData(query);
    pseudonym.grantRead(query);
    props.writeTable.grantReadData(query);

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
    const healthRule = subscribe(this, 'HealthEvents', { ruleName: `${prefix}-projector`, bus: props.bus, source: SOURCE, slug: SLUG, queue });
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

    dataErasure(this, prefix, fn, { bus: props.bus, alarms: props.alarms, service: SERVICE, key: props.key, variables: { TABLE_NAME: props.writeTable.tableName, READ_TABLE_NAME: props.readTable.tableName }, tables: [props.writeTable.tableArn, props.readTable.tableArn], ofMembers: true, pseudonym });
    if (props.exports) {
      const personalData = fn('DataExport', serviceDist(SERVICE, 'command-side', 'data-export'), 'index.handler', {
        TABLE_NAME: props.writeTable.tableName,
        READ_TABLE_NAME: props.readTable.tableName,
        ...pseudonym.variables,
      }, 60);
      dataExport(this, prefix, personalData, { bus: props.bus, alarms: props.alarms, service: SERVICE, exports: props.exports, key: props.key, tables: [props.writeTable.tableArn, props.readTable.tableArn], pseudonym });
    }

    // Routes (ADR-0018 paths); every health query needs a session.
    this.sides = { slug: SLUG, command, query };
    serviceRoutes({ api: props.api, authorizer: props.authorizer, slug: SLUG, command, query });
    // What a member has in this module, for the operators (RF-BKO-VISAO-004, ADR-0061).
    // And the commands on the workouts, the plan and the goals (RF-BKO-API-009).
    if (props.management) managementFunctions(this, fn, props.management, { service: SERVICE, slug: SLUG, writeTable: props.writeTable, readTable: props.readTable, pseudonym });
  }
}
