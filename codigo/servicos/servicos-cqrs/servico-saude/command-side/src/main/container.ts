import { ulid, type IdempotencyStore, type LocalIdentity } from '@mfp/service-kit';
import { createCommandHandlers, type CommandHandlers } from '../application/commands.ts';
import type { Clock, HealthRepository, IdGenerator, MemberDirectory } from '../ports/health-repository.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  /** Identity outside the JWT authorizer: only the local composition (`local.ts`) sets it. */
  readonly localIdentity?: LocalIdentity;
  readonly idempotencyStore: IdempotencyStore;
  readonly handlers: CommandHandlers;
}

export interface Overrides {
  readonly localIdentity?: LocalIdentity;
  readonly repo?: HealthRepository;
  readonly directory?: MemberDirectory;
  readonly idempotencyStore?: IdempotencyStore;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
}

const AWS = 'the AWS composition only builds DynamoDB adapters; the in-memory ones live in main/local.ts (ADR-0067)';

const systemClock: Clock = { now: () => new Date() };
const ulidGenerator: IdGenerator = { next: () => ulid() };

/**
 * Composition root of the AWS artifacts (Lambda entry point): DynamoDB adapters only, loaded by dynamic import. The
 * in-memory adapters, the sample family and the local identity come from `local.ts` (server.ts and tests), never
 * imported from here, so they stay out of the Lambda bundle (ADR-0067).
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let { repo, directory, idempotencyStore } = overrides;
  if (!repo || !directory || !idempotencyStore) {
    if (config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: ${AWS}`);
    const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
    const { DynamoHealthRepository, DynamoMemberDirectory } = await import('../adapters/outbound/dynamodb/dynamo-health-repository.ts');
    const { DynamoIdempotencyStore } = await import('../adapters/outbound/dynamodb/dynamo-idempotency-store.ts');
    const client = createDocumentClient();
    repo ??= new DynamoHealthRepository(client, config.tableName as string);
    directory ??= new DynamoMemberDirectory(client, config.readTableName as string);
    idempotencyStore ??= new DynamoIdempotencyStore(client, config.tableName as string);
  }
  return {
    config,
    ...(overrides.localIdentity ? { localIdentity: overrides.localIdentity } : {}),
    idempotencyStore,
    handlers: createCommandHandlers({ repo, directory, clock: overrides.clock ?? systemClock, ids: overrides.ids ?? ulidGenerator }),
  };
};
