import { InMemoryIdempotencyStore, LOCAL_DEVELOPMENT_KEY, assertLocalEnv, createLocalFieldCipher, devHeaderIdentity } from '@mfp/service-kit/local';
import { fieldCipherSealer } from '../adapters/outbound/crypto/invite-token-sealer.ts';
import { MemoryIdentityRepository } from '../adapters/outbound/memory/memory-identity-repository.ts';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

/**
 * Local composition root (ADR-0067): `server.ts` (pnpm local:up) and the tests. Adds the in-memory adapters
 * (`STORE=memory`), the local AES-GCM cipher of the invite tokens (`TOKEN_CIPHER=local`) and the `x-dev-actor` identity
 * of the local edge to the AWS composition. No Lambda entry point imports this file.
 */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  const memory = config.store === 'memory' ? { repo: new MemoryIdentityRepository(), idempotencyStore: new InMemoryIdempotencyStore() } : {};
  const cipher =
    config.tokenCipher === 'local' ? { sealer: fieldCipherSealer(createLocalFieldCipher(config.inviteTokenLocalKey ?? LOCAL_DEVELOPMENT_KEY)) } : {};
  return createContainer(config, { ...memory, ...cipher, localIdentity: devHeaderIdentity, ...overrides });
};
