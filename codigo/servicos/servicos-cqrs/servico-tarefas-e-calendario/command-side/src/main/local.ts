import { randomBytes } from 'node:crypto';
import { createLocalFieldCipher, InMemoryIdempotencyStore, assertLocalEnv, devHeaderIdentity } from '@mfp/service-kit/local';
import { MemoryExternalCopy, SAMPLE_FAMILY } from '@mfp/servico-tarefas-e-calendario-shared/memory';
import { SampleGoogle } from '../adapters/outbound/memory/sample-google.ts';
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
          copy: new MemoryExternalCopy(),
        }
      : {};
  // The commands and the synchronization are two processes with the same key when there is a table behind them.
  const cipher = createLocalFieldCipher(process.env.CALENDAR_LOCAL_KEY ?? randomBytes(32).toString('base64'));
  const quiet = config.syncQueueUrl ? {} : { sync: { request: () => Promise.resolve() } };
  const accounts = config.google ? {} : { accounts: new SampleGoogle(process.env.GOOGLE_CALENDAR_RETURN_URL ?? 'http://localhost:4000/app/calendar/callback') };
  return createContainer(config, { cipher, ...accounts, ...quiet, ...memory, localIdentity: devHeaderIdentity, ...overrides });
};
