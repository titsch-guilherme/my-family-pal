// DIV-2500: someone else signed in on another tab, which shares the cookie of the token handler.
import { expect, it } from 'vitest';
import { createCognitoSessionProvider } from '../src/index.ts';

const jwt = (claims: object) => `h.${btoa(JSON.stringify(claims))}.s`;

async function open(cookie: string) {
  const state = { cookie, late: 0 };
  const session = createCognitoSessionProvider({
    domain: 'https://auth.example.test',
    clientId: 'c',
    redirectUri: 'https://app.example.test/callback',
    logoutUri: 'https://app.example.test/',
    scopes: ['openid'],
    tokenHandlerUrl: 'https://app.example.test/api/auth/v1',
    transientStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
    now: () => state.late,
    fetch: async () => Response.json({ accessToken: jwt({ sub: `${state.cookie}-${state.late}`, 'mfp:uid': state.cookie }), expiresIn: 3600 }),
  });
  await session.initialize();
  return { state, session };
}

it('the request that renews the session does not go as the account that took it', async () => {
  const { state, session } = await open('ana');
  state.cookie = 'bia';
  state.late = 3_600_000;
  expect(await Promise.all([session.getAccessToken(), session.getAccessToken()])).toEqual([null, null]);
});

it('the same account renews its session', async () => {
  const { state, session } = await open('ana');
  state.late = 3_600_000;
  expect(await session.getAccessToken()).toBe(session.getSnapshot().session?.accessToken);
});

it('withheld tokens stay withheld', async () => {
  const { session } = await open('ana');
  session.withholdTokens?.();
  expect(await session.getAccessToken()).toBeNull();
});
