import { FLAG_PASSWORD_SIGN_IN } from '@mfp/contracts';
import { IDEMPOTENCY_TTL_SECONDS, formatTraceparent, newSpanId, newTraceId, ulid, uuid, type IdempotencyStore, type LocalIdentity } from '@mfp/service-kit';
import { flagsFromEnvironment } from '@mfp/service-kit/flags';
import { createCommandHandlers, type CommandEnvelope, type CommandHandlers } from '../application/commands.ts';
import { replayingInviteLinks } from '../application/invite-link-replay.ts';
import { createHmac } from 'node:crypto';
import { createInviteExpirySweep, type SweepResult } from '../application/invite-expiry.ts';
import { createPasswordSignInHandlers, type PasswordSignInHandlers } from '../application/password-sign-in.ts';
import { createTestAccountHandlers, type TestAccountHandlers } from '../application/test-accounts.ts';
import type { AccountNotices, CodeRequestCounter, PasswordAccounts, PasswordSignInFlag } from '../ports/password-accounts.ts';
import type { TestAccountDirectory, TestAccountFlag } from '../ports/test-accounts.ts';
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
  /** E2E test accounts (ADR-0066); `undefined` where the capability does not exist (always in prod). */
  readonly testAccounts: TestAccountHandlers | undefined;
  /** E-mail and password sign-in (ADR-0071): every environment, held to the AppConfig flag. */
  readonly passwordSignIn: PasswordSignInHandlers;
  /** Expires the open invites past their validity (CMD-ExpireInvite, scheduled; cr01 IDF-007). */
  readonly expireOverdueInvites: () => Promise<SweepResult>;
}

export interface Overrides {
  readonly localIdentity?: LocalIdentity;
  readonly repo?: IdentityRepository;
  readonly idempotencyStore?: IdempotencyStore;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
  readonly tokens?: InviteTokens;
  readonly sealer?: InviteTokenSealer;
  readonly testAccountDirectory?: TestAccountDirectory;
  readonly testAccountFlag?: TestAccountFlag;
  readonly passwordAccounts?: PasswordAccounts;
  readonly codeRequestCounter?: CodeRequestCounter;
  readonly accountNotices?: AccountNotices;
  readonly passwordSignInFlag?: PasswordSignInFlag;
}

const AWS = 'the AWS composition only builds DynamoDB and Cognito adapters; the in-memory ones live in main/local.ts (ADR-0067)';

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
  let codeRequestCounter = overrides.codeRequestCounter;

  if (!repo || !idempotencyStore || !codeRequestCounter) {
    if (config.store !== 'dynamodb') throw new Error(`STORE=${config.store}: ${AWS}`);
    const tableName = config.tableName as string;
    const { createDocumentClient } = await import('../adapters/outbound/dynamodb/document-client.ts');
    const { DynamoIdentityRepository } = await import('../adapters/outbound/dynamodb/dynamo-identity-repository.ts');
    const { DynamoIdempotencyStore } = await import('../adapters/outbound/dynamodb/dynamo-idempotency-store.ts');
    const client = createDocumentClient();
    const { DynamoCodeRequestCounter } = await import('../adapters/outbound/dynamodb/dynamo-code-request-counter.ts');
    repo ??= new DynamoIdentityRepository(client, tableName);
    idempotencyStore ??= new DynamoIdempotencyStore(client, tableName);
    codeRequestCounter ??= new DynamoCodeRequestCounter(client, tableName);
  }

  const sealer =
    overrides.sealer ??
    fieldCipherSealer(
      await createFieldCipher({ env: config.env, mode: config.tokenCipher, kmsKeyId: config.inviteTokenKmsKeyId }),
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
  return {
    config,
    ...(overrides.localIdentity ? { localIdentity: overrides.localIdentity } : {}),
    idempotencyStore: replayingInviteLinks(idempotencyStore, sealer, config.inviteBaseUrl),
    handlers,
    testAccounts: await testAccounts(config, overrides, { repo, clock, ids, handlers }),
    passwordSignIn: await passwordSignIn(config, overrides, clock, codeRequestCounter),
    expireOverdueInvites: createInviteExpirySweep({
      repo,
      clock,
      expire: (inviteId) => handlers.expireInvite(systemEnvelope('ExpireInvite', inviteId, INVITE_SCHEDULER), { inviteId }),
    }),
  };
};

