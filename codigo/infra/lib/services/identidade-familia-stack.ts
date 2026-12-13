// `mfp-<env>-svc-identidade-familia`: functions and routes of the identity service (ADR-0033) and its event flow
// (03-cqrs-e-eventos): write table Stream -> EventBridge Pipe (outbox items only, enriched into the CloudEvent) ->
// environment bus -> rule `mfp.family.*` -> SQS (+ DLQ) -> projector -> read table.
import { SecretValue, Stack, type StackProps } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import type { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as events from 'aws-cdk-lib/aws-events';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { pseudonymSecretName } from '../data-stack.ts';
import type { AlarmTarget } from '../observability/alarms.ts';
import { serviceDist } from '../paths.ts';
import { eventSource, outboxRelay, projectorQueue, serviceAlarms, serviceFunctions, serviceRoutes, subscribe } from './cqrs-service.ts';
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

/** Route slug and event type prefix of the service (`/api/family/...`, `mfp.family.*`). */
export const SLUG = 'family';
const SOURCE = eventSource(SERVICE);

export class IdentidadeFamiliaStack extends Stack {
  constructor(scope: Construct, id: string, config: EnvConfig, props: IdentidadeFamiliaStackProps) {
    super(scope, id, props);
    const prefix = `mfp-${config.name}-${SERVICE}`;
    const fn = serviceFunctions(this, prefix, config, {
      SERVICE_ENV: config.name,
      SERVICE_VERSION: props.version,
      STORE: 'dynamodb',
      TOKEN_CIPHER: 'kms',
      INVITE_TOKEN_KMS_KEY_ID: props.key.keyArn,
      INVITE_BASE_URL: config.domain.origin,
      NODE_OPTIONS: '--enable-source-maps',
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

    const { queue, dlq } = projectorQueue(this, prefix, projector);
    const projectorRule = subscribe(this, 'FamilyEvents', { ruleName: `${prefix}-projector`, bus: props.bus, source: SOURCE, slug: SLUG, queue });

    const { enricher, outboxDlq } = outboxRelay(this, prefix, config, { writeTable: props.writeTable, key: props.key, bus: props.bus, source: SOURCE });

    // Minimum alarms of the service (ADR-0011; alertas-e-slos §2).
    serviceAlarms(this, props.alarms, SERVICE, {
      command,
      query,
      projector,
      enricher,
      queue,
      dlq,
      outboxDlq,
      rules: { ProjectorRuleAlarm: projectorRule },
      bus: props.bus,
      writeTable: props.writeTable,
      readTable: props.readTable,
    });

    // Routes (ADR-0018 paths). GetInvitePreview is the only query without login (RN-IDF-CONVITE-015).
    const { queries } = serviceRoutes({ api: props.api, authorizer: props.authorizer, slug: SLUG, command, query });
    props.api.addRoutes({ path: `/api/${SLUG}/v1/queries/GetInvitePreview`, methods: [apigw.HttpMethod.GET], integration: queries });
  }
}
