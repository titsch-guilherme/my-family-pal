import { ulid } from '@mfp/service-kit';
import { changeOperatorRoles, deactivateOperator, inviteOperator, resetOperatorFactors, signOutEverywhere } from '../application/commands.ts';
import { getMyOperator, listOperators } from '../application/queries.ts';
import { openSession } from '../application/session.ts';
import { createAuditor, type Auditor } from '../adapters/inbound/http/auditor.ts';
import type { CommandHandlers } from '../adapters/inbound/http/command-routes.ts';
import type { QueryHandlers } from '../adapters/inbound/http/query-routes.ts';
import { authorizerClaims, type ClaimsSource } from '../adapters/inbound/http/session-hook.ts';
import type { AuditTrail, Clock, ControlStores, IdGenerator, OperatorDirectory, PasskeyCounter } from '../ports/backoffice.ts';
import type { Config } from './config.ts';

/** What the composition builds for the environment: AWS here, memory in `local.ts`. */
export interface Adapters {
  readonly operators: OperatorDirectory;
  readonly passkeys: PasskeyCounter;
  readonly stores: ControlStores;
  readonly trail: AuditTrail;
}

export interface Overrides {
  readonly adapters?: Adapters;
  readonly claims?: ClaimsSource;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
}

export interface Container {
  readonly config: Config;
  readonly claims: ClaimsSource;
  readonly open: ReturnType<typeof openSession>;
  readonly auditor: Auditor;
  readonly stores: ControlStores;
  readonly clock: Clock;
  readonly ids: IdGenerator;
  readonly commands: CommandHandlers;
  readonly queries: QueryHandlers;
}

const awsAdapters = async (config: Config): Promise<Adapters> => {
  if (config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: the AWS composition only builds AWS adapters; the in-memory ones live in main/local.ts (ADR-0067)`);
  const { createCognitoClient } = await import('../adapters/outbound/cognito/cognito-client.ts');
  const { CognitoOperatorDirectory } = await import('../adapters/outbound/cognito/cognito-operator-directory.ts');
  const { CognitoPasskeyCounter } = await import('../adapters/outbound/cognito/cognito-passkey-counter.ts');
  const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
  const { DynamoAuditTrail } = await import('../adapters/outbound/dynamodb/dynamo-audit-trail.ts');
  const { createDynamoControlStores } = await import('../adapters/outbound/dynamodb/dynamo-control-stores.ts');
  const cognito = createCognitoClient();
  const documents = createDocumentClient();
  return {
    operators: new CognitoOperatorDirectory(cognito, config.userPoolId as string),
    passkeys: new CognitoPasskeyCounter(cognito),
    stores: createDynamoControlStores(documents, config.controlTable as string),
    trail: new DynamoAuditTrail(documents, config.auditTable as string),
  };
};

/** Composition root of the two Lambda entry points. Nothing in memory is imported from here (ADR-0067). */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  const { operators, passkeys, stores, trail } = overrides.adapters ?? (await awsAdapters(config));
  const clock = overrides.clock ?? { now: () => new Date() };
  const ids = overrides.ids ?? { next: () => ulid() };
  const commandDeps = { operators, adminLock: stores.adminLock };
  const queryDeps = { operators, passkeys, activity: stores.activity, clock };
  return {
    config,
    claims: overrides.claims ?? authorizerClaims,
    open: openSession({ operators, channels: config.channels, clock }),
    auditor: createAuditor({ trail, clock, ids }),
    stores,
    clock,
    ids,
    commands: {
      invite: inviteOperator(commandDeps),
      changeRoles: changeOperatorRoles(commandDeps),
      deactivate: deactivateOperator(commandDeps),
      resetFactors: resetOperatorFactors(commandDeps),
      signOut: signOutEverywhere(commandDeps),
    },
    queries: { getMyOperator: getMyOperator(queryDeps), listOperators: listOperators(queryDeps) },
  };
};
