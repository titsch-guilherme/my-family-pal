import { InMemoryIdempotencyStore, ulid, type IdempotencyStore } from '@mfp/service-kit';
import baseSeed from '../../../seed/base-catalog.json' with { type: 'json' };
import { foodCommands, type FoodCommands } from '../application/food-commands.ts';
import { MemoryBaseCatalog, MemoryWriteStore } from '../adapters/outbound/memory/memory-write-store.ts';
import type { BaseFood } from '../domain/food.ts';
import type { BaseCatalog, Clock, IdGenerator, WriteStore } from '../ports/write-store.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  readonly idempotencyStore: IdempotencyStore;
  readonly handlers: FoodCommands;
}

export interface Overrides {
  readonly store?: WriteStore;
  readonly baseCatalog?: BaseCatalog<BaseFood>;
  readonly idempotencyStore?: IdempotencyStore;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
}

const systemClock: Clock = { now: () => new Date() };
const ulidGenerator: IdGenerator = { next: () => ulid() };

/** Synthetic base catalog of the local environment and the tests (seed/base-catalog.json). */
export const seedBaseFoods = (): BaseFood[] => baseSeed.items as unknown as BaseFood[];

/**
 * Composition root: the only place that knows concrete adapters. Picks memory x DynamoDB by configuration; the AWS
 * SDK is only loaded in `dynamodb` mode (dynamic import). `overrides` serves the tests.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let { store, baseCatalog, idempotencyStore } = overrides;
  if (!store || !baseCatalog || !idempotencyStore) {
    if (config.store === 'dynamodb') {
      const tableName = config.tableName as string;
      const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
      const { DynamoWriteStore, DynamoBaseCatalog } = await import('../adapters/outbound/dynamodb/dynamo-write-store.ts');
      const { DynamoIdempotencyStore } = await import('../adapters/outbound/dynamodb/dynamo-idempotency-store.ts');
      const client = createDocumentClient();
      store ??= new DynamoWriteStore(client, tableName);
      baseCatalog ??= new DynamoBaseCatalog<BaseFood>(client, tableName);
      idempotencyStore ??= new DynamoIdempotencyStore(client, tableName);
    } else {
      store ??= new MemoryWriteStore();
      baseCatalog ??= new MemoryBaseCatalog(seedBaseFoods());
      idempotencyStore ??= new InMemoryIdempotencyStore();
    }
  }
  return {
    config,
    idempotencyStore,
    handlers: foodCommands({ store, baseCatalog, clock: overrides.clock ?? systemClock, ids: overrides.ids ?? ulidGenerator }),
  };
};
