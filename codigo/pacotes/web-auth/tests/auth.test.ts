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
    expect(url.searchParams.has('prompt')).toBe(false);
  });

  it('[RF-IDF-AUTH-010] reauthentication asks for a fresh sign-in with prompt=login (cr01 IDF-002)', async () => {
    const navigate = vi.fn<(url: string) => void>();
    const data = new Map<string, string>();
    const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
    const provider = createCognitoSessionProvider({
      domain: 'https://auth.dev.my-family-pal.com',
      clientId: 'web-app',
      redirectUri: 'https://dev.my-family-pal.com/app/auth/callback',
      scopes: ['openid'],
      identityProvider: 'Google',
      transientStorage: storage,
      navigate,
      fetch: vi.fn<typeof fetch>(),
    } as never);
    await provider.signIn({ returnTo: '/profile', reauthenticate: true });
    const authorize = new URL(navigate.mock.calls[0]![0]);
    expect(authorize.searchParams.get('prompt')).toBe('login');
    expect(authorize.searchParams.get('identity_provider')).toBe('Google');
  });

  it('[RF-BKO-ACESSO-002] C01 opens the page that registers a passkey, which comes back like a sign-in', () => {
    const params = { authority: 'https://operators.example.com', clientId: 'dashboard', redirectUri: 'https://admin.example.com/auth/callback', scopes: ['openid'], state: 's', codeChallenge: 'c' };
    const url = new URL(buildAuthorizeUrl({ ...params, addPasskey: true }));
    expect(url.pathname).toBe('/passkeys/add');
    expect(url.search).toBe(new URL(buildAuthorizeUrl(params)).search);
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

  it('[RF-IDF-CONVITE-014] C03 entering with another account leaves the page once, and Cognito and Google ask who it is (DIV-2780)', async () => {
    const navigate = vi.fn<(url: string) => void>();
    const asked: string[] = [];
    const fetchMock = vi.fn<typeof fetch>(async (input) => {
      asked.push(String(input));
      return String(input).endsWith('/refresh') ? Response.json({ accessToken: jwt({ sub: 'ana' }), expiresIn: 900 }) : Response.json({});
    });
    const provider = createCognitoSessionProvider({ ...base, identityProvider: 'Google', tokenHandlerUrl: 'https://dev.my-family-pal.com/api/auth/v1', transientStorage: memoryStorage(), navigate, fetch: fetchMock });
    await provider.initialize();
    expect(provider.getSnapshot().status).toBe('authenticated');

    await provider.signOut({ stayOnPage: true });
    expect(provider.getSnapshot().status).toBe('anonymous');
    expect(asked.at(-1)).toMatch(/\/logout$/);
    await provider.signIn({ returnTo: '/invite/abc', chooseAccount: true });

    expect(navigate).toHaveBeenCalledOnce();
    const authorize = new URL(navigate.mock.calls[0]![0]);
    expect(authorize.pathname).toBe('/oauth2/authorize');
    expect(authorize.searchParams.get('identity_provider')).toBe('Google');
    expect(authorize.searchParams.get('prompt')).toBe('login select_account');
  });

  it('[RF-IDF-AUTH-007] C01 cancelled at Google: says where the person was going, and the next sign-ins still ask which account (DIV-2782)', async () => {
    const navigate = vi.fn<(url: string) => void>();
    const storage = memoryStorage();
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json({ access_token: jwt({ sub: 'bia' }), expires_in: 900 }));
    const page = () => createCognitoSessionProvider({ ...base, transientStorage: storage, navigate, fetch: fetchMock });
    const last = () => new URL(navigate.mock.calls.at(-1)![0]).searchParams;

    await page().signIn({ returnTo: '/invite/abc', chooseAccount: true });
    const back = page().handleRedirectCallback(`${base.redirectUri}?error=access_denied&state=${last().get('state')}`);
    await expect(back).rejects.toMatchObject({ code: 'cancelled', goingTo: '/invite/abc', returnTo: undefined });

    const again = page();
    await again.signIn({ returnTo: '/invite/abc' });
    expect(last().get('prompt')).toBe('login select_account');
    await again.handleRedirectCallback(`${base.redirectUri}?code=x&state=${last().get('state')}`);
    await again.signIn();
    expect(last().has('prompt')).toBe(false);
  });

  it('[RF-IDF-AUTH-007] only the sign-in of this tab counts as cancelled', async () => {
    const navigate = vi.fn<(url: string) => void>();
    const provider = createCognitoSessionProvider({ ...base, transientStorage: memoryStorage(), navigate, fetch: vi.fn<typeof fetch>() });
    await expect(provider.handleRedirectCallback(`${base.redirectUri}?error=access_denied`)).rejects.toMatchObject({ code: 'idp-error', goingTo: undefined });
    await provider.signIn({ returnTo: '/home' });
    await expect(provider.handleRedirectCallback(`${base.redirectUri}?error=access_denied&state=other`)).rejects.toMatchObject({ code: 'idp-error' });
  });

  it('[RF-IDF-AUTH-007] C02 without network in the callback: the failure also says where the person was going', async () => {
    const navigate = vi.fn<(url: string) => void>();
    const offline = vi.fn<typeof fetch>(async () => Promise.reject(new TypeError('Failed to fetch')));
    for (const handler of [{}, { tokenHandlerUrl: 'https://app.test/auth' }]) {
      const provider = createCognitoSessionProvider({ ...base, ...handler, transientStorage: memoryStorage(), navigate, fetch: offline });
      await provider.signIn({ returnTo: '/invite/abc' });
      const state = new URL(navigate.mock.calls.at(-1)![0]).searchParams.get('state');
      await expect(provider.handleRedirectCallback(`${base.redirectUri}?code=x&state=${state}`)).rejects.toMatchObject({ code: 'token-exchange-failed', goingTo: '/invite/abc' });
    }
  });

  it('[RF-IDF-AUTH-008] C01 another tab signed out: the session ends here too, and only an answer that says so ends it (DIV-2783)', async () => {
    let answer = () => Promise.resolve(Response.json({ accessToken: jwt({ sub: 'ana' }), expiresIn: 900 }));
    const provider = createCognitoSessionProvider({ ...base, tokenHandlerUrl: 'https://dev.my-family-pal.com/api/auth/v1', transientStorage: memoryStorage(), navigate: vi.fn(), fetch: () => answer() });
    await provider.initialize();
    await provider.checkSession!();
    expect(provider.getSnapshot().status).toBe('authenticated');

    answer = () => Promise.reject(new TypeError('offline'));
    await provider.checkSession!();
    answer = () => Promise.resolve(new Response('{}', { status: 502 }));
    await provider.checkSession!();
    expect(provider.getSnapshot().status).toBe('authenticated');

    answer = () => Promise.resolve(Response.json({}, { status: 401 }));
    await provider.checkSession!();
    expect(provider.getSnapshot().status).toBe('anonymous');
  });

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
    expect(authorize.searchParams.has('prompt')).toBe(false);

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

  // DIV-2141: what comes after the reauthentication is destructive ("Excluir conta") and would act on the other account.
  describe('[RF-IDF-AUTH-010] C02 reauthentication', () => {
    const token = (sub: string, uid: string) => jwt({ sub, 'mfp:uid': uid });
    const HANDLER = '/api/auth/v1';

    /** Ana is signed in, reauthenticates and comes back on a new page load with the token `back`. */
    const reauthenticated = async (back: string, options: { handler?: 'answers' | 'unreachable'; reauthenticate?: boolean; blockedIn?: 'redirect' | 'exchange'; cancelled?: boolean; currentBlocked?: boolean } = {}) => {
      const navigate = vi.fn<(url: string) => void>();
      const asked: Array<{ url: string; body: string }> = [];
      const ana = token('s-1', 'u-ana');
      let answer = ana;
      let returning = false;
      const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
        const url = String(input);
        asked.push({ url, body: String(init?.body) });
        if (url === `${HANDLER}/refresh` && options.currentBlocked) return Response.json({ error: 'account-blocked' }, { status: 403 });
        if (url === `${HANDLER}/refresh`) return Response.json({ accessToken: ana, expiresIn: 900 });
        if (url === `${HANDLER}/token`) {
          if (returning && options.blockedIn) return Response.json({ error: 'account-blocked' }, { status: 403 });
          if (returning && options.handler === 'unreachable') throw new Error('offline');
          if (returning && back !== ana && (JSON.parse(String(init?.body)) as { account?: object }).account) return Response.json({ error: 'other-account' }, { status: 403 });
          return Response.json({ accessToken: answer, expiresIn: 900 });
        }
        return Response.json({ access_token: answer, refresh_token: 'r', expires_in: 900 });
      });
      const storage = memoryStorage();
      const create = () => createCognitoSessionProvider({ ...base, transientStorage: storage, navigate, fetch: fetchMock, ...(options.handler ? { tokenHandlerUrl: HANDLER } : {}) });
      const callback = (answer = 'code=c') => `${base.redirectUri}?${answer}&state=${new URL(navigate.mock.lastCall![0]).searchParams.get('state')}`;
      const refused = `error=invalid_request&error_description=${encodeURIComponent('PreTokenGeneration failed with error The account is blocked.')}`;
      const before = create();
      await before.signIn();
      await before.handleRedirectCallback(callback());
      await before.signIn({ returnTo: '/account/profile', reauthenticate: options.reauthenticate ?? true });
      answer = back;
      returning = true;
      const after = create();
      let backTo: string | undefined;
      const outcome = await after.handleRedirectCallback(callback(options.cancelled ? 'error=access_denied' : options.blockedIn === 'redirect' ? refused : undefined)).catch((error: { code?: string; returnTo?: string }) => {
        backTo = error.returnTo;
        return error.code;
      });
      return { outcome, backTo, status: after.getSnapshot().status, token: after.getSnapshot().session?.accessToken ?? null, ana, asked };
    };
    const BIA = token('s-2', 'u-bia');

    it('goes on with the same account, by Google or by password', async () => {
      for (const back of [token('s-1', 'u-ana'), token('s-9', 'u-ana')]) {
        expect(await reauthenticated(back)).toMatchObject({ outcome: { returnTo: '/account/profile' }, token: back });
      }
    });

    it('tells the token handler who is reauthenticating; refused, the session goes on with who was signed in', async () => {
      const result = await reauthenticated(BIA, { handler: 'answers' });
      expect(result).toMatchObject({ outcome: 'other-account', backTo: '/account/profile', token: result.ana });
      expect(JSON.parse(result.asked.filter((a) => a.url === `${HANDLER}/token`).at(-1)!.body)).toMatchObject({ account: { userId: 'u-ana', subject: 's-1' } });
    });

    it('refuses the other account without the handler too', async () => {
      const unreachable = await reauthenticated(BIA, { handler: 'unreachable' });
      expect(unreachable).toMatchObject({ outcome: 'other-account', token: unreachable.ana });
      expect(await reauthenticated(BIA)).toMatchObject({ outcome: 'other-account', token: null });
    });

    // DIV-2143: Cognito refuses a blocked account in the redirect or in the exchange, without saying whose it is.
    it.each(['redirect', 'exchange'] as const)('a blocked account does not end the session of who was signed in, refused in the %s', async (where) => {
      const result = await reauthenticated(BIA, { handler: 'answers', blockedIn: where });
      expect(result).toMatchObject({ outcome: 'account-blocked', backTo: '/account/profile', status: 'authenticated', token: result.ana });
      expect(result.asked.map((a) => a.url)).not.toContain(`${HANDLER}/logout`);
    });

    it('[RF-IDF-AUTH-010] C08 cancelled at Google, the session goes on and the error says where to go back to', async () => {
      const result = await reauthenticated(BIA, { handler: 'answers', cancelled: true });
      expect(result).toMatchObject({ outcome: 'idp-error', backTo: '/account/profile', status: 'authenticated', token: result.ana });
      expect(await reauthenticated(BIA, { handler: 'answers', cancelled: true, reauthenticate: false })).toMatchObject({ outcome: 'cancelled', backTo: undefined, status: 'unknown' });
    });

    it('when it is the current account that is blocked, its session ends as blocked', async () => {
      expect(await reauthenticated(BIA, { handler: 'answers', blockedIn: 'exchange', currentBlocked: true })).toMatchObject({ outcome: 'account-blocked', status: 'blocked', token: null });
    });

    it('a plain sign-in may switch the account', async () => {
      expect(await reauthenticated(BIA, { handler: 'answers', reauthenticate: false })).toMatchObject({ outcome: { returnTo: '/account/profile' }, token: BIA });
    });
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

  // RF-IDF-TESTE-002 (ADR-0066): e-mail and password sign-in of E2E test accounts, through the Cognito API.
  describe('password sign-in of test accounts (RF-IDF-TESTE-002)', () => {
    const prefixDomain = { ...base, domain: 'https://mfp-dev-auth.auth.us-east-1.amazoncognito.com' };
    const result = (extra: Record<string, unknown> = {}) =>
      Response.json({ AuthenticationResult: { AccessToken: jwt({ sub: 'u-test' }), IdToken: jwt({ sub: 'u-test', email: 'e2e-x@e2e.my-family-pal.test' }), RefreshToken: 'r-api', ExpiresIn: 900, ...extra } });

    it('signs in with InitiateAuth USER_PASSWORD_AUTH and keeps the same kind of session', async () => {
      const fetchMock = vi.fn<typeof fetch>(async () => result());
      const provider = createCognitoSessionProvider({ ...prefixDomain, transientStorage: memoryStorage(), navigate: vi.fn(), fetch: fetchMock });
      await provider.signInWithPassword?.(' e2e-x@e2e.my-family-pal.test ', 'uma-senha-sorteada');
      const [url, init] = fetchMock.mock.calls[0] ?? [];
      expect(String(url)).toBe('https://cognito-idp.us-east-1.amazonaws.com/');
      expect((init?.headers as Record<string, string>)['x-amz-target']).toBe('AWSCognitoIdentityProviderService.InitiateAuth');
      expect(JSON.parse(String(init?.body))).toEqual({
        AuthFlow: 'USER_PASSWORD_AUTH',
        ClientId: 'web-app',
        AuthParameters: { USERNAME: 'e2e-x@e2e.my-family-pal.test', PASSWORD: 'uma-senha-sorteada' },
      });
      expect(provider.getSnapshot().status).toBe('authenticated');
      expect(provider.getSnapshot().session?.user.subject).toBe('u-test');
    });

    it('refreshes a password session through the API, not through /oauth2/token', async () => {
      let now = 1_000_000;
      const fetchMock = vi.fn<typeof fetch>(async () => result());
      const provider = createCognitoSessionProvider({ ...prefixDomain, transientStorage: memoryStorage(), navigate: vi.fn(), fetch: fetchMock, now: () => now });
      await provider.signInWithPassword?.('e2e-x@e2e.my-family-pal.test', 'uma-senha-sorteada');
      now += 900_000;
      expect(await provider.getAccessToken()).toBeTruthy();
      const [url, init] = fetchMock.mock.calls[1] ?? [];
      expect(String(url)).toBe('https://cognito-idp.us-east-1.amazonaws.com/');
      expect(JSON.parse(String(init?.body))).toMatchObject({ AuthFlow: 'REFRESH_TOKEN_AUTH', AuthParameters: { REFRESH_TOKEN: 'r-api' } });
    });

    it('answers one error for a wrong password, an unknown e-mail or a challenge', async () => {
      const refusals = [
        () => Response.json({ __type: 'NotAuthorizedException', message: 'Incorrect username or password.' }, { status: 400 }),
        () => Response.json({ __type: 'UserNotFoundException', message: 'User does not exist.' }, { status: 400 }),
        () => Response.json({ ChallengeName: 'NEW_PASSWORD_REQUIRED' }),
      ];
      for (const refuse of refusals) {
        const provider = createCognitoSessionProvider({ ...prefixDomain, transientStorage: memoryStorage(), navigate: vi.fn(), fetch: vi.fn<typeof fetch>(async () => refuse()) });
        await expect(provider.signInWithPassword?.('e2e-x@e2e.my-family-pal.test', 'errada')).rejects.toMatchObject({ code: 'invalid-credentials' });
        expect(provider.getSnapshot().status).not.toBe('authenticated');
      }
    });

    it('is not offered when the region of the user pool is unknown, and is with an explicit region', () => {
      expect(createCognitoSessionProvider({ ...base, transientStorage: memoryStorage(), navigate: vi.fn() }).signInWithPassword).toBeUndefined();
      expect(createCognitoSessionProvider({ ...base, region: 'us-east-1', transientStorage: memoryStorage(), navigate: vi.fn() }).signInWithPassword).toBeDefined();
    });
  });
});

