import { describe, expect, it, vi } from 'vitest';
import { COOKIE_NAME, createTokenHandler, type CognitoTokens, type HttpEvent } from '../src/adapters/inbound/auth/token-handler.ts';

// Web token handler (PQ-062, DEC-300): the session of the web-app survives a full page load because the refresh token
// lives in an HttpOnly cookie, never in the browser's JavaScript.
const ORIGIN = 'https://dev.my-family-pal.com';
const REDIRECT = `${ORIGIN}/app/auth/callback`;

const fakeCognito = (overrides: Partial<CognitoTokens> = {}): CognitoTokens => ({
  exchangeCode: vi.fn(async () => ({ accessToken: 'at-1', idToken: 'id-1', refreshToken: 'rt-1', expiresIn: 3600 })),
  refresh: vi.fn(async (token: string) => {
    if (token !== 'rt-1') throw new Error('refused');
    return { accessToken: 'at-2', idToken: 'id-2', expiresIn: 3600 };
  }),
  revoke: vi.fn(async () => undefined),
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
});
