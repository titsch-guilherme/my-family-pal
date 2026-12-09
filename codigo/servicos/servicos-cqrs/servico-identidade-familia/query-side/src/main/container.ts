import { createProjector, type Projector } from '../application/projector.ts';
import { createQueryHandlers, type Clock, type QueryHandlers } from '../application/queries.ts';
import { MemoryReadModel, MemoryWriteModelSource } from '../adapters/outbound/memory/memory-read-model.ts';
import type { ReadModelRepository, WriteModelSource } from '../ports/read-model.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  readonly handlers: QueryHandlers;
  readonly project: Projector;
}

export interface Overrides {
  readonly views?: ReadModelRepository;
  readonly source?: WriteModelSource;
  readonly clock?: Clock;
}

const systemClock: Clock = { now: () => new Date() };

/**
 * Composition root of the query side. Memory x DynamoDB by configuration; the AWS SDK is only loaded in `dynamodb`
 * mode (dynamic import). `overrides` serve the tests.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let views = overrides.views;
  let source = overrides.source;
  if (!views || !source) {
    if (config.store === 'dynamodb') {
      const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
      const { DynamoReadModel } = await import('../adapters/outbound/dynamodb/dynamo-read-model.ts');
      const { DynamoWriteModelSource } = await import('../adapters/outbound/dynamodb/dynamo-write-model-source.ts');
      const client = createDocumentClient();
      views ??= new DynamoReadModel(client, config.tableName as string);
      source ??= new DynamoWriteModelSource(client, config.writeTableName as string);
    } else {
      views ??= new MemoryReadModel();
      source ??= new MemoryWriteModelSource();
    }
  }
  return {
    config,
    handlers: createQueryHandlers(views, overrides.clock ?? systemClock),
    project: createProjector(source, views),
  };
};
