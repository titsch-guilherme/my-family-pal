import { LOCAL_DEVELOPMENT_KEY, assertLocalEnv, createLocalFieldCipher, devHeaderIdentity } from '@mfp/service-kit/local';
import { MemoryReadModel, MemoryWriteModelSource } from '../adapters/outbound/memory/memory-read-model.ts';
import type { Config } from './config.ts';
import { createContainer, inviteTokenContext, type Container, type Overrides } from './container.ts';

/**
 * Local composition root (ADR-0067): in-memory read model (`STORE=memory`), the local cipher of the invite tokens
 * (`TOKEN_CIPHER=local`) and the `x-dev-actor` identity. Only `server.ts` and the tests import it.
 */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  const memory = config.store === 'memory' ? { views: new MemoryReadModel(), source: new MemoryWriteModelSource() } : {};
  let cipher = {};
  if (config.tokenCipher === 'local') {
    const local = createLocalFieldCipher(config.inviteTokenLocalKey ?? LOCAL_DEVELOPMENT_KEY);
    cipher = { opener: { open: (ciphertext: string, { familyId, tokenHash }: { familyId: string; tokenHash: string }) => local.decrypt(ciphertext, inviteTokenContext(familyId, tokenHash)) } };
  }
  return createContainer(config, { ...memory, ...cipher, localIdentity: devHeaderIdentity, ...overrides });
};
