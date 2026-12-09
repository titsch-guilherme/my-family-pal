import { getItemHandler, listItemsHandler, type GetItemHandler, type ListItemsHandler } from '../application/queries.ts';
import { projectItemCreated, type ItemCreatedProjector } from '../application/project-item-created.ts';
import { MemoryItemViewRepository } from '../adapters/outbound/memory/memory-item-view-repository.ts';
import type { ItemViewRepository } from '../ports/item-view-repository.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  readonly handlers: {
    readonly getItem: GetItemHandler;
    readonly listItems: ListItemsHandler;
    readonly projectItemCreated: ItemCreatedProjector;
  };
}

export interface Overrides {
  readonly items?: ItemViewRepository;
}

/**
 * Composition root do lado query. Escolhe memória x DynamoDB por configuração; o AWS SDK só é
 * carregado no modo `dynamodb` (import dinâmico). `overrides` serve a testes.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let items = overrides.items;
  if (!items) {
    if (config.store === 'dynamodb') {
      const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
      const { DynamoItemViewRepository } = await import('../adapters/outbound/dynamodb/dynamo-item-view-repository.ts');
      items = new DynamoItemViewRepository(createDocumentClient(), config.tableName as string);
    } else {
      items = new MemoryItemViewRepository();
    }
  }
  return {
    config,
    handlers: {
      getItem: getItemHandler(items),
      listItems: listItemsHandler(items),
      projectItemCreated: projectItemCreated(items),
    },
  };
};
