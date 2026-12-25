// Fake session for local development and tests (standalone remotes, fake adapters).
// Never use in prod: @mfp/web-config rejects `auth.mode = "dev"` when `environment = "prod"`.

import { createInMemorySessionStore } from './in-memory-session-store.ts';
import type { Session, SessionProvider, SessionUser } from './session.ts';

export interface DevSessionProviderOptions {
  readonly user?: SessionUser;
  readonly accessToken?: string;
  /** Default `true`: starts authenticated after `initialize()`. */
  readonly autoSignIn?: boolean;
  /**
   * Keeps the "signed out" state in the tab session (sessionStorage): reloading the page stays without a session until
   * signing in again, as with the real login. Used by the app in `auth.mode = "dev"` (e.g. capturing the invite without
   * a session); the tests do not use it, so one test does not leak into another.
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

// Persona of the approved prototypes (05-design): synthetic data.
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
    block() {
      if (store.getSnapshot().status === 'authenticated') store.setBlocked();
    },
    async signOut() {
      if (options.persistSignOut) storage()?.setItem(SIGNED_OUT_KEY, '1');
      store.set(null);
    },
  };
}
