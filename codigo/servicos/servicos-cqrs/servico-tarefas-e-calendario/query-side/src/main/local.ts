import { assertLocalEnv, devHeaderIdentity } from '@mfp/service-kit/local';
import { MemoryExternalCopy, SAMPLE_FAMILY } from '@mfp/servico-tarefas-e-calendario-shared/memory';
import { MemoryReadModel, MemoryWriteModelSource } from '../adapters/outbound/memory/memory-read-model.ts';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

export interface LocalOptions {
  /** `memory` store only: start with the sample family of the prototypes. */
  readonly seedSampleFamily?: boolean;
}

/** Local composition root (ADR-0067): in-memory read model, the sample family and the `x-dev-actor` identity. */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}, options: LocalOptions = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  const memory =
    config.store === 'memory'
      ? { read: new MemoryReadModel(options.seedSampleFamily ? [SAMPLE_FAMILY] : []), source: new MemoryWriteModelSource(), copy: new MemoryExternalCopy() }
      : {};
  return createContainer(config, { ...memory, localIdentity: devHeaderIdentity, ...overrides });
};
