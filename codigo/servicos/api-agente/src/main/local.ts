import { UnauthorizedError } from '@mfp/service-kit';
import { assertLocalEnv, devHeaderIdentity } from '@mfp/service-kit/local';
import { MemoryActionLog } from '../adapters/outbound/memory/memory-action-log.ts';
import { MemoryConversationRepository } from '../adapters/outbound/memory/memory-conversation-repository.ts';
import { MemoryControlsStore } from '../adapters/outbound/memory/memory-controls-store.ts';
import { MemorySettingsStore } from '../adapters/outbound/memory/memory-settings-store.ts';
import { MemoryUsageRepository } from '../adapters/outbound/memory/memory-usage-repository.ts';
import type { Authenticator } from '../ports/authenticator.ts';
import type { Config } from './config.ts';
import { createContainer, type Container, type Overrides } from './container.ts';

/** The local edge already validated the token and says who it is in `x-dev-actor`; the token is still forwarded. */
export const localEdgeAuthenticator: Authenticator = {
  authenticate(headers) {
    const actor = devHeaderIdentity.actor({ headers } as Parameters<typeof devHeaderIdentity.actor>[0], undefined);
    if (!actor) return Promise.reject(new UnauthorizedError());
    const authorization = typeof headers.authorization === 'string' ? headers.authorization : '';
    return Promise.resolve({ userId: actor.userId, accessToken: authorization.replace(/^Bearer /i, '') });
  },
};

/** Local composition root (ADR-0067): `server.ts` and the tests. The build fails if it reaches the container bundle. */
export const createLocalContainer = async (config: Config, overrides: Overrides = {}): Promise<Container> => {
  assertLocalEnv(config.env);
  const memory = config.store === 'memory' ? { conversations: new MemoryConversationRepository(), usage: new MemoryUsageRepository(), actions: new MemoryActionLog(), settings: new MemorySettingsStore(), controls: new MemoryControlsStore() } : {};
  return createContainer(config, { authenticator: localEdgeAuthenticator, ...memory, ...overrides });
};
