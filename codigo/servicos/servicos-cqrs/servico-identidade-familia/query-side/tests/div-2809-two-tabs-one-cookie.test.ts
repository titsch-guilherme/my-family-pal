// DIV-2809, open: the tabs of a browser share the cookie of the token handler, and a renewal that is refused clears it without knowing
// whose it is now. These tests say what happens today: whoever fixes it changes what they expect.
import { expect, it } from 'vitest';
import { COOKIE_NAME, createTokenHandler, type HttpResult, type TokenSet } from '../src/adapters/inbound/auth/token-handler.ts';

const refusal = (name: string, message: string) => Object.assign(new Error(message), { name });
const REFUSED = refusal('NotAuthorizedException', 'Refresh Token has been revoked');
const BLOCKED = refusal('UserLambdaValidationException', 'PreTokenGeneration failed with error The account is blocked.');

/** One browser: its cookie, as the answers arrive, and a renewal of Ana that only ends when told. */
function browser() {
  const jar = new Map<string, string>();
  let refuse = (_failure: Error) => {};
  let signIns = 0;
  const handler = createTokenHandler({
    redirectUris: ['https://app.example.test/app/auth/callback'],
    allowSessionImport: false,
    cognito: {
      exchangeCode: async () => Promise.reject(new Error('not used')),
      refresh: (token) =>
        token === 'refresh-of-ana-1' ? new Promise<TokenSet>((_resolve, reject) => (refuse = reject)) : Promise.resolve({ accessToken: 'access-of-now', expiresIn: 3600 }),
      revoke: async () => undefined,
      signInWithPassword: async (email) => ({ accessToken: `access-of-${email}`, refreshToken: `refresh-of-${email.split('@')[0]}-${(signIns += 1)}`, expiresIn: 3600 }),
    },
  });
  const call = async (action: string, body: object = {}): Promise<HttpResult> => {
    const cookies = [...jar].map(([name, value]) => `${name}=${value}`);
    const result = await handler({ rawPath: `/api/auth/v1/${action}`, headers: { 'x-mfp-auth': '1' }, cookies, body: JSON.stringify(body), requestContext: { http: { method: 'POST' } } });
    for (const cookie of result.cookies ?? []) {
      const [name, value] = cookie.split(';')[0]!.split('=') as [string, string];
      if (/Max-Age=0(;|$)/.test(cookie)) jar.delete(name);
      else jar.set(name, value);
    }
    return result;
  };
  const signIn = (who: string) => call('password', { email: `${who}@example.test`, password: 'x' });
  return { call, signIn, cookie: () => jar.get(COOKIE_NAME), refuse: (failure: Error) => refuse(failure) };
}

it.each([
  ['refused', REFUSED, 401],
  ['blocked', BLOCKED, 403],
])('[RF-IDF-AUTH-008] DIV-2809 the renewal of Ana in one tab, %s after Bia signed in on the other, drops the cookie of Bia', async (_what, failure, status) => {
  const { call, signIn, cookie, refuse } = browser();
  await signIn('ana');
  const inTheFirstTab = call('refresh');
  await call('logout');
  await signIn('bia');
  expect(cookie()).toBe('refresh-of-bia-2');
  refuse(failure);
  expect((await inTheFirstTab).statusCode).toBe(status);
  // Should be: the cookie is still of Bia, and her session renews.
  expect(cookie()).toBeUndefined();
  expect((await call('refresh')).statusCode).toBe(401);
});

it('[RF-IDF-SENHA-007] DIV-2809 in one tab, Ana signs in again, as to change the password, and a renewal with her old session refused after it drops the new cookie', async () => {
  const { call, signIn, cookie, refuse } = browser();
  await signIn('ana');
  const renewal = call('refresh');
  await signIn('ana');
  expect(cookie()).toBe('refresh-of-ana-2');
  refuse(REFUSED);
  await renewal;
  // Should be: the cookie is the new one.
  expect(cookie()).toBeUndefined();
});

it('[RF-IDF-AUTH-008] the same renewal answered before Bia signs in leaves her session alone', async () => {
  const { call, signIn, refuse } = browser();
  await signIn('ana');
  const inTheFirstTab = call('refresh');
  await call('logout');
  refuse(REFUSED);
  await inTheFirstTab;
  await signIn('bia');
  expect((await call('refresh')).statusCode).toBe(200);
});
