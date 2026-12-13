import baseSeed from '../../../seed/base-catalog.json' with { type: 'json' };
import { createProjector, type Projector } from '../application/projector.ts';
import { createQueryHandlers, type QueryHandlers } from '../application/queries.ts';
import { MemoryBaseCatalog, MemoryReadModel, MemoryWriteModelSource } from '../adapters/outbound/memory/memory-read-model.ts';
import type { BaseFoodView } from '../domain/food-view.ts';
import type { BaseCatalogSource, FoodReadModel, WriteModelSource } from '../ports/read-model.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  readonly handlers: QueryHandlers;
  readonly project: Projector;
}

export interface Overrides {
  readonly views?: FoodReadModel;
  readonly source?: WriteModelSource;
  readonly baseCatalog?: BaseCatalogSource;
}

/** Synthetic base catalog of the local environment and the tests (seed/base-catalog.json). */
export const seedBaseFoods = (): BaseFoodView[] => baseSeed.items as unknown as BaseFoodView[];

/**
 * Composition root of the query side. Memory x DynamoDB by configuration; the AWS SDK is only loaded in `dynamodb`
 * mode (dynamic import). `overrides` serve the tests.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let { views, source, baseCatalog } = overrides;
  if (!views || !source || !baseCatalog) {
    if (config.store === 'dynamodb') {
      const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
      const { DynamoReadModel, DynamoWriteModelSource } = await import('../adapters/outbound/dynamodb/dynamo-read-model.ts');
      const client = createDocumentClient();
      const write = new DynamoWriteModelSource(client, config.writeTableName as string);
      views ??= new DynamoReadModel(client, config.tableName as string);
      source ??= write;
      baseCatalog ??= write;
    } else {
      views ??= new MemoryReadModel();
      source ??= new MemoryWriteModelSource();
      baseCatalog ??= new MemoryBaseCatalog(seedBaseFoods());
    }
  }
  return { config, handlers: createQueryHandlers(views, baseCatalog), project: createProjector(source, views) };
};
