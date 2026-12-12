import { createProjector, type Projector } from '../application/projector.ts';
import { createQueryHandlers, type QueryHandlers } from '../application/queries.ts';
import { MemoryReadModel, MemoryWriteModelSource } from '../adapters/outbound/memory/memory-read-model.ts';
import type { Clock, ReadModelRepository, WriteModelSource } from '../ports/read-model.ts';
import type { Config } from './config.ts';
import { SAMPLE_FAMILY } from './sample-family.ts';

export interface Container {
  readonly config: Config;
  readonly handlers: QueryHandlers;
  readonly project: Projector;
}

export interface Overrides {
  readonly read?: ReadModelRepository;
  readonly source?: WriteModelSource;
  readonly clock?: Clock;
}

const systemClock: Clock = { now: () => new Date() };

/**
 * Composition root of the query side. Memory x DynamoDB by configuration; the AWS SDK is only loaded in `dynamodb`
 * mode (dynamic import). `overrides` serve the tests.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let { read, source } = overrides;
  if (!read || !source) {
    if (config.store === 'dynamodb') {
      const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
      const { DynamoReadModel, DynamoWriteModelSource } = await import('../adapters/outbound/dynamodb/dynamo-read-model.ts');
      const client = createDocumentClient();
      read ??= new DynamoReadModel(client, config.tableName as string);
      source ??= new DynamoWriteModelSource(client, config.writeTableName as string);
    } else {
      read ??= new MemoryReadModel(config.seedSampleFamily ? [SAMPLE_FAMILY] : []);
      source ??= new MemoryWriteModelSource();
    }
  }
  return {
    config,
    handlers: createQueryHandlers({ read, source, clock: overrides.clock ?? systemClock }),
    project: createProjector(read, source),
  };
};
