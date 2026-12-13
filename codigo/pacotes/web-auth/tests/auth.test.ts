import { describe, expect, it, vi } from 'vitest';
import {
  AuthError,
  base64UrlEncode,
  buildAuthorizeUrl,
  computeCodeChallenge,
  createCognitoSessionProvider,
  createInMemorySessionStore,
  createPkcePair,
  decodeJwtPayload,
  generateCodeVerifier,
  type TransientStorage,
} from '../src/index.ts';
import { createDevSessionProvider } from '../src/local.ts';

describe('PKCE', () => {
  it('computes the S256 code_challenge of the RFC 7636 test vector (appendix B)', async () => {
    const challenge = await computeCodeChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk');
    expect(challenge).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
  });

  it('gera verifier base64url com 43 caracteres e pares distintos', async () => {
    const verifier = generateCodeVerifier();
    expect(verifier).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const a = await createPkcePair();
    const b = await createPkcePair();
    expect(a.verifier).not.toBe(b.verifier);
    expect(a.challenge).toBe(await computeCodeChallenge(a.verifier));
    expect(a.method).toBe('S256');
  });

  it('monta a URL /oauth2/authorize do Cognito', () => {
    const url = new URL(
      buildAuthorizeUrl({
        authority: 'https://auth.dev.my-family-pal.com',
        clientId: 'web-app',
        redirectUri: 'https://dev.my-family-pal.com/app/auth/callback',
        scopes: ['openid', 'mfp-api/family.read'],
        state: 'st',
        codeChallenge: 'ch',
        identityProvider: 'Google',
      }),
    );
    expect(url.origin + url.pathname).toBe('https://auth.dev.my-family-pal.com/oauth2/authorize');
    expect(url.searchParams.get('response_type')).toBe('code');
    expect(url.searchParams.get('scope')).toBe('openid mfp-api/family.read');
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('identity_provider')).toBe('Google');
  });
});

describe('in-memory session', () => {
  it('notifies subscribers and keeps a stable snapshot', () => {
    const store = createInMemorySessionStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    expect(store.getSnapshot().status).toBe('unknown');
    store.set({ accessToken: 't', expiresAt: 1, user: { subject: 's' } });
    expect(store.getSnapshot()).toBe(store.getSnapshot());
    expect(store.getSnapshot().status).toBe('authenticated');
    unsubscribe();
    store.set(null);
    expect(listener).toHaveBeenCalledOnce();
    expect(store.getSnapshot().status).toBe('anonymous');
  });

  it('dev provider is authenticated after initialize and signs out on signOut', async () => {
    const provider = createDevSessionProvider({ accessToken: 'dev' });
    await provider.initialize();
    expect(await provider.getAccessToken()).toBe('dev');
    await provider.signOut();
    expect(await provider.getAccessToken()).toBeNull();
  });
});

const jwt = (claims: Record<string, unknown>) => `h.${base64UrlEncode(new TextEncoder().encode(JSON.stringify(claims)))}.s`;

function memoryStorage(): TransientStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

describe('adaptador Cognito', () => {
  const base = {
    domain: 'https://auth.dev.my-family-pal.com',
    clientId: 'web-app',
    redirectUri: 'https://dev.my-family-pal.com/app/auth/callback',
    logoutUri: 'https://dev.my-family-pal.com/app/',
    scopes: ['openid'],
  };

  it('redirects with PKCE and exchanges the code for the token in the callback', async () => {
    const storage = memoryStorage();
    const navigate = vi.fn<(url: string) => void>();
    let now = 1_000_000;
    const fetchMock = vi.fn<typeof fetch>(async () =>
      Response.json({
        access_token: jwt({ sub: 'u-1' }),
        id_token: jwt({ sub: 'u-1', name: 'Ana' }),
        refresh_token: 'r-1',
        expires_in: 900,
      }),
    );
    const provider = createCognitoSessionProvider({ ...base, transientStorage: storage, navigate, fetch: fetchMock, now: () => now });

    await provider.signIn({ returnTo: '/invite/abc' });
    const authorize = new URL(navigate.mock.calls[0]![0]);
    const state = authorize.searchParams.get('state')!;

    const result = await provider.handleRedirectCallback(`${base.redirectUri}?code=xyz&state=${state}`);
    expect(result.returnTo).toBe('/invite/abc');
    expect(storage.data.size).toBe(0);
    const [, init] = fetchMock.mock.calls[0]!;
    const body = new URLSearchParams(String(init?.body));
    expect(body.get('grant_type')).toBe('authorization_code');
    expect(body.get('code_verifier')).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(provider.getSnapshot().session?.user.name).toBe('Ana');

    // Close to expiry: refreshes with the refresh token (in memory).
    now += 899_000;
    await provider.getAccessToken();
    const refreshBody = new URLSearchParams(String(fetchMock.mock.calls[1]![1]?.body));
    expect(refreshBody.get('grant_type')).toBe('refresh_token');
    expect(refreshBody.get('refresh_token')).toBe('r-1');
  });

  it('rejeita callback com state diferente', async () => {
    const storage = memoryStorage();
    const provider = createCognitoSessionProvider({ ...base, transientStorage: storage, navigate: () => {}, fetch: vi.fn() });
    await provider.signIn();
    await expect(provider.handleRedirectCallback(`${base.redirectUri}?code=xyz&state=forjado`)).rejects.toBeInstanceOf(AuthError);
  });

  it('decodifica payload de JWT', () => {
    expect(decodeJwtPayload(jwt({ sub: 'x', 'mfp:uid': 'u' }))).toEqual({ sub: 'x', 'mfp:uid': 'u' });
  });
});
