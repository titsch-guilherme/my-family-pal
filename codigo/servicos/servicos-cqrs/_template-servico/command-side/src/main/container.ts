import { ulid, type IdempotencyStore, type LocalIdentity } from '@mfp/service-kit';
import { createItemHandler, type CreateItemHandler } from '../application/create-item.ts';
import type { Clock, IdGenerator, ItemRepository } from '../ports/item-repository.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  /** Identity outside the JWT authorizer: only the local composition (`local.ts`) sets it. */
  readonly localIdentity?: LocalIdentity;
  readonly idempotencyStore: IdempotencyStore;
  readonly handlers: { readonly createItem: CreateItemHandler };
}

export interface Overrides {
  readonly localIdentity?: LocalIdentity;
  readonly items?: ItemRepository;
  readonly idempotencyStore?: IdempotencyStore;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
}

const AWS = 'the AWS composition only builds DynamoDB adapters; the in-memory ones live in main/local.ts (ADR-0067)';

const systemClock: Clock = { now: () => new Date() };
const ulidGenerator: IdGenerator = { next: () => ulid() };

/**
 * Composition root of the AWS artifacts (Lambda entry points): DynamoDB adapters only, loaded by dynamic import. The
 * in-memory adapters and the local identity are added by `local.ts` (server.ts and tests), never imported from here,
 * so they stay out of the Lambda bundle (ADR-0067). `overrides` is for tests and the local composition.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let items = overrides.items;
  let idempotencyStore = overrides.idempotencyStore;

  if (!items || !idempotencyStore) {
    if (config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: ${AWS}`);
    const tableName = config.tableName as string;
    const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
    const { DynamoItemRepository } = await import('../adapters/outbound/dynamodb/dynamo-item-repository.ts');
    const { DynamoIdempotencyStore } = await import('../adapters/outbound/dynamodb/dynamo-idempotency-store.ts');
    const client = createDocumentClient();
    items ??= new DynamoItemRepository(client, tableName);
    idempotencyStore ??= new DynamoIdempotencyStore(client, tableName);
  }

  return {
    config,
    ...(overrides.localIdentity ? { localIdentity: overrides.localIdentity } : {}),
    idempotencyStore,
    handlers: {
      createItem: createItemHandler({ items, clock: overrides.clock ?? systemClock, ids: overrides.ids ?? ulidGenerator }),
    },
  };
};
