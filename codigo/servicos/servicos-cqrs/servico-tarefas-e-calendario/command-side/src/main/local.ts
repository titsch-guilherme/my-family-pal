import { InMemoryIdempotencyStore, assertLocalEnv, devHeaderIdentity } from '@mfp/service-kit/local';
import { SAMPLE_FAMILY } from '@mfp/servico-tarefas-e-calendario-shared/memory';
import { MemoryTaskRepository, MemoryMemberDirectory } from '../adapters/outbound/memory/memory-task-repository.ts';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

export interface LocalOptions {
  /** `memory` store only: start with the sample family of the prototypes. */
  readonly seedSampleFamily?: boolean;
}

/**
 * Local composition root (ADR-0067): `server.ts` (pnpm local:up) and the tests. Adds the in-memory adapters
 * (`STORE=memory`), the sample family and the `x-dev-actor` identity of the local edge to the AWS composition. No
 * Lambda entry point imports this file; the build and `verificar-sem-mock` fail if it reaches a bundle.
 */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}, options: LocalOptions = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  const memory =
    config.store === 'memory'
      ? {
          repo: new MemoryTaskRepository(),
          directory: new MemoryMemberDirectory(options.seedSampleFamily ? [SAMPLE_FAMILY] : []),
          idempotencyStore: new InMemoryIdempotencyStore(),
        }
      : {};
  return createContainer(config, { ...memory, localIdentity: devHeaderIdentity, ...overrides });
};
