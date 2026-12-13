import { ulid, type IdempotencyStore, type LocalIdentity } from '@mfp/service-kit';
import { createCommandHandlers, type CommandHandlers } from '../application/commands.ts';
import { createFieldCipher } from '@mfp/service-kit/crypto';
import { fieldCipherSealer } from '../adapters/outbound/crypto/invite-token-sealer.ts';
import { randomInviteTokens } from '../adapters/outbound/crypto/invite-tokens.ts';
import type { Clock, IdGenerator, IdentityRepository, InviteTokenSealer, InviteTokens } from '../ports/identity-repository.ts';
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
  readonly repo?: IdentityRepository;
  readonly idempotencyStore?: IdempotencyStore;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
  readonly tokens?: InviteTokens;
  readonly sealer?: InviteTokenSealer;
}

const AWS = 'the AWS composition only builds DynamoDB adapters; the in-memory ones live in main/local.ts (ADR-0067)';

const systemClock: Clock = { now: () => new Date() };
const ulidGenerator: IdGenerator = { next: () => ulid() };

/**
 * Composition root of the AWS artifacts (Lambda entry point): DynamoDB adapters and the KMS cipher only, loaded by
 * dynamic import. The in-memory adapters, the local cipher and the local identity come from `local.ts` (server.ts and
 * tests), never imported from here, so they stay out of the Lambda bundle (ADR-0067).
 */
export const createContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  let repo = overrides.repo;
  let idempotencyStore = overrides.idempotencyStore;

  if (!repo || !idempotencyStore) {
    if (config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: ${AWS}`);
    const tableName = config.tableName as string;
    const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
    const { DynamoIdentityRepository } = await import('../adapters/outbound/dynamodb/dynamo-identity-repository.ts');
    const { DynamoIdempotencyStore } = await import('../adapters/outbound/dynamodb/dynamo-idempotency-store.ts');
    const client = createDocumentClient();
    repo ??= new DynamoIdentityRepository(client, tableName);
    idempotencyStore ??= new DynamoIdempotencyStore(client, tableName);
  }

  const sealer =
    overrides.sealer ??
    fieldCipherSealer(
      await createFieldCipher({ env: config.env, mode: config.tokenCipher, kmsKeyId: config.inviteTokenKmsKeyId }),
    );

  return {
    config,
    ...(overrides.localIdentity ? { localIdentity: overrides.localIdentity } : {}),
    idempotencyStore,
    handlers: createCommandHandlers({
      repo,
      clock: overrides.clock ?? systemClock,
      ids: overrides.ids ?? ulidGenerator,
      tokens: overrides.tokens ?? randomInviteTokens,
      sealer,
      termsVersion: config.termsVersion,
      inviteBaseUrl: config.inviteBaseUrl,
    }),
  };
};
