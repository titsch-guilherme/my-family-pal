import type { LocalIdentity } from '@mfp/service-kit';
import { createDocumentClient, type DocumentClientLike } from '@mfp/servico-notificacoes-shared/dynamodb';
import { DynamoPreferenceReader } from '../adapters/outbound/dynamodb/dynamo-preference-reader.ts';
import { createQueryHandlers, type QueryHandlers } from '../application/queries.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  /** Identity outside the JWT authorizer: only the local composition (`local.ts`) sets it. */
  readonly localIdentity?: LocalIdentity;
  readonly handlers: QueryHandlers;
}

export interface Overrides {
  readonly localIdentity?: LocalIdentity;
  readonly client?: DocumentClientLike;
}

/** Composition root of the query side; the table in memory and the local identity come from `local.ts` (ADR-0067). */
export const createContainer = (config: Config, { client, localIdentity }: Overrides = {}): Container => {
  if (!client && config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: the AWS composition only uses DynamoDB; the table in memory comes from main/local.ts (ADR-0067)`);
  return {
    config,
    ...(localIdentity ? { localIdentity } : {}),
    handlers: createQueryHandlers(new DynamoPreferenceReader(client ?? createDocumentClient(), config.tableName ?? 'memory')),
  };
};
