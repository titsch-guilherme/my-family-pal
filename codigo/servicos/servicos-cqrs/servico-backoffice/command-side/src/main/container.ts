import { authorizerClaims, type AuditWriter, type Channel, type ClaimsSource, type Clock, type IdGenerator } from '@mfp/admin-kit';
import { ulid } from '@mfp/service-kit';
import { approveActionRequest, getActionRequest } from '../application/action-requests.ts';
import { changeOperatorRoles, deactivateOperator, inviteOperator, resetOperatorFactors, signOutEverywhere } from '../application/commands.ts';
import { listConnectedClients, revokeConnectedClient } from '../application/connected-clients.ts';
import { getMyOperator, listOperators } from '../application/queries.ts';
import { createTestOperatorHandlers, type TestOperatorHandlers } from '../application/test-operators.ts';
import type { CommandHandlers } from '../adapters/inbound/http/command-routes.ts';
import type { QueryHandlers } from '../adapters/inbound/http/query-routes.ts';
import type { ControlStores, OperatorDirectory, PasskeyCounter, TestOperatorDirectory } from '../ports/backoffice.ts';
import type { Config } from './config.ts';

/** What the composition builds for the environment: AWS here, memory in `local.ts`. */
export interface Adapters {
  readonly operators: OperatorDirectory & TestOperatorDirectory;
  readonly passkeys: PasskeyCounter;
  readonly stores: ControlStores;
  readonly trail: AuditWriter;
  /** Channel of each app client of the operators' pool. */
  readonly channels: Readonly<Record<string, Channel>>;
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
  readonly operators: OperatorDirectory;
  readonly trail: AuditWriter;
  readonly channels: Adapters['channels'];
  readonly stores: ControlStores;
  readonly clock: Clock;
  readonly ids: IdGenerator;
  readonly commands: CommandHandlers;
  readonly queries: QueryHandlers;
  /** Served only with `config.testOperatorKey`. */
  readonly testOperators: TestOperatorHandlers;
}

const awsAdapters = async (config: Config): Promise<Adapters> => {
  if (!config.operators) throw new Error(`STORE=${config.store}: the AWS composition only builds AWS adapters; the in-memory ones live in main/local.ts (ADR-0067)`);
  const { DynamoAuditWriter, createCognitoClient, createDocumentClient } = await import('@mfp/admin-kit/aws');
  const { CognitoOperatorDirectory } = await import('../adapters/outbound/cognito/cognito-operator-directory.ts');
  const { CognitoPasskeyCounter } = await import('../adapters/outbound/cognito/cognito-passkey-counter.ts');
  const { createDynamoControlStores } = await import('../adapters/outbound/dynamodb/dynamo-control-stores.ts');
  const { userPoolId, controlTable, auditTable, channels } = config.operators;
  const cognito = createCognitoClient();
  const documents = createDocumentClient();
  return {
    operators: new CognitoOperatorDirectory(cognito, userPoolId),
    passkeys: new CognitoPasskeyCounter(cognito),
    stores: createDynamoControlStores(documents, controlTable),
    trail: new DynamoAuditWriter(documents, auditTable),
    channels,
  };
};

/** Composition root of the two Lambda entry points. Nothing in memory is imported from here (ADR-0067). */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  const { operators, passkeys, stores, trail, channels } = overrides.adapters ?? (await awsAdapters(config));
  const clock = overrides.clock ?? { now: () => new Date() };
  const ids = overrides.ids ?? { next: () => ulid() };
  const { connections } = stores;
  const commandDeps = { operators, connections, clock, adminLock: stores.adminLock };
  const clientDeps = { operators, connections, clients: config.mcpClients, clock };
  const actionDeps = { confirmations: stores.confirmations, clients: config.mcpClients, clock };
  const queryDeps = { operators, passkeys, activity: stores.activity, clock };
  return {
    config,
    claims: overrides.claims ?? authorizerClaims,
    operators,
    trail,
    channels,
    stores,
    clock,
    ids,
    commands: {
      approveActionRequest: approveActionRequest(actionDeps),
      invite: inviteOperator(commandDeps),
      changeRoles: changeOperatorRoles(commandDeps),
      deactivate: deactivateOperator(commandDeps),
      resetFactors: resetOperatorFactors(commandDeps),
      signOut: signOutEverywhere(commandDeps),
      revokeClient: revokeConnectedClient(clientDeps),
    },
    queries: {
      getActionRequest: getActionRequest(actionDeps),
      getMyOperator: getMyOperator(queryDeps),
      listConnectedClients: listConnectedClients(clientDeps),
      listOperators: listOperators(queryDeps),
    },
    testOperators: createTestOperatorHandlers({ directory: operators, clock, ids }),
  };
};
