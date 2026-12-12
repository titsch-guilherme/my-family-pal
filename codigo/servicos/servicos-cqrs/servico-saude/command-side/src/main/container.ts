import { InMemoryIdempotencyStore, ulid, type IdempotencyStore } from '@mfp/service-kit';
import { createCommandHandlers, type CommandHandlers } from '../application/commands.ts';
import { MemoryHealthRepository, MemoryMemberDirectory } from '../adapters/outbound/memory/memory-health-repository.ts';
import type { Clock, HealthRepository, IdGenerator, MemberDirectory } from '../ports/health-repository.ts';
import type { Config } from './config.ts';
import { SAMPLE_FAMILY } from './sample-family.ts';

export interface Container {
  readonly config: Config;
  readonly idempotencyStore: IdempotencyStore;
  readonly handlers: CommandHandlers;
}

export interface Overrides {
  readonly repo?: HealthRepository;
  readonly directory?: MemberDirectory;
  readonly idempotencyStore?: IdempotencyStore;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
}

const systemClock: Clock = { now: () => new Date() };
const ulidGenerator: IdGenerator = { next: () => ulid() };

/**
 * Composition root: the only place that knows concrete adapters. Memory x DynamoDB by configuration; the AWS SDK
 * is only loaded in `dynamodb` mode (dynamic import). `overrides` serve the tests.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let { repo, directory, idempotencyStore } = overrides;
  if (!repo || !directory || !idempotencyStore) {
    if (config.store === 'dynamodb') {
      const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
      const { DynamoHealthRepository, DynamoMemberDirectory } = await import('../adapters/outbound/dynamodb/dynamo-health-repository.ts');
      const { DynamoIdempotencyStore } = await import('../adapters/outbound/dynamodb/dynamo-idempotency-store.ts');
      const client = createDocumentClient();
      repo ??= new DynamoHealthRepository(client, config.tableName as string);
      directory ??= new DynamoMemberDirectory(client, config.readTableName as string);
      idempotencyStore ??= new DynamoIdempotencyStore(client, config.tableName as string);
    } else {
      repo ??= new MemoryHealthRepository();
      directory ??= new MemoryMemberDirectory(config.seedSampleFamily ? [SAMPLE_FAMILY] : []);
      idempotencyStore ??= new InMemoryIdempotencyStore();
    }
  }
  return {
    config,
    idempotencyStore,
    handlers: createCommandHandlers({ repo, directory, clock: overrides.clock ?? systemClock, ids: overrides.ids ?? ulidGenerator }),
  };
};
