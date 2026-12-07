// Adaptador Cognito (managed login + Google, Authorization Code + PKCE) — ADR-0015.
//
// ESTADO: esqueleto não validado contra um User Pool real. Decisões pendentes:
// - o refresh token fica só em memória (recarregar a página = novo login silencioso/novo login).
//   O token handler em `/api/auth/*` (cookie HttpOnly) proposto em
//   03-arquitetura/01-sistema/05-seguranca-e-autenticacao (pergunta 2) substituiria `refresh()`.
// - o par PKCE + state fica em sessionStorage só durante o redirect (não é token) e é apagado no callback.

import { createInMemorySessionStore } from './in-memory-session-store.ts';
import { buildAuthorizeUrl, createPkcePair, decodeJwtPayload, generateState } from './pkce.ts';
import type { Session, SessionProvider, SignInOptions } from './session.ts';

export interface TransientStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface CognitoSessionProviderOptions {
  /** Domínio do managed login, ex.: `https://auth.dev.my-family-pal.com`. */
  readonly domain: string;
  readonly clientId: string;
  /** URL absoluta de callback, ex.: `https://dev.my-family-pal.com/app/auth/callback`. */
  readonly redirectUri: string;
  /** URL absoluta para onde o Cognito volta após o logout. */
  readonly logoutUri: string;
  readonly scopes: readonly string[];
  readonly identityProvider?: string;
  readonly fetch?: typeof globalThis.fetch;
  /** Padrão: `sessionStorage`. Só guarda verifier/state/returnTo durante o redirect. */
  readonly transientStorage?: TransientStorage;
  /** Padrão: `location.assign`. */
  readonly navigate?: (url: string) => void;
  readonly now?: () => number;
  /** Renova quando faltar menos que isto para expirar. Padrão 60 s. */
  readonly refreshSkewMs?: number;
}

interface PendingLogin {
  readonly verifier: string;
  readonly state: string;
  readonly returnTo: string;
}

interface TokenResponse {
  readonly access_token: string;
  readonly id_token?: string;
  readonly refresh_token?: string;
  readonly expires_in: number;
}

const PENDING_KEY = 'mfp.auth.pending';

export class AuthError extends Error {
  readonly code: 'state-mismatch' | 'missing-code' | 'token-exchange-failed' | 'idp-error';

  constructor(code: AuthError['code'], message: string) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
  }
}

export function createCognitoSessionProvider(options: CognitoSessionProviderOptions): SessionProvider {
  const store = createInMemorySessionStore();
  const doFetch = options.fetch ?? ((input: RequestInfo | URL, init?: RequestInit) => globalThis.fetch(input, init));
  const storage = options.transientStorage ?? globalThis.sessionStorage;
  const navigate = options.navigate ?? ((url: string) => globalThis.location.assign(url));
  const now = options.now ?? Date.now;
  const skew = options.refreshSkewMs ?? 60_000;
  let refreshToken: string | null = null;
  let refreshing: Promise<string | null> | null = null;

  const tokenRequest = async (body: Record<string, string>): Promise<TokenResponse> => {
    const response = await doFetch(new URL('/oauth2/token', options.domain), {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: options.clientId, ...body }).toString(),
    });
    if (!response.ok) throw new AuthError('token-exchange-failed', `Cognito /oauth2/token respondeu ${response.status}`);
    return (await response.json()) as TokenResponse;
  };

  const applyTokens = (tokens: TokenResponse, previous: Session | null): Session => {
    if (tokens.refresh_token) refreshToken = tokens.refresh_token;
    const session: Session = {
      accessToken: tokens.access_token,
      expiresAt: now() + tokens.expires_in * 1000,
      user: tokens.id_token ? userFromIdToken(tokens.id_token) : (previous?.user ?? { subject: subjectOf(tokens.access_token) }),
    };
    store.set(session);
    return session;
  };

  const refresh = async (): Promise<string | null> => {
    if (!refreshToken) {
      store.set(null);
      return null;
    }
    try {
      const tokens = await tokenRequest({ grant_type: 'refresh_token', refresh_token: refreshToken });
      return applyTokens(tokens, store.getSnapshot().session).accessToken;
    } catch {
      refreshToken = null;
      store.set(null);
      return null;
    }
  };

  return {
    getSnapshot: store.getSnapshot,
    subscribe: store.subscribe,

    async initialize() {
      if (store.getSnapshot().status === 'unknown') store.set(null);
    },

    async getAccessToken() {
      const { session } = store.getSnapshot();
      if (!session) return null;
      if (session.expiresAt - skew > now()) return session.accessToken;
      refreshing ??= refresh().finally(() => {
        refreshing = null;
      });
      return refreshing;
    },

    async signIn(signInOptions?: SignInOptions) {
      const pkce = await createPkcePair();
      const pending: PendingLogin = { verifier: pkce.verifier, state: generateState(), returnTo: signInOptions?.returnTo ?? '/' };
      storage.setItem(PENDING_KEY, JSON.stringify(pending));
      navigate(
        buildAuthorizeUrl({
          authority: options.domain,
          clientId: options.clientId,
          redirectUri: options.redirectUri,
          scopes: options.scopes,
          state: pending.state,
          codeChallenge: pkce.challenge,
          ...(options.identityProvider ? { identityProvider: options.identityProvider } : {}),
        }),
      );
    },

    async handleRedirectCallback(url: string) {
      const params = new URL(url).searchParams;
      const raw = storage.getItem(PENDING_KEY);
      storage.removeItem(PENDING_KEY);
      const pending = raw ? (JSON.parse(raw) as PendingLogin) : null;
      if (params.get('error')) throw new AuthError('idp-error', `Login recusado: ${params.get('error')}`);
      if (!pending || params.get('state') !== pending.state) throw new AuthError('state-mismatch', 'state inválido no callback');
      const code = params.get('code');
      if (!code) throw new AuthError('missing-code', 'callback sem code');
      const tokens = await tokenRequest({
        grant_type: 'authorization_code',
        code,
        redirect_uri: options.redirectUri,
        code_verifier: pending.verifier,
      });
      applyTokens(tokens, null);
      return { returnTo: pending.returnTo };
    },

    async signOut() {
      refreshToken = null;
      store.set(null);
      const url = new URL('/logout', options.domain);
      url.searchParams.set('client_id', options.clientId);
      url.searchParams.set('logout_uri', options.logoutUri);
      navigate(url.toString());
    },
  };
}

function userFromIdToken(idToken: string) {
  const claims = decodeJwtPayload(idToken);
  const str = (key: string) => (typeof claims[key] === 'string' ? (claims[key] as string) : undefined);
  const name = str('name');
  const email = str('email');
  const pictureUrl = str('picture');
  return {
    subject: str('sub') ?? 'unknown',
    ...(name ? { name } : {}),
    ...(email ? { email } : {}),
    ...(pictureUrl ? { pictureUrl } : {}),
  };
}

function subjectOf(accessToken: string): string {
  try {
    const sub = decodeJwtPayload(accessToken)['sub'];
    return typeof sub === 'string' ? sub : 'unknown';
  } catch {
    return 'unknown';
  }
}
