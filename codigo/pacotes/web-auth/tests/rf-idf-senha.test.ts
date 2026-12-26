// E-mail and password in the Cognito adapter (ADR-0071): sign-in through the token handler (DEC-355) and the code that
// confirms the e-mail.
import { describe, expect, it, vi } from 'vitest';
import { base64UrlEncode, createCognitoSessionProvider } from '../src/index.ts';

const HANDLER = 'https://dev.my-family-pal.com/api/auth/v1';
const API = 'https://cognito-idp.us-east-1.amazonaws.com/';

function provider(answer: (url: string, init?: RequestInit) => Response | Promise<Response>, options: { handler?: boolean; timeout?: number; domain?: string } = {}) {
  const fetchMock = vi.fn<typeof fetch>(async (input, init) => answer(String(input), init));
  const session = createCognitoSessionProvider({
    domain: options.domain ?? 'https://mfp-dev-auth.auth.us-east-1.amazoncognito.com',
    clientId: 'web-app',
    redirectUri: 'https://dev.my-family-pal.com/app/auth/callback',
    logoutUri: 'https://dev.my-family-pal.com/app/',
    scopes: ['openid'],
    transientStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
    navigate: vi.fn(),
    fetch: fetchMock,
    ...(options.timeout ? { passwordTimeoutMs: options.timeout } : {}),
    ...(options.handler === false ? {} : { tokenHandlerUrl: HANDLER }),
  });
  return { session, fetchMock };
}

const refusal = (status: number, error: string) => () => Response.json({ error }, { status });
const exception = (type: string, message = '') => () => Response.json({ __type: type, message }, { status: 400 });

describe('[RF-IDF-SENHA-003] entrar com e-mail e senha pelo token handler', () => {
  it('[RF-IDF-SENHA-003] C01 Entrar: the handler signs in and keeps the refresh token in its cookie', async () => {
    const { session, fetchMock } = provider(() => Response.json({ accessToken: 'at', expiresIn: 900 }));
    await session.signInWithPassword?.(' Ana@Exemplo.com ', 'uma frase boa');
    expect(session.getSnapshot().status).toBe('authenticated');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe(`${HANDLER}/password`);
    expect(init?.headers).toMatchObject({ 'x-mfp-auth': '1' });
    expect(JSON.parse(String(init?.body))).toEqual({ email: 'ana@exemplo.com', password: 'uma frase boa' });
  });

  it('[RF-IDF-SENHA-003] C02 Sessão igual à do login com Google: it renews through the cookie of the handler', async () => {
    const { session, fetchMock } = provider(() => Response.json({ accessToken: 'at', expiresIn: 1 }));
    await session.signInWithPassword?.('ana@exemplo.com', 'uma frase boa');
    expect(await session.getAccessToken()).toBe('at');
    expect(String(fetchMock.mock.calls[1]![0])).toBe(`${HANDLER}/refresh`);
  });

  it.each([
    [401, 'incorrect-credentials', 'invalid-credentials'],
    [403, 'not-confirmed', 'not-confirmed'],
    [429, 'too-many-attempts', 'too-many-attempts'],
    [403, 'password-sign-in-disabled', 'password-sign-in-disabled'],
    [403, 'forbidden', 'not-invited'],
    [502, 'sign-in-failed', 'sign-in-failed'],
    [404, 'not-found', 'sign-in-failed'],
  ])('[RF-IDF-SENHA-003] C03 a refusal %i %s reaches the screen as %s, with no session', async (status, error, code) => {
    const { session, fetchMock } = provider(refusal(status, error));
    await expect(session.signInWithPassword?.('ana@exemplo.com', 'x')).rejects.toMatchObject({ name: 'AuthError', code });
    expect(session.getSnapshot().status).not.toBe('authenticated');
    // DEC-355: never straight to Cognito, where the browser would get the refresh token.
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('[RF-IDF-SENHA-003] C08 Falha de rede: unreachable or stuck, it fails without trying another way', async () => {
    const offline = provider(() => Promise.reject(new TypeError('offline')));
    await expect(offline.session.signInWithPassword?.('ana@exemplo.com', 'x')).rejects.toMatchObject({ code: 'sign-in-failed' });
    const stuck = provider((_url, init) => new Promise((_resolve, reject) => init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))), { timeout: 20 });
    await expect(stuck.session.signInWithPassword?.('ana@exemplo.com', 'x')).rejects.toMatchObject({ code: 'sign-in-failed' });
    expect(stuck.fetchMock).toHaveBeenCalledTimes(1);
  });

  it('[RF-IDF-AUTH-012] C02 a blocked account shows the blocked state', async () => {
    const { session } = provider((url) => (url.endsWith('/password') ? refusal(403, 'account-blocked')() : Response.json({})));
    await expect(session.signInWithPassword?.('ana@exemplo.com', 'certa')).rejects.toMatchObject({ code: 'account-blocked' });
    expect(session.getSnapshot().status).toBe('blocked');
  });

  it.each([
    ['UserNotConfirmedException', '', 'not-confirmed'],
    ['NotAuthorizedException', 'Password attempts exceeded', 'too-many-attempts'],
    ['com.amazonaws#UserNotFoundException', '', 'invalid-credentials'],
    ['InternalErrorException', '', 'sign-in-failed'],
  ])('without the handler (local environment), %s (%s) is %s', async (type, message, code) => {
    const { session } = provider(exception(type, message), { handler: false });
    await expect(session.signInWithPassword?.('ana@exemplo.com', 'x')).rejects.toMatchObject({ code });
  });
});

