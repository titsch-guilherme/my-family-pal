import { getItemHandler, listItemsHandler, type GetItemHandler, type ListItemsHandler } from '../application/queries.ts';
import { projectItemCreated, type ItemCreatedProjector } from '../application/project-item-created.ts';
import type { LocalIdentity } from '@mfp/service-kit';
import type { ItemViewRepository } from '../ports/item-view-repository.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  /** Identity outside the JWT authorizer: only the local composition (`local.ts`) sets it. */
  readonly localIdentity?: LocalIdentity;
  readonly handlers: {
    readonly getItem: GetItemHandler;
    readonly listItems: ListItemsHandler;
    readonly projectItemCreated: ItemCreatedProjector;
  };
}

export interface Overrides {
  readonly localIdentity?: LocalIdentity;
  readonly items?: ItemViewRepository;
}

const AWS = 'the AWS composition only builds DynamoDB adapters; the in-memory ones live in main/local.ts (ADR-0067)';

/**
 * Query-side composition root of the AWS artifacts (query API and projector Lambdas): DynamoDB only, loaded by dynamic
 * import. The in-memory read model and the local identity come from `local.ts` (ADR-0067). `overrides` is for tests.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let items = overrides.items;
  if (!items) {
    if (config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: ${AWS}`);
    const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
    const { DynamoItemViewRepository } = await import('../adapters/outbound/dynamodb/dynamo-item-view-repository.ts');
    items = new DynamoItemViewRepository(createDocumentClient(), config.tableName as string);
  }
  return {
    config,
    ...(overrides.localIdentity ? { localIdentity: overrides.localIdentity } : {}),
    handlers: {
      getItem: getItemHandler(items),
      listItems: listItemsHandler(items),
      projectItemCreated: projectItemCreated(items),
    },
  };
};
