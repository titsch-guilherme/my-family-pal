import { InMemoryIdempotencyStore, ulid, type IdempotencyStore } from '@mfp/service-kit';
import { createItemHandler, type CreateItemHandler } from '../application/create-item.ts';
import { MemoryItemRepository } from '../adapters/outbound/memory/memory-item-repository.ts';
import type { Clock, IdGenerator, ItemRepository } from '../ports/item-repository.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  readonly idempotencyStore: IdempotencyStore;
  readonly handlers: { readonly createItem: CreateItemHandler };
}

export interface Overrides {
  readonly items?: ItemRepository;
  readonly idempotencyStore?: IdempotencyStore;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
}

const systemClock: Clock = { now: () => new Date() };
const ulidGenerator: IdGenerator = { next: () => ulid() };

/**
 * Composition root: o único lugar que conhece adaptadores concretos. Escolhe memória x DynamoDB por
 * configuração; o AWS SDK só é carregado no modo `dynamodb` (import dinâmico). `overrides` serve a testes.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let items = overrides.items;
  let idempotencyStore = overrides.idempotencyStore;

  if (!items || !idempotencyStore) {
    if (config.store === 'dynamodb') {
      const tableName = config.tableName as string;
      const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
      const { DynamoItemRepository } = await import('../adapters/outbound/dynamodb/dynamo-item-repository.ts');
      const { DynamoIdempotencyStore } = await import('../adapters/outbound/dynamodb/dynamo-idempotency-store.ts');
      const client = createDocumentClient();
      items ??= new DynamoItemRepository(client, tableName);
      idempotencyStore ??= new DynamoIdempotencyStore(client, tableName);
    } else {
      items ??= new MemoryItemRepository();
      idempotencyStore ??= new InMemoryIdempotencyStore();
    }
  }

  return {
    config,
    idempotencyStore,
    handlers: {
      createItem: createItemHandler({ items, clock: overrides.clock ?? systemClock, ids: overrides.ids ?? ulidGenerator }),
    },
  };
};
