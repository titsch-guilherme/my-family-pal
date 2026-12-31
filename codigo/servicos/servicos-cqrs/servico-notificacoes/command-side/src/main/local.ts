import { assertLocalEnv, devHeaderIdentity } from '@mfp/service-kit/local';
import { MemoryTable } from '@mfp/servico-notificacoes-shared/memory';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

/** Local composition root (ADR-0067): the table in memory (`STORE=memory`) and the `x-dev-actor` identity. */
export const createLocalContainer = (config: Config, overrides: Overrides = {}): Container => {
  assertLocalEnv(config.env);
  return createContainer(config, { ...(config.store === 'memory' ? { client: new MemoryTable() } : {}), localIdentity: devHeaderIdentity, ...overrides });
};
