import { describe, expect, it, vi } from 'vitest';
import { COOKIE_NAME, createTokenHandler, type CognitoTokens, type HttpEvent } from '../src/adapters/inbound/auth/token-handler.ts';
import { NotInvitedError, PasswordSignInDisabledError, TestAccountsDisabledError } from '../src/adapters/inbound/cognito/triggers.ts';

// Web token handler (PQ-062, DEC-300): the session of the web-app survives a full page load because the refresh token
// lives in an HttpOnly cookie, never in the browser's JavaScript.
const ORIGIN = 'https://dev.my-family-pal.com';
const REDIRECT = `${ORIGIN}/app/auth/callback`;

const fakeCognito = (overrides: Partial<CognitoTokens> = {}): CognitoTokens => ({
  exchangeCode: vi.fn(async () => ({ accessToken: 'at-1', idToken: 'id-1', refreshToken: 'rt-1', expiresIn: 3600 })),
  refresh: vi.fn(async (token: string) => {
    if (token !== 'rt-1') throw Object.assign(new Error('Refresh Token has been revoked'), { name: 'NotAuthorizedException' });
    return { accessToken: 'at-2', idToken: 'id-2', expiresIn: 3600 };
  }),
  revoke: vi.fn(async () => undefined),
  signInWithPassword: vi.fn(async (email: string, password: string) => {
    const fail = (name: string, message = '') => Object.assign(new Error(message), { name });
    if (email === 'pendente@example.com') throw fail('UserNotConfirmedException');
    if (email === 'bloqueada@example.com') throw fail('NotAuthorizedException', 'Password attempts exceeded');
    if (email === 'desligado@example.com') throw fail('UserLambdaValidationException', 'PreAuthentication failed with error E-mail and password sign-in is disabled in this environment.');
    if (email !== 'ana@example.com') throw fail('UserNotFoundException');
    if (password !== 'cavalo bateria grampo') throw fail('NotAuthorizedException', 'Incorrect username or password.');
    return { accessToken: 'at-p', idToken: 'id-p', refreshToken: 'rt-p', expiresIn: 3600 };
  }),
  ...overrides,
});

const event = (path: string, init: { body?: object; cookies?: string[]; headers?: Record<string, string>; method?: string } = {}): HttpEvent => ({
  rawPath: `/api/auth/v1/${path}`,
  headers: { 'x-mfp-auth': '1', origin: ORIGIN, ...init.headers },
  ...(init.cookies ? { cookies: init.cookies } : {}),
  ...(init.body ? { body: JSON.stringify(init.body) } : {}),
  requestContext: { http: { method: init.method ?? 'POST' } },
});

const make = (cognito = fakeCognito(), allowSessionImport = false) =>
  createTokenHandler({ cognito, redirectUris: [REDIRECT], allowSessionImport });

