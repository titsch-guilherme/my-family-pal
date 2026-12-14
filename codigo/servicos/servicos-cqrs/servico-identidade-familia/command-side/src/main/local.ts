import { InMemoryIdempotencyStore, LOCAL_DEVELOPMENT_KEY, assertLocalEnv, createLocalFieldCipher, devHeaderIdentity } from '@mfp/service-kit/local';
import { fieldCipherSealer } from '../adapters/outbound/crypto/invite-token-sealer.ts';
import { MemoryIdentityRepository } from '../adapters/outbound/memory/memory-identity-repository.ts';
import { MemoryAccountNotices, MemoryCodeRequestCounter, MemoryPasswordAccounts } from '../adapters/outbound/memory/memory-password-accounts.ts';
import { MemoryTestAccountDirectory } from '../adapters/outbound/memory/memory-test-account-directory.ts';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

/**
 * Local composition root (ADR-0067): `server.ts` (pnpm local:up) and the tests. Adds the in-memory adapters
 * (`STORE=memory`), the local AES-GCM cipher of the invite tokens (`TOKEN_CIPHER=local`), the in-memory directory of
 * the E2E test accounts and the `x-dev-actor` identity of the local edge to the AWS composition. No Lambda entry point imports this file.
 */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  const memory =
    config.store === 'memory'
      ? { repo: new MemoryIdentityRepository(), idempotencyStore: new InMemoryIdempotencyStore(), codeRequestCounter: new MemoryCodeRequestCounter() }
      : {};
  // E-mail and password sign-in (ADR-0071) outside AWS: an in-memory pool where there is none, and the flag on.
  const passwords = {
    ...(config.passwordSignIn.accounts === 'memory' ? { passwordAccounts: new MemoryPasswordAccounts() } : {}),
    ...(config.passwordSignIn.mailFrom ? {} : { accountNotices: new MemoryAccountNotices() }),
    passwordSignInFlag: async () => true,
  };
  const cipher =
    config.tokenCipher === 'local' ? { sealer: fieldCipherSealer(createLocalFieldCipher(config.inviteTokenLocalKey ?? LOCAL_DEVELOPMENT_KEY)) } : {};
  // E2E test accounts (ADR-0066) outside AWS: an in-memory directory where there is no user pool, and no AppConfig,
  // so the capability is on whenever it is configured.
  const testAccounts = config.testAccounts
    ? {
        ...(config.testAccounts.directory === 'memory' ? { testAccountDirectory: new MemoryTestAccountDirectory(overrides.clock ?? { now: () => new Date() }) } : {}),
        testAccountFlag: async () => true,
      }
    : {};
  return createContainer(config, { ...memory, ...cipher, ...testAccounts, ...passwords, localIdentity: devHeaderIdentity, ...overrides });
};