// PQ-062, DEC-300: the session survives a full page load (deep link, new tab, F5) through the token handler cookie.
describe('RF-IDF-AUTH-006 sessão do web-app entre cargas da página (token handler)', () => {
  const base = {
    domain: 'https://auth.dev.my-family-pal.com',
    clientId: 'web-app',
    redirectUri: 'https://dev.my-family-pal.com/app/auth/callback',
    logoutUri: 'https://dev.my-family-pal.com/app/',
    scopes: ['openid'],
    tokenHandlerUrl: 'https://dev.my-family-pal.com/api/auth/v1',
  };
  const tokens = (name: string) => Response.json({ accessToken: jwt({ sub: 'u-1' }), idToken: jwt({ sub: 'u-1', name }), expiresIn: 900 });

  it('[RF-IDF-AUTH-006] C01 C03 Reabrir o app com sessão válida e abrir um endereço do web-app: initialize restores the session from the cookie', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => tokens('Ana'));
    const provider = createCognitoSessionProvider({ ...base, transientStorage: memoryStorage(), navigate: () => {}, fetch: fetchMock });
    await provider.initialize();
    expect(provider.getSnapshot().status).toBe('authenticated');
    expect(provider.getSnapshot().session?.user.name).toBe('Ana');
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe('https://dev.my-family-pal.com/api/auth/v1/refresh');
    expect(init?.credentials).toBe('same-origin');
    expect((init?.headers as Record<string, string>)['x-mfp-auth']).toBe('1');
  });

  it('[RF-IDF-AUTH-006] C02 Sessão expirada ou revogada: initialize ends anonymous', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json({ error: 'no-session' }, { status: 401 }));
    const provider = createCognitoSessionProvider({ ...base, transientStorage: memoryStorage(), navigate: () => {}, fetch: fetchMock });
    await provider.initialize();
    expect(provider.getSnapshot().status).toBe('anonymous');
    // A network failure is also no session, never a crash of the bootstrap.
    const offline = createCognitoSessionProvider({ ...base, transientStorage: memoryStorage(), navigate: () => {}, fetch: vi.fn<typeof fetch>(async () => { throw new TypeError('offline'); }) });
    await offline.initialize();
    expect(offline.getSnapshot().status).toBe('anonymous');
  });

  describe('a failure that passes does not end the session (DIV-2784)', () => {
    const unavailable = () => Response.json({ error: 'temporarily-unavailable' }, { status: 503 });
    const noSession = () => Response.json({ error: 'no-session' }, { status: 401 });
    const opened = async (answers: ReadonlyArray<() => Response>, options: object = {}) => {
      const clock = { now: 1_000_000 };
      const fetchMock = vi.fn<typeof fetch>();
      for (const answer of answers) fetchMock.mockImplementationOnce(async () => answer());
      const provider = createCognitoSessionProvider({ ...base, transientStorage: memoryStorage(), navigate: () => {}, fetch: fetchMock, now: () => clock.now, restoreRetryMs: [0, 0], ...options });
      await provider.initialize();
      return { provider, fetchMock, clock };
    };

    it.each([
      ['too many requests at Cognito', unavailable],
      ['an error of the API', () => new Response('', { status: 500 })],
      ['no network', () => { throw new TypeError('offline'); }],
    ])('[RF-IDF-AUTH-006] C01 %s while renewing: the person stays signed in and the next call renews', async (_what, failure) => {
      const { provider, clock } = await opened([() => tokens('Ana'), failure, failure, () => tokens('Ana')]);
      const signedIn = provider.getSnapshot();
      // Close to the end, the token in hand still works; after it there is none, and the session is still there.
      clock.now += 870_000;
      expect(await provider.getAccessToken()).toBe(signedIn.session!.accessToken);
      clock.now += 60_000;
      await expect(provider.getAccessToken()).rejects.toMatchObject({ code: 'not-renewed' });
      expect(provider.getSnapshot()).toBe(signedIn);
      expect(await provider.getAccessToken()).not.toBeNull();
      expect(provider.getSnapshot().session!.expiresAt).toBe(clock.now + 900_000);
    });

    it('[RF-IDF-AUTH-006] C02 refused while renewing: the session ends', async () => {
      const { provider, clock } = await opened([() => tokens('Ana'), noSession]);
      clock.now += 930_000;
      expect(await provider.getAccessToken()).toBeNull();
      expect(provider.getSnapshot().status).toBe('anonymous');
    });

    it('[RF-IDF-AUTH-008] C01 another account took the page over: what the previous person asked ends there, with nothing to try again', async () => {
      const { provider, fetchMock, clock } = await opened([() => tokens('Ana')]);
      let fail = () => {};
      fetchMock.mockImplementationOnce(() => new Promise((_resolve, reject) => (fail = () => reject(new TypeError('offline')))));
      clock.now += 930_000;
      const asked = provider.getAccessToken();
      provider.withholdTokens!();
      fail();
      expect(await asked).toBeNull();
    });

    it('[RF-IDF-AUTH-006] C01 C03 on a page load the service gets two more chances before the sign-in shows', async () => {
      expect((await opened([unavailable, unavailable, () => tokens('Ana')])).provider.getSnapshot().session?.user.name).toBe('Ana');
      const failing = await opened([unavailable, unavailable, unavailable]);
      expect([failing.provider.getSnapshot().status, failing.fetchMock.mock.calls.length]).toEqual(['anonymous', 3]);
      // A refusal is an answer: nothing to ask again.
      expect((await opened([noSession])).fetchMock).toHaveBeenCalledTimes(1);
    });

    it('[RF-IDF-AUTH-008] signed out while the renewal was on its way: its answer does not bring the session back', async () => {
      let renewed = (_answer: Response) => {};
      const { provider, fetchMock, clock } = await opened([() => tokens('Ana')]);
      fetchMock.mockImplementationOnce(() => new Promise((resolve) => (renewed = resolve)));
      fetchMock.mockImplementationOnce(async () => Response.json({}));
      clock.now += 930_000;
      const asked = provider.getAccessToken();
      await provider.signOut();
      renewed(tokens('Ana'));
      expect(await asked).toBeNull();
      expect(provider.getSnapshot().status).toBe('anonymous');
    });

    it.each([
      [429, 'authenticated'],
      [503, 'authenticated'],
      [400, 'anonymous'],
    ])('[RF-IDF-AUTH-006] the session that renews in memory, answered %i: %s', async (status, expected) => {
      const { provider, fetchMock, clock } = await opened([], { tokenHandlerUrl: undefined, domain: 'https://mfp.auth.us-east-1.amazoncognito.com' });
      fetchMock.mockImplementationOnce(async () => Response.json({ AuthenticationResult: { AccessToken: jwt({ sub: 'u-1' }), RefreshToken: 'r-1', ExpiresIn: 900 } }));
      await provider.signInWithPassword!('ana@example.com', 'x');
      fetchMock.mockImplementationOnce(async () => Response.json({ __type: status === 400 ? 'NotAuthorizedException' : 'TooManyRequestsException' }, { status }));
      clock.now += 930_000;
      // Only who is still signed in is told to try again.
      const asked = await provider.getAccessToken().catch((error: AuthError) => error.code);
      expect(asked).toBe(expected === 'authenticated' ? 'not-renewed' : null);
      expect(provider.getSnapshot().status).toBe(expected);
    });
  });

  it('[RF-BKO-ACESSO-002] C01 a passkey registered with the session alive comes back without a code, and the session goes on', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => tokens('Bia'));
    const provider = createCognitoSessionProvider({ ...base, transientStorage: memoryStorage(), navigate: () => {}, fetch: fetchMock });
    await provider.signIn({ returnTo: '/operators', addPasskey: true });
    expect(await provider.handleRedirectCallback(base.redirectUri)).toEqual({ returnTo: '/operators' });
    expect(provider.getSnapshot().session?.user.name).toBe('Bia');
    expect(String(fetchMock.mock.calls[0]![0])).toBe(`${base.tokenHandlerUrl}/refresh`);
    // The dashboard has no handler: the live session at Cognito gives a code at once.
    const navigate = vi.fn<(url: string) => void>();
    const { tokenHandlerUrl: _none, ...inMemory } = base;
    const dashboard = createCognitoSessionProvider({ ...inMemory, transientStorage: memoryStorage(), navigate });
    await dashboard.signIn({ returnTo: '/operators', addPasskey: true });
    void dashboard.handleRedirectCallback(`${base.redirectUri}?result=success`);
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledTimes(2));
    expect(navigate.mock.calls.map(([url]) => new URL(url).pathname)).toEqual(['/passkeys/add', '/oauth2/authorize']);
    // Any other callback without a code is still refused.
    await provider.signIn({ returnTo: '/operators' });
    await expect(provider.handleRedirectCallback(base.redirectUri)).rejects.toMatchObject({ code: 'state-mismatch' });
  });

  it('[RF-IDF-AUTH-006] C01 the callback exchanges the code through the handler; the refresh token never reaches JS', async () => {
    const storage = memoryStorage();
    const navigate = vi.fn<(url: string) => void>();
    let now = 1_000_000;
    const fetchMock = vi.fn<typeof fetch>(async () => tokens('Ana'));
    const provider = createCognitoSessionProvider({ ...base, transientStorage: storage, navigate, fetch: fetchMock, now: () => now });
    await provider.signIn({ returnTo: '/workouts/new?ex=back-squat' });
    const state = new URL(navigate.mock.calls[0]![0]).searchParams.get('state')!;
    const result = await provider.handleRedirectCallback(`${base.redirectUri}?code=xyz&state=${state}`);
    expect(result.returnTo).toBe('/workouts/new?ex=back-squat');
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe('https://dev.my-family-pal.com/api/auth/v1/token');
    expect(JSON.parse(String(init?.body))).toMatchObject({ code: 'xyz', redirectUri: base.redirectUri });
    now += 899_000;
    await provider.getAccessToken();
    expect(String(fetchMock.mock.calls[1]![0])).toBe('https://dev.my-family-pal.com/api/auth/v1/refresh');
  });

  it('[RF-IDF-AUTH-008] sign out clears the cookie before leaving through the managed login logout', async () => {
    let statusDuringLogout: string | undefined;
    let provider: ReturnType<typeof createCognitoSessionProvider>;
    const fetchMock = vi.fn<typeof fetch>(async (url) => {
      if (String(url).endsWith('/logout')) statusDuringLogout = provider.getSnapshot().status;
      return String(url).endsWith('/refresh') ? tokens('Ana') : Response.json({});
    });
    const navigate = vi.fn<(url: string) => void>();
    provider = createCognitoSessionProvider({ ...base, transientStorage: memoryStorage(), navigate, fetch: fetchMock });
    await provider.initialize();
    await provider.signOut();
    // The intro only shows when the page is about to leave: no sign-in on a page that is going to reload.
    expect(statusDuringLogout).toBe('authenticated');
    expect(provider.getSnapshot().status).toBe('anonymous');
    fetchMock.mock.calls.shift();
    expect(String(fetchMock.mock.calls[0]![0])).toBe('https://dev.my-family-pal.com/api/auth/v1/logout');
    expect(navigate.mock.calls[0]![0]).toContain('/logout');
  });
});

