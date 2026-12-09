import { InMemoryIdempotencyStore, ulid, type IdempotencyStore } from '@mfp/service-kit';
import { createCommandHandlers, type CommandHandlers } from '../application/commands.ts';
import { randomInviteTokens } from '../adapters/outbound/crypto/invite-tokens.ts';
import { MemoryIdentityRepository } from '../adapters/outbound/memory/memory-identity-repository.ts';
import type { Clock, IdGenerator, IdentityRepository, InviteTokens } from '../ports/identity-repository.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  readonly idempotencyStore: IdempotencyStore;
  readonly handlers: CommandHandlers;
}

export interface Overrides {
  readonly repo?: IdentityRepository;
  readonly idempotencyStore?: IdempotencyStore;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
  readonly tokens?: InviteTokens;
}

const systemClock: Clock = { now: () => new Date() };
const ulidGenerator: IdGenerator = { next: () => ulid() };

/**
 * Composition root: the only place that knows concrete adapters. Memory x DynamoDB by configuration; the AWS SDK
 * is only loaded in `dynamodb` mode (dynamic import). `overrides` serve the tests.
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let repo = overrides.repo;
  let idempotencyStore = overrides.idempotencyStore;

  if (!repo || !idempotencyStore) {
    if (config.store === 'dynamodb') {
      const tableName = config.tableName as string;
      const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
      const { DynamoIdentityRepository } = await import('../adapters/outbound/dynamodb/dynamo-identity-repository.ts');
      const { DynamoIdempotencyStore } = await import('../adapters/outbound/dynamodb/dynamo-idempotency-store.ts');
      const client = createDocumentClient();
      repo ??= new DynamoIdentityRepository(client, tableName);
      idempotencyStore ??= new DynamoIdempotencyStore(client, tableName);
    } else {
      repo ??= new MemoryIdentityRepository();
      idempotencyStore ??= new InMemoryIdempotencyStore();
    }
  }

  return {
    config,
    idempotencyStore,
    handlers: createCommandHandlers({
      repo,
      clock: overrides.clock ?? systemClock,
      ids: overrides.ids ?? ulidGenerator,
      tokens: overrides.tokens ?? randomInviteTokens,
      termsVersion: config.termsVersion,
      inviteBaseUrl: config.inviteBaseUrl,
    }),
  };
};
