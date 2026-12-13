import { InMemoryIdempotencyStore, ulid, type IdempotencyStore } from '@mfp/service-kit';
import baseSeed from '../../../seed/base-catalog.json' with { type: 'json' };
import { diaryCommands } from '../application/diary-commands.ts';
import { foodCommands } from '../application/food-commands.ts';
import { memberCommands } from '../application/member-commands.ts';
import { menuCommands } from '../application/menu-commands.ts';
import { recipeCommands } from '../application/recipe-commands.ts';
import { MemoryDirectory } from '../adapters/outbound/memory/memory-directory.ts';
import { MemoryBaseCatalog, MemoryWriteStore } from '../adapters/outbound/memory/memory-write-store.ts';
import type { BaseFood } from '../domain/food.ts';
import type { CommandHandlers } from '../adapters/inbound/http/routes.ts';
import type { MemberDirectory } from '../ports/directory.ts';
import type { BaseCatalog, Clock, IdGenerator, WriteStore } from '../ports/write-store.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  readonly idempotencyStore: IdempotencyStore;
  readonly handlers: CommandHandlers;
}

export interface Overrides {
  readonly store?: WriteStore;
  readonly baseCatalog?: BaseCatalog<BaseFood>;
  readonly idempotencyStore?: IdempotencyStore;
  readonly directory?: MemberDirectory;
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
  let { store, baseCatalog, idempotencyStore, directory } = overrides;
  if (!store || !baseCatalog || !idempotencyStore || !directory) {
    if (config.store === 'dynamodb') {
      const tableName = config.tableName as string;
      const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
      const { DynamoWriteStore, DynamoBaseCatalog } = await import('../adapters/outbound/dynamodb/dynamo-write-store.ts');
      const { DynamoIdempotencyStore } = await import('../adapters/outbound/dynamodb/dynamo-idempotency-store.ts');
      const { DynamoDirectory } = await import('../adapters/outbound/dynamodb/dynamo-directory.ts');
      const client = createDocumentClient();
      store ??= new DynamoWriteStore(client, tableName);
      baseCatalog ??= new DynamoBaseCatalog<BaseFood>(client, tableName);
      idempotencyStore ??= new DynamoIdempotencyStore(client, tableName);
      directory ??= new DynamoDirectory(client, config.readTableName as string);
    } else {
      store ??= new MemoryWriteStore();
      baseCatalog ??= new MemoryBaseCatalog(seedBaseFoods());
      idempotencyStore ??= new InMemoryIdempotencyStore();
      directory ??= new MemoryDirectory();
    }
  }
  const deps = { store, baseCatalog, directory, clock: overrides.clock ?? systemClock, ids: overrides.ids ?? ulidGenerator };
  return {
    config,
    idempotencyStore,
    handlers: { ...foodCommands(deps), ...diaryCommands(deps), ...memberCommands(deps), ...recipeCommands(deps), ...menuCommands(deps) },
  };
};
