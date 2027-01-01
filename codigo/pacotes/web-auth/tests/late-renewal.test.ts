// A renewal of the session answered after someone signed in again on the same page (DIV-2808).
import { describe, expect, it, vi } from 'vitest';
import { createCognitoSessionProvider } from '../src/index.ts';

const jwt = (claims: object) => `h.${btoa(JSON.stringify(claims))}.s`;
const HANDLER = 'https://app.example.test/api/auth/v1';
const blocked = () => Response.json({ error: 'account-blocked' }, { status: 403 });
const noSession = () => Response.json({ error: 'no-session' }, { status: 401 });

/** Ana is signed in, with a renewal on its way: `answer` ends it. `handler: false`: the refresh token stays in memory. */
async function renewing(handler = true) {
  const clock = { now: 1_000_000 };
  const calls: string[] = [];
  const tokens = (who: string) => {
    const access = jwt({ sub: who, 'mfp:uid': who, at: clock.now });
    return handler
      ? Response.json({ accessToken: access, idToken: jwt({ sub: who, name: who }), expiresIn: 900 })
      : Response.json({ AuthenticationResult: { AccessToken: access, IdToken: jwt({ sub: who, name: who }), RefreshToken: `refresh of ${who}`, ExpiresIn: 900 } });
  };
  let answer = (_response: Response) => {};
  const session = createCognitoSessionProvider({
    domain: 'https://mfp.auth.us-east-1.amazoncognito.com',
    clientId: 'c',
    redirectUri: 'https://app.example.test/callback',
    logoutUri: 'https://app.example.test/',
    scopes: ['openid'],
    ...(handler ? { tokenHandlerUrl: HANDLER } : {}),
    transientStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
    navigate: () => {},
    now: () => clock.now,
    fetch: async (input, init) => {
      const body = String(init?.body);
      const action = handler ? String(input).replace(`${HANDLER}/`, '') : body.includes('REFRESH_TOKEN_AUTH') ? 'refresh' : 'password';
      calls.push(action);
      if (action === 'logout') return Response.json({});
      if (action === 'password') return tokens(body.includes('bia@') ? 'bia' : 'ana');
      calls.push(body);
      return new Promise((resolve) => (answer = resolve));
    },
  });
  await session.signInWithPassword!('ana@example.test', 'x');
  clock.now += 930_000;
  const asked = session.getAccessToken().catch((error: { code: string }) => error.code);
  await vi.waitFor(() => expect(calls).toContain('refresh'));
  const user = () => session.getSnapshot().session?.user.name ?? session.getSnapshot().status;
  return { session, calls, clock, asked, user, tokens, answer: (response: Response) => answer(response) };
}

const ANSWERS = [
  ['renewed', (r: Awaited<ReturnType<typeof renewing>>) => r.tokens('ana')],
  ['refused', noSession],
  ['blocked', blocked],
] as const;

describe('[RF-IDF-AUTH-008] C01 Ana signs out and Bia signs in on the same page, with a renewal of Ana on its way', () => {
  it.each(ANSWERS)('answered after the sign-out, %s: Bia stays signed in, and what Ana asked does not go as Bia', async (_what, response) => {
    const r = await renewing();
    await r.session.signOut({ stayOnPage: true });
    const signedIn = r.session.signInWithPassword!('bia@example.test', 'x');
    await new Promise((resolve) => setTimeout(resolve, 20));
    r.answer(response(r));
    await signedIn;
    expect(await r.asked).toBeNull();
    expect(r.user()).toBe('bia');
    // The cookie is now of Bia: nothing of Ana's answer may drop it.
    expect(r.calls.slice(r.calls.lastIndexOf('password'))).toEqual(['password']);
    expect(r.calls.filter((call) => call === 'logout')).toHaveLength(1);
  });

  it('the sign-in of Bia waits for the answer, which brings the cookie of Ana', async () => {
    const r = await renewing();
    await r.session.signOut({ stayOnPage: true });
    const signedIn = r.session.signInWithPassword!('bia@example.test', 'x');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(r.calls.filter((call) => call === 'password')).toHaveLength(1);
    r.answer(r.tokens('ana'));
    await signedIn;
    expect(r.calls.filter((call) => call === 'password')).toHaveLength(2);
  });

  it.each([
    ['renewed', (r: Awaited<ReturnType<typeof renewing>>) => r.tokens('ana')],
    ['refused', () => Response.json({ __type: 'NotAuthorizedException' }, { status: 400 })],
    ['blocked', () => Response.json({ __type: 'UserLambdaValidationException', message: 'The account is blocked.' }, { status: 400 })],
  ] as const)('with the refresh token in memory, %s: Bia stays, and renews with her own token', async (_what, response) => {
    const r = await renewing(false);
    await r.session.signOut({ stayOnPage: true });
    await r.session.signInWithPassword!('bia@example.test', 'x');
    r.answer(response(r));
    expect(await r.asked).toBeNull();
    expect(r.user()).toBe('bia');
    r.clock.now += 930_000;
    const again = r.session.getAccessToken();
    await vi.waitFor(() => expect(r.calls.at(-1)).toContain('refresh of bia'));
    r.answer(r.tokens('bia'));
    expect(await again).toBe(r.session.getSnapshot().session!.accessToken);
  });
});

it('[RF-IDF-SENHA-007] the same person signs in again, as after changing the password, with a renewal that is then refused: she stays signed in', async () => {
  const r = await renewing(false);
  await r.session.signInWithPassword!('ana@example.test', 'new', { reauthenticate: true });
  r.answer(Response.json({ __type: 'NotAuthorizedException' }, { status: 400 }));
  // What waited goes on with the session of now.
  expect(await r.asked).toBe(r.session.getSnapshot().session!.accessToken);
  expect(r.user()).toBe('ana');
});