const SYSTEM_ACTOR = { userId: 'system-test-accounts', familyId: undefined, roles: [], memberships: {}, type: 'system' } as const;
const INVITE_SCHEDULER = { ...SYSTEM_ACTOR, userId: 'system-invite-expiry' } as const;

/** Envelope of a command the service runs for itself: its own correlation and a fresh idempotency key. */
const systemEnvelope = (operation: string, subject: string, actor: typeof SYSTEM_ACTOR | typeof INVITE_SCHEDULER = SYSTEM_ACTOR): CommandEnvelope => {
  const key = ulid();
  const fingerprint = `${operation}:${subject}`;
  return {
    actor,
    correlationId: uuid(),
    traceparent: formatTraceparent(newTraceId(), newSpanId()),
    idempotency: {
      key,
      scope: actor.userId,
      operation,
      fingerprint,
      recordFor: (output) => ({
        scope: actor.userId,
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
    // The in-memory directory and the always-on flag of local/test come from `local.ts` (ADR-0067).
    if (config.testAccounts.directory !== 'cognito') throw new Error(`Test account directory ${config.testAccounts.directory}: ${AWS}`);
    const { CognitoTestAccountDirectory } = await import('../adapters/outbound/cognito/cognito-test-account-directory.ts');
    directory = new CognitoTestAccountDirectory(config.testAccounts.userPoolId as string);
  }
  let enabled = overrides.testAccountFlag;
  if (!enabled) {
    const flags = flagsFromEnvironment(process.env, (error) => console.error(JSON.stringify({ level: 'error', msg: 'feature flags unreadable', error: String(error) })));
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

const flagsOf = () =>
  flagsFromEnvironment(process.env, (error) => console.error(JSON.stringify({ level: 'error', msg: 'feature flags unreadable', error: String(error) })));

/** E-mail and password sign-in (ADR-0071): the user pool in AWS; the memory pool and flag come from `local.ts`. */
const passwordSignIn = async (config: Config, overrides: Overrides, clock: Clock, counter: CodeRequestCounter): Promise<PasswordSignInHandlers> => {
  let accounts = overrides.passwordAccounts;
  if (!accounts) {
    if (config.passwordSignIn.accounts !== 'cognito') throw new Error(`Password accounts ${config.passwordSignIn.accounts}: ${AWS}`);
    const { CognitoPasswordAccounts } = await import('../adapters/outbound/cognito/cognito-password-accounts.ts');
    accounts = new CognitoPasswordAccounts(config.passwordSignIn.userPoolId as string, config.passwordSignIn.clientId as string);
  }
  let notices = overrides.accountNotices;
  if (!notices) {
    if (!config.passwordSignIn.mailFrom) throw new Error(`Account notices need MAIL_FROM: ${AWS}`);
    const { SesAccountNotices } = await import('../adapters/outbound/ses/ses-account-notices.ts');
    notices = new SesAccountNotices(config.passwordSignIn.mailFrom);
  }
  let enabled = overrides.passwordSignInFlag;
  if (!enabled) {
    const flags = flagsOf();
    enabled = () => flags.isEnabled(FLAG_PASSWORD_SIGN_IN, false);
  }
  const key = config.passwordSignIn.signingKey;
  return createPasswordSignInHandlers({
    accounts,
    enabled,
    counter,
    notices,
    clock,
    sign: async (payload) => {
      // Functions that never sign (the test account purge) do not read the key; an unread key never signs.
      if (!key) throw new Error('The sign-up signing key was not loaded.');
      return createHmac('sha256', key).update(payload).digest('base64url');
    },
  });
};