describe('RF-IDF-AUTH-006 Sessão mantida entre aberturas (web, token handler)', () => {
  it('[RF-IDF-AUTH-006] C01 exchanges the code and keeps the refresh token only in an HttpOnly cookie', async () => {
    const cognito = fakeCognito();
    const result = await make(cognito)(event('token', { body: { code: 'c', codeVerifier: 'v', redirectUri: REDIRECT } }));
    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toEqual({ accessToken: 'at-1', idToken: 'id-1', expiresIn: 3600 });
    expect(result.body).not.toContain('rt-1');
    expect(result.cookies).toEqual([`${COOKIE_NAME}=rt-1; Path=/api/auth; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict`]);
    expect(cognito.exchangeCode).toHaveBeenCalledWith({ code: 'c', codeVerifier: 'v', redirectUri: REDIRECT });
  });

  it('[RF-IDF-AUTH-010] C02 reauthenticating with another account is refused and leaves the session as it was (DIV-2141)', async () => {
    const token = (claims: object) => `h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s`;
    const reauthenticate = async (claims: object, account: object) => {
      const cognito = fakeCognito({ exchangeCode: async () => ({ accessToken: token(claims), refreshToken: 'rt-new', expiresIn: 3600 }) });
      const result = await make(cognito)(event('token', { cookies: [`${COOKIE_NAME}=rt-1`], body: { code: 'c', codeVerifier: 'v', redirectUri: REDIRECT, account } }));
      return { result, revoked: vi.mocked(cognito.revoke).mock.calls.flat() };
    };
    const ana = { userId: 'u-ana', subject: 's-1' };
    const other = await reauthenticate({ sub: 's-2', 'mfp:uid': 'u-bia' }, ana);
    expect(other.result.statusCode).toBe(403);
    expect(JSON.parse(other.result.body)).toEqual({ error: 'other-account' });
    expect(other.result.cookies).toBeUndefined();
    expect(other.revoked).toEqual(['rt-new']);
    // The same person may enter in another way (Google or password), or have a token from before `mfp:uid`.
    for (const [claims, account] of [
      [{ sub: 's-9', 'mfp:uid': 'u-ana' }, ana],
      [{ sub: 's-1', 'mfp:uid': 'u-ana' }, { subject: 's-1' }],
    ] as const) {
      const same = await reauthenticate(claims, account);
      expect(same.result.statusCode).toBe(200);
      expect(same.result.cookies?.[0]).toContain(`${COOKIE_NAME}=rt-new;`);
      expect(same.revoked).toEqual([]);
    }
    // Nothing known about the current account: nothing is the same.
    expect((await reauthenticate({}, {})).result.statusCode).toBe(403);
  });

  it('[RF-IDF-AUTH-010] C02 a blocked account in the reauthentication does not end the session that was there (DIV-2143)', async () => {
    const cognito = fakeCognito({ exchangeCode: async () => Promise.reject(new Error('PreTokenGeneration failed with error The account is blocked.')) });
    const body = { code: 'c', codeVerifier: 'v', redirectUri: REDIRECT };
    const token = (extra: object) => make(cognito)(event('token', { cookies: [`${COOKIE_NAME}=rt-1`], body: { ...body, ...extra } }));
    const reauthentication = await token({ account: { userId: 'u-ana' } });
    expect([reauthentication.statusCode, JSON.parse(reauthentication.body), reauthentication.cookies]).toEqual([403, { error: 'account-blocked' }, undefined]);
    // A plain sign-in refused still clears it.
    expect((await token({})).cookies?.[0]).toContain('Max-Age=0');
  });

  it('[RF-IDF-AUTH-006] C01 C03 Reabrir o app com sessão válida e abrir um endereço do web-app: the cookie gives new tokens on a full page load', async () => {
    const result = await make()(event('refresh', { cookies: [`${COOKIE_NAME}=rt-1`] }));
    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toEqual({ accessToken: 'at-2', idToken: 'id-2', expiresIn: 3600 });
    // Cookie header as sent by a proxy that does not split cookies into `event.cookies`.
    const viaHeader = await make()(event('refresh', { headers: { cookie: `other=1; ${COOKIE_NAME}=rt-1` } }));
    expect(viaHeader.statusCode).toBe(200);
  });

  it('[RF-IDF-AUTH-006] C02 Sessão expirada ou revogada: refresh refused clears the cookie', async () => {
    const result = await make()(event('refresh', { cookies: [`${COOKIE_NAME}=revoked`] }));
    expect(result.statusCode).toBe(401);
    expect(result.cookies?.[0]).toContain('Max-Age=0');
    expect((await make()(event('refresh'))).statusCode).toBe(401);
  });

  const refusedWith = (name: string, message = '') => fakeCognito({ refresh: async () => Promise.reject(Object.assign(new Error(message), { name })) });
  const byTrigger = (error: Error) => refusedWith('UserLambdaValidationException', `PreTokenGeneration failed with error ${error.message}`);
  const refreshAndImport = async (cognito: CognitoTokens) => {
    const handler = make(cognito, true);
    return [
      await handler(event('refresh', { cookies: [`${COOKIE_NAME}=rt-1`] })),
      await handler(event('session', { body: { refreshToken: 'rt-1' } })),
    ].map(({ statusCode, body, cookies }) => [statusCode, JSON.parse(body).error, cookies]);
  };

  it.each([
    ['too many requests', refusedWith('TooManyRequestsException', 'Rate exceeded')],
    ['an internal error', refusedWith('InternalErrorException')],
    ['an answer without a body', refusedWith('CognitoError', 'Cognito InitiateAuth answered 502')],
    ['no network', refusedWith('TypeError', 'fetch failed')],
    ['the token trigger did not answer', refusedWith('UnexpectedLambdaException')],
    ['the token trigger failed', byTrigger(new Error('Rate of requests exceeds the allowed throughput.'))],
  ])('[RF-IDF-AUTH-006] C01 a failure that passes (%s) keeps the cookie, which still works later (DIV-2784)', async (_what, cognito) => {
    expect(await refreshAndImport(cognito)).toEqual([
      [503, 'temporarily-unavailable', undefined],
      [503, 'temporarily-unavailable', undefined],
    ]);
  });

  it.each([
    ['revoked or expired', refusedWith('NotAuthorizedException', 'Refresh Token has been revoked')],
    ['account deleted', refusedWith('UserNotFoundException')],
    ['password to be reset', refusedWith('PasswordResetRequiredException')],
    ['e-mail not confirmed', refusedWith('UserNotConfirmedException')],
    ['a challenge instead of tokens', refusedWith('no-tokens')],
    ['test accounts off', byTrigger(new TestAccountsDisabledError())],
    ['password sign-in off', byTrigger(new PasswordSignInDisabledError())],
    ['not invited any more', byTrigger(new NotInvitedError())],
  ])('[RF-IDF-AUTH-006] C02 a real refusal (%s) ends the session (DIV-2784)', async (_what, cognito) => {
    const [refreshed, imported] = await refreshAndImport(cognito);
    expect(refreshed).toEqual([401, 'no-session', [expect.stringContaining('Max-Age=0')]]);
    expect(imported).toEqual([401, 'no-session', undefined]);
  });

  it('[RF-IDF-AUTH-008] logout revokes the refresh token and clears the cookie', async () => {
    const cognito = fakeCognito();
    const result = await make(cognito)(event('logout', { cookies: [`${COOKIE_NAME}=rt-1`] }));
    expect(result.statusCode).toBe(200);
    expect(cognito.revoke).toHaveBeenCalledWith('rt-1');
    expect(result.cookies?.[0]).toContain('Max-Age=0');
  });

  it('refuses requests without the CSRF header, from another origin, or with a callback URL of another app', async () => {
    const handler = make();
    expect((await handler(event('refresh', { cookies: [`${COOKIE_NAME}=rt-1`], headers: { 'x-mfp-auth': '' } }))).statusCode).toBe(403);
    expect((await handler(event('refresh', { cookies: [`${COOKIE_NAME}=rt-1`], headers: { origin: 'https://evil.example' } }))).statusCode).toBe(403);
    expect((await handler(event('token', { body: { code: 'c', codeVerifier: 'v', redirectUri: 'https://evil.example/cb' } }))).statusCode).toBe(400);
    expect((await handler(event('refresh', { method: 'GET' }))).statusCode).toBe(405);
  });

  it('imports the refresh token of a password sign-in only where test accounts exist (ADR-0066)', async () => {
    expect((await make()(event('session', { body: { refreshToken: 'rt-1' } }))).statusCode).toBe(404);
    const result = await make(fakeCognito(), true)(event('session', { body: { refreshToken: 'rt-1' } }));
    expect(result.statusCode).toBe(200);
    expect(result.cookies?.[0]).toContain(`${COOKIE_NAME}=rt-1;`);
    expect((await make(fakeCognito(), true)(event('session', { body: { refreshToken: 'forged' } }))).statusCode).toBe(401);
  });

  it('[RF-IDF-SENHA-003] (cr01 IDF-012) the password sign-in keeps the refresh token in the cookie in every environment', async () => {
    const cognito = fakeCognito();
    // allowSessionImport = false: as in prod.
    const result = await make(cognito)(event('password', { body: { email: ' Ana@Example.com ', password: 'cavalo bateria grampo' } }));
    expect(result.statusCode).toBe(200);
    expect(cognito.signInWithPassword).toHaveBeenCalledWith('ana@example.com', 'cavalo bateria grampo');
    expect(JSON.parse(result.body)).toEqual({ accessToken: 'at-p', idToken: 'id-p', expiresIn: 3600 });
    expect(result.body).not.toContain('rt-p');
    expect(result.cookies?.[0]).toContain(`${COOKIE_NAME}=rt-p;`);
    expect(result.cookies?.[0]).toContain('HttpOnly');
    // The cookie then restores the session like a Google one.
    expect(result.headers['cache-control']).toBe('no-store');
  });

  it('[RF-IDF-SENHA-003] wrong password and unknown e-mail answer the same; the other refusals have stable codes', async () => {
    const answer = async (email: string, password = 'cavalo bateria grampo') => {
      const result = await make()(event('password', { body: { email, password } }));
      return [result.statusCode, JSON.parse(result.body).error, result.cookies];
    };
    expect(await answer('ana@example.com', 'errada errada')).toEqual([401, 'incorrect-credentials', undefined]);
    expect(await answer('ninguem@example.com')).toEqual([401, 'incorrect-credentials', undefined]);
    expect(await answer('pendente@example.com')).toEqual([403, 'not-confirmed', undefined]);
    expect(await answer('bloqueada@example.com')).toEqual([429, 'too-many-attempts', undefined]);
    expect(await answer('desligado@example.com')).toEqual([403, 'password-sign-in-disabled', undefined]);
    expect((await make()(event('password', { body: { email: 'ana@example.com' } }))).statusCode).toBe(400);
    // Same CSRF rules as the other routes.
    expect((await make()(event('password', { body: { email: 'ana@example.com', password: 'x' }, headers: { 'x-mfp-auth': '' } }))).statusCode).toBe(403);
  });

  it('[RF-IDF-AUTH-010] C06 Senha atual errada na exclusão: the refusal gives no new session, so the old sign-in still cannot delete the account', async () => {
    const answer = async (email: string, password: string) => {
      const result = await make()(event('password', { body: { email, password } }));
      return [result.statusCode, JSON.parse(result.body).error, result.cookies];
    };
    expect(await answer('ana@example.com', 'errada errada')).toEqual([401, 'incorrect-credentials', undefined]);
    expect(await answer('bloqueada@example.com', 'cavalo bateria grampo')).toEqual([429, 'too-many-attempts', undefined]);
  });
});
