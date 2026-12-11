// Sessão falsa para desenvolvimento local e testes (remotes standalone, adaptadores fake).
// Nunca usar em prod: @mfp/web-config rejeita `auth.mode = "dev"` quando `environment = "prod"`.

import { createInMemorySessionStore } from './in-memory-session-store.ts';
import type { Session, SessionProvider, SessionUser } from './session.ts';

export interface DevSessionProviderOptions {
  readonly user?: SessionUser;
  readonly accessToken?: string;
  /** Padrão `true`: já começa autenticada após `initialize()`. */
  readonly autoSignIn?: boolean;
}

// Persona dos protótipos aprovados (05-design): dados sintéticos.
const DEFAULT_USER: SessionUser = { subject: 'dev-user', name: 'Guilherme', email: 'guilherme@exemplo.com' };

export function createDevSessionProvider(options: DevSessionProviderOptions = {}): SessionProvider {
  const store = createInMemorySessionStore();
  const session: Session = {
    accessToken: options.accessToken ?? 'dev-access-token',
    expiresAt: Number.MAX_SAFE_INTEGER,
    user: options.user ?? DEFAULT_USER,
  };
  return {
    getSnapshot: store.getSnapshot,
    subscribe: store.subscribe,
    async initialize() {
      if (store.getSnapshot().status === 'unknown') store.set(options.autoSignIn === false ? null : session);
    },
    async getAccessToken() {
      return store.getSnapshot().session?.accessToken ?? null;
    },
    async signIn() {
      store.set(session);
    },
    async handleRedirectCallback() {
      store.set(session);
      return { returnTo: '/' };
    },
    async signOut() {
      store.set(null);
    },
  };
}