describe('[RF-IDF-SENHA-002] confirmar o e-mail com código', () => {
  it('[RF-IDF-SENHA-002] C01 Confirmar com o código: goes to Cognito and creates no session', async () => {
    const { session, fetchMock } = provider(() => Response.json({}));
    await session.confirmSignUp?.(' Ana@Exemplo.com', '482913 ');
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe(API);
    expect(init?.headers).toMatchObject({ 'x-amz-target': 'AWSCognitoIdentityProviderService.ConfirmSignUp' });
    expect(JSON.parse(String(init?.body))).toEqual({ ClientId: 'web-app', Username: 'ana@exemplo.com', ConfirmationCode: '482913' });
    expect(session.getSnapshot().status).not.toBe('authenticated');
  });

  it.each([
    ['CodeMismatchException', 'code-mismatch'],
    // An e-mail that already had an account answers like a wrong code (RN-IDF-SENHA-003).
    ['NotAuthorizedException', 'code-mismatch'],
    ['UserNotFoundException', 'code-mismatch'],
    ['ExpiredCodeException', 'code-expired'],
    ['TooManyFailedAttemptsException', 'too-many-attempts'],
    ['LimitExceededException', 'too-many-attempts'],
    ['InternalErrorException', 'sign-in-failed'],
  ])('[RF-IDF-SENHA-002] C02 C03 %s is %s', async (type, code) => {
    const { session } = provider(exception(type));
    await expect(session.confirmSignUp?.('ana@exemplo.com', '000000')).rejects.toMatchObject({ code });
  });

  it('is not offered without the region of the user pool', () => {
    expect(provider(() => Response.json({}), { domain: 'https://auth.example.test' }).session.confirmSignUp).toBeUndefined();
  });
});

describe('[RF-IDF-SENHA-007] se a conta tem senha', () => {
  const idToken = (claims: object) => `h.${base64UrlEncode(new TextEncoder().encode(JSON.stringify(claims)))}.s`;
  it.each([
    ['C01 conta de senha, também com o Google ligado a ela (RF-IDF-SENHA-008)', '9c1d7a52-0000-4000-8000-000000000001', true],
    ['C02 conta só com Google', 'Google_1234567890', undefined],
  ])('[RF-IDF-SENHA-007] %s', async (_case, username, hasPassword) => {
    const { session } = provider(() => Response.json({ accessToken: 'at', expiresIn: 900, idToken: idToken({ sub: 's-1', email: 'ana@exemplo.com', 'cognito:username': username }) }));
    await session.signInWithPassword?.('ana@exemplo.com', 'uma frase boa');
    expect(session.getSnapshot().session?.user.hasPassword).toBe(hasPassword);
  });

  const google = [{ userId: '123', providerName: 'Google', providerType: 'Google' }];
  it.each([
    ['uma lista', 'conta', google, true],
    ['um texto JSON', 'conta', JSON.stringify(google), true],
    ['outro provedor', 'conta', [{ providerName: 'Other' }], undefined],
    ['nada', 'conta', undefined, undefined],
    ['um texto ilegível', 'conta', '[', undefined],
    ['uma lista, em conta só com Google', 'Google_123', google, undefined],
  ])('[RF-IDF-AUTH-010] C07 diz se a conta com senha também entra com Google: identities é %s', async (_case, username, identities, hasGoogle) => {
    const { session } = provider(() => Response.json({ accessToken: 'at', expiresIn: 900, idToken: idToken({ sub: 's-1', 'cognito:username': username, identities }) }));
    await session.signInWithPassword?.('ana@exemplo.com', 'uma frase boa');
    expect(session.getSnapshot().session?.user.hasGoogle).toBe(hasGoogle);
  });

  it.each([
    [true, 'authenticated'],
    [undefined, 'blocked'],
  ])('[RF-IDF-AUTH-010] C06 conta bloqueada, com reauthenticate %s: a sessão fica %s', async (reauthenticate, status) => {
    let blocked = false;
    const { session } = provider(() => (blocked ? Response.json({ error: 'account-blocked' }, { status: 403 }) : Response.json({ accessToken: 'at', expiresIn: 900 })));
    await session.signInWithPassword?.('ana@exemplo.com', 'uma frase boa');
    blocked = true;
    await expect(session.signInWithPassword?.('ana@exemplo.com', 'uma frase boa', reauthenticate ? { reauthenticate } : undefined)).rejects.toMatchObject({ code: 'account-blocked' });
    expect(session.getSnapshot().status).toBe(status);
  });
});
