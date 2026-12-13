import { InMemoryIdempotencyStore, assertLocalEnv, devHeaderIdentity } from '@mfp/service-kit/local';
import { MemoryItemRepository } from '../adapters/outbound/memory/memory-item-repository.ts';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

/**
 * Local composition root (ADR-0067): `server.ts` (pnpm local:up) and the tests. Adds the in-memory adapters
 * (`STORE=memory`) and the `x-dev-actor` identity of the local edge to the AWS composition. No Lambda entry point
 * imports this file; the build and `verificar-sem-mock` fail if it reaches a bundle.
 */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  const memory = config.store === 'memory' ? { items: new MemoryItemRepository(), idempotencyStore: new InMemoryIdempotencyStore() } : {};
  return createContainer(config, { ...memory, localIdentity: devHeaderIdentity, ...overrides });
};
