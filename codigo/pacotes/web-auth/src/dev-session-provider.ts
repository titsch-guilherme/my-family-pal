// Sessão falsa para desenvolvimento local e testes (remotes standalone, adaptadores fake).
// Nunca usar em prod: @mfp/web-config rejeita `auth.mode = "dev"` quando `environment = "prod"`.

import { createInMemorySessionStore } from './in-memory-session-store.ts';
import type { Session, SessionProvider, SessionUser } from './session.ts';

export interface DevSessionProviderOptions {
  readonly user?: SessionUser;
  readonly accessToken?: string;
  /** Padrão `true`: já começa autenticada após `initialize()`. */
  readonly autoSignIn?: boolean;
  /**
   * Guarda o "saiu da conta" na sessão da aba (sessionStorage): recarregar a página continua sem sessão até
   * entrar de novo, como no login real. Usado pelo app em `auth.mode = "dev"` (ex.: capturar o convite sem
   * sessão); os testes não usam, para um teste não vazar para o outro.
   */
  readonly persistSignOut?: boolean;
}

const SIGNED_OUT_KEY = 'mfp.dev-session.signed-out';
const storage = (): Storage | null => {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null;
  }
};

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
      const signedOut = options.persistSignOut && storage()?.getItem(SIGNED_OUT_KEY) === '1';
      if (store.getSnapshot().status === 'unknown') store.set(options.autoSignIn === false || signedOut ? null : session);
    },
    async getAccessToken() {
      return store.getSnapshot().session?.accessToken ?? null;
    },
    async signIn() {
      if (options.persistSignOut) storage()?.removeItem(SIGNED_OUT_KEY);
      store.set(session);
    },
    async handleRedirectCallback() {
      if (options.persistSignOut) storage()?.removeItem(SIGNED_OUT_KEY);
      store.set(session);
      return { returnTo: '/' };
    },
    async signOut() {
      if (options.persistSignOut) storage()?.setItem(SIGNED_OUT_KEY, '1');
      store.set(null);
    },
  };
}
