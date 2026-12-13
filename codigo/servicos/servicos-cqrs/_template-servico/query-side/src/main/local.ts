import { assertLocalEnv, devHeaderIdentity } from '@mfp/service-kit/local';
import { MemoryItemViewRepository } from '../adapters/outbound/memory/memory-item-view-repository.ts';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

/** Local composition root (ADR-0067): in-memory read model (`STORE=memory`) and the `x-dev-actor` identity. */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  const memory = config.store === 'memory' ? { items: new MemoryItemViewRepository() } : {};
  return createContainer(config, { ...memory, localIdentity: devHeaderIdentity, ...overrides });
};