describe('RF-IDF-AUTH-009 o login web não depende do token handler (fallback)', () => {
  const base = {
    domain: 'https://auth.dev.my-family-pal.com',
    clientId: 'web-app',
    redirectUri: 'https://dev.my-family-pal.com/app/auth/callback',
    logoutUri: 'https://dev.my-family-pal.com/app/',
    scopes: ['openid'],
    tokenHandlerUrl: 'https://dev.my-family-pal.com/api/auth/v1',
  };
  const cognitoTokens = () => Response.json({ access_token: jwt({ sub: 'u-1' }), id_token: jwt({ sub: 'u-1', name: 'Ana' }), refresh_token: 'r-1', expires_in: 900 });

  const signInThrough = async (handlerAnswer: () => Promise<Response>) => {
    const navigate = vi.fn<(url: string) => void>();
    let now = 1_000_000;
    const fetchMock = vi.fn<typeof fetch>(async (url) => (String(url).includes('/api/auth/v1/') ? handlerAnswer() : cognitoTokens()));
    const provider = createCognitoSessionProvider({ ...base, transientStorage: memoryStorage(), navigate, fetch: fetchMock, now: () => now });
    await provider.signIn();
    const state = new URL(navigate.mock.calls[0]![0]).searchParams.get('state')!;
    const result = provider.handleRedirectCallback(`${base.redirectUri}?code=xyz&state=${state}`);
    return { provider, fetchMock, result, advance: (ms: number) => (now += ms) };
  };

  it('[RF-IDF-AUTH-009] handler missing (404), failing (502) or unreachable: exchanges the code directly and renews in memory', async () => {
    for (const answer of [async () => new Response('', { status: 404 }), async () => new Response('', { status: 502 }), async () => { throw new TypeError('offline'); }]) {
      const { provider, fetchMock, result, advance } = await signInThrough(answer);
      await result;
      expect(provider.getSnapshot().session?.user.name).toBe('Ana');
      expect(String(fetchMock.mock.calls[1]![0])).toBe('https://auth.dev.my-family-pal.com/oauth2/token');
      advance(899_000);
      await provider.getAccessToken();
      const refreshBody = new URLSearchParams(String(fetchMock.mock.calls[2]![1]?.body));
      expect(refreshBody.get('refresh_token')).toBe('r-1');
    }
  });

  it('[RF-IDF-AUTH-007] code refused by Cognito through the handler (400) is not retried', async () => {
    const { fetchMock, result } = await signInThrough(async () => Response.json({ error: 'token-exchange-failed' }, { status: 400 }));
    await expect(result).rejects.toMatchObject({ name: 'AuthError', code: 'token-exchange-failed' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('token handler time limit', () => {
  it('[RF-IDF-AUTH-008] a stuck handler does not hold the sign-out: it leaves after the time limit', async () => {
    const navigate = vi.fn<(url: string) => void>();
    // Never answers on its own; only the abort signal ends it.
    const fetchMock = vi.fn<typeof fetch>((_url, init) => new Promise((_resolve, reject) => init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))));
    const provider = createCognitoSessionProvider({
      domain: 'https://auth.dev.my-family-pal.com',
      clientId: 'web-app',
      redirectUri: 'https://dev.my-family-pal.com/app/auth/callback',
      logoutUri: 'https://dev.my-family-pal.com/app/',
      scopes: ['openid'],
      tokenHandlerUrl: 'https://dev.my-family-pal.com/api/auth/v1',
      tokenHandlerTimeoutMs: 20,
      transientStorage: memoryStorage(),
      navigate,
      fetch: fetchMock,
    });
    await provider.signOut();
    expect(navigate.mock.calls[0]![0]).toContain('/logout');
    expect(provider.getSnapshot().status).toBe('anonymous');
  });
});
