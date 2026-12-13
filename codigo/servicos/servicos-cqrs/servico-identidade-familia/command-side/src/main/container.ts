import { IDEMPOTENCY_TTL_SECONDS, InMemoryIdempotencyStore, formatTraceparent, newSpanId, newTraceId, ulid, uuid, type IdempotencyStore } from '@mfp/service-kit';
import { FLAG_PASSWORD_SIGN_IN } from '@mfp/contracts';
import { flagsFromEnvironment } from '@mfp/service-kit/flags';
import { createCommandHandlers, type CommandEnvelope, type CommandHandlers } from '../application/commands.ts';
import { createTestAccountHandlers, type TestAccountHandlers } from '../application/test-accounts.ts';
import { MemoryTestAccountDirectory } from '../adapters/outbound/memory/memory-test-account-directory.ts';
import type { TestAccountDirectory, TestAccountFlag } from '../ports/test-accounts.ts';
import { createFieldCipher } from '@mfp/service-kit/crypto';
import { fieldCipherSealer } from '../adapters/outbound/crypto/invite-token-sealer.ts';
import { randomInviteTokens } from '../adapters/outbound/crypto/invite-tokens.ts';
import { MemoryIdentityRepository } from '../adapters/outbound/memory/memory-identity-repository.ts';
import type { Clock, IdGenerator, IdentityRepository, InviteTokenSealer, InviteTokens } from '../ports/identity-repository.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  readonly idempotencyStore: IdempotencyStore;
  readonly handlers: CommandHandlers;
  /** E2E test accounts (ADR-0066); `undefined` where the capability does not exist (always in prod). */
  readonly testAccounts: TestAccountHandlers | undefined;
}

export interface Overrides {
  readonly repo?: IdentityRepository;
  readonly idempotencyStore?: IdempotencyStore;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
  readonly tokens?: InviteTokens;
  readonly sealer?: InviteTokenSealer;
  readonly testAccountDirectory?: TestAccountDirectory;
  readonly testAccountFlag?: TestAccountFlag;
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

  const sealer =
    overrides.sealer ??
    fieldCipherSealer(
      await createFieldCipher({ env: config.env, mode: config.tokenCipher, kmsKeyId: config.inviteTokenKmsKeyId, localKey: config.inviteTokenLocalKey }),
    );

  const clock = overrides.clock ?? systemClock;
  const ids = overrides.ids ?? ulidGenerator;
  const handlers = createCommandHandlers({
    repo,
    clock,
    ids,
    tokens: overrides.tokens ?? randomInviteTokens,
    sealer,
    termsVersion: config.termsVersion,
    inviteBaseUrl: config.inviteBaseUrl,
  });
  return { config, idempotencyStore, handlers, testAccounts: await testAccounts(config, overrides, { repo, clock, ids, handlers }) };
};

const SYSTEM_ACTOR = { userId: 'system-test-accounts', familyId: undefined, roles: [], memberships: {}, type: 'system' } as const;

/** Envelope of a command the service runs for itself: its own correlation and a fresh idempotency key. */
const systemEnvelope = (operation: string, subject: string): CommandEnvelope => {
  const key = ulid();
  const fingerprint = `${operation}:${subject}`;
  return {
    actor: SYSTEM_ACTOR,
    correlationId: uuid(),
    traceparent: formatTraceparent(newTraceId(), newSpanId()),
    idempotency: {
      key,
      scope: SYSTEM_ACTOR.userId,
      operation,
      fingerprint,
      recordFor: (output) => ({
        scope: SYSTEM_ACTOR.userId,
        key,
        operation,
        fingerprint,
        status: 200,
        body: output,
        createdAt: new Date().toISOString(),
        expiresAt: Math.floor(Date.now() / 1000) + IDEMPOTENCY_TTL_SECONDS,
      }),
    },
  };
};

/** Wires the E2E test accounts only where the configuration has them (never in prod; `loadConfig` refuses it). */
const testAccounts = async (
  config: Config,
  overrides: Overrides,
  core: { repo: IdentityRepository; clock: Clock; ids: IdGenerator; handlers: CommandHandlers },
): Promise<TestAccountHandlers | undefined> => {
  if (!config.testAccounts || config.env === 'prod') return undefined;
  let directory = overrides.testAccountDirectory;
  if (!directory) {
    if (config.testAccounts.directory === 'cognito') {
      const { CognitoTestAccountDirectory } = await import('../adapters/outbound/cognito/cognito-test-account-directory.ts');
      directory = new CognitoTestAccountDirectory(config.testAccounts.userPoolId as string);
    } else {
      directory = new MemoryTestAccountDirectory(core.clock);
    }
  }
  let enabled = overrides.testAccountFlag;
  if (!enabled) {
    const local = config.env === 'local' || config.env === 'test';
    // Local and test have no AppConfig: there the capability is on whenever it is configured.
    const flags = local
      ? { isEnabled: async () => true }
      : flagsFromEnvironment(process.env, (error) => console.error(JSON.stringify({ level: 'error', msg: 'feature flags unreadable', error: String(error) })));
    enabled = () => flags.isEnabled(FLAG_PASSWORD_SIGN_IN, false);
  }
  return createTestAccountHandlers({
    directory,
    enabled,
    clock: core.clock,
    ids: core.ids,
    deleteAccountData: async (userId) => {
      if (!(await core.repo.getUser(userId))) return false;
      await core.handlers.deleteTestAccountData(systemEnvelope('DeleteTestAccount', userId), userId);
      return true;
    },
  });
};
