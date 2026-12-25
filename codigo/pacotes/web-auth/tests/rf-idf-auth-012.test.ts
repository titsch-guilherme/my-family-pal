// RF-IDF-AUTH-012: every way the Cognito adapter learns that the account is blocked (RN-IDF-AUTH-013).
import { describe, expect, it, vi } from 'vitest';
import { createCognitoSessionProvider, type TransientStorage } from '../src/index.ts';

const REFUSAL = 'PreTokenGeneration failed with error The account is blocked..';
const DOMAIN = 'https://mfp-dev-auth.auth.us-east-1.amazoncognito.com';
const HANDLER = 'https://dev.my-family-pal.com/api/auth/v1';
const CALLBACK = 'https://dev.my-family-pal.com/app/auth/callback';
const TOKENS = { accessToken: 'at', expiresIn: 900 };

function memoryStorage(): TransientStorage {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

function provider(answer: (url: string) => Response | Promise<Response>, options: { handler?: boolean; now?: () => number } = {}) {
  const navigate = vi.fn<(url: string) => void>();
  const calls: string[] = [];
  const session = createCognitoSessionProvider({
    domain: DOMAIN,
    clientId: 'web-app',
    redirectUri: CALLBACK,
    logoutUri: 'https://dev.my-family-pal.com/app/',
    scopes: ['openid'],
    transientStorage: memoryStorage(),
    navigate,
    fetch: async (input) => {
      calls.push(String(input));
      return answer(String(input));
    },
    ...(options.now ? { now: options.now } : {}),
    ...(options.handler ? { tokenHandlerUrl: HANDLER } : {}),
  });
  const callback = async (query: string) => {
    await session.signIn();
    const state = new URL(navigate.mock.calls.at(-1)![0]).searchParams.get('state');
    return session.handleRedirectCallback(`${CALLBACK}?${query}&state=${state}`);
  };
  return { session, callback, calls };
}

const blockedByHandler = () => Response.json({ error: 'account-blocked' }, { status: 403 });
const BLOCKED = { status: 'blocked', session: null };

describe('[RF-IDF-AUTH-012] C02 Entrar com a conta bloqueada', () => {
  it('[RF-IDF-AUTH-012] C02 Google: a recusa vem no endereço de retorno', async () => {
    const { session, callback } = provider(() => Response.json({}));
    await expect(callback(`error=invalid_request&error_description=${encodeURIComponent(REFUSAL)}`)).rejects.toMatchObject({ code: 'account-blocked' });
    expect(session.getSnapshot()).toEqual(BLOCKED);
  });

  it('[RF-IDF-AUTH-012] C07 um endereço montado por outra pessoa não encerra a sessão nem mostra o bloqueio', async () => {
    const error = `error=invalid_request&error_description=${encodeURIComponent(REFUSAL)}`;
    const { session, calls } = provider(() => Response.json({}), { handler: true });
    await expect(session.handleRedirectCallback(`${CALLBACK}?${error}`)).rejects.toMatchObject({ code: 'idp-error' });
    await session.signIn();
    await expect(session.handleRedirectCallback(`${CALLBACK}?${error}&state=outro`)).rejects.toMatchObject({ code: 'idp-error' });
    expect(session.getSnapshot().status).not.toBe('blocked');
    expect(calls).toEqual([]);
  });

  it('[RF-IDF-AUTH-012] C02 Google: a recusa vem na troca do código, com e sem o token handler', async () => {
    const direct = provider(() => Response.json({ error: 'invalid_grant', error_description: REFUSAL }, { status: 400 }));
    await expect(direct.callback('code=c')).rejects.toMatchObject({ code: 'account-blocked' });
    expect(direct.session.getSnapshot()).toEqual(BLOCKED);

    const handled = provider((url) => (url.endsWith('/token') ? blockedByHandler() : Response.json({})), { handler: true });
    await expect(handled.callback('code=c')).rejects.toMatchObject({ code: 'account-blocked' });
    expect(handled.session.getSnapshot()).toEqual(BLOCKED);
    // The code is single use: no second exchange straight to Cognito.
    expect(handled.calls.some((url) => url.startsWith(DOMAIN))).toBe(false);
  });

  it('[RF-IDF-AUTH-012] C02 e-mail e senha: só a senha certa diz que a conta está bloqueada', async () => {
    const right = provider(() => Response.json({ __type: 'UserLambdaValidationException', message: REFUSAL }, { status: 400 }));
    await expect(right.session.signInWithPassword?.('a@b.c', 'certa')).rejects.toMatchObject({ code: 'account-blocked' });
    expect(right.session.getSnapshot()).toEqual(BLOCKED);

    const wrong = provider(() => Response.json({ __type: 'NotAuthorizedException', message: 'Incorrect username or password.' }, { status: 400 }));
    await expect(wrong.session.signInWithPassword?.('a@b.c', 'errada')).rejects.toMatchObject({ code: 'invalid-credentials' });
    expect(wrong.session.getSnapshot().status).not.toBe('blocked');
  });
});

describe('[RF-IDF-AUTH-012] C01 Bloqueio durante o uso', () => {
  it('[RF-IDF-AUTH-012] C01 a renovação recusada ao abrir uma página mostra o bloqueio e larga o cookie', async () => {
    const { session, calls } = provider((url) => (url.endsWith('/refresh') ? blockedByHandler() : Response.json({})), { handler: true });
    await session.initialize();
    expect(session.getSnapshot()).toEqual(BLOCKED);
    expect(calls).toContain(`${HANDLER}/logout`);
  });

  it('[RF-IDF-AUTH-012] C01 uma renovação a caminho não traz a sessão de volta', async () => {
    let now = 0;
    let release: (response: Response) => void = () => undefined;
    let refreshes = 0;
    const { session } = provider(
      (url) => {
        if (!url.endsWith('/refresh')) return Response.json({});
        refreshes += 1;
        return refreshes === 1 ? Response.json(TOKENS) : new Promise<Response>((resolve) => (release = resolve));
      },
      { handler: true, now: () => now },
    );
    // The first refresh restores the session, as a page load does.
    await session.initialize();
    expect(session.getSnapshot().status).toBe('authenticated');
    now = 900_000;
    const token = session.getAccessToken();
    session.block();
    release(Response.json(TOKENS));
    expect(await token).toBeNull();
    expect(session.getSnapshot()).toEqual(BLOCKED);
  });

  it('[RF-IDF-AUTH-012] C01 sem sessão, a recusa de um serviço não muda nada', async () => {
    const { session } = provider(() => new Response(null, { status: 401 }), { handler: true });
    await session.initialize();
    session.block();
    expect(session.getSnapshot().status).toBe('anonymous');
  });

  it('[RF-IDF-AUTH-012] C06 Depois do desbloqueio, entrar de novo cria a sessão', async () => {
    let blocked = true;
    const { session, callback } = provider((url) => (url.endsWith('/token') ? (blocked ? blockedByHandler() : Response.json(TOKENS)) : Response.json({})), { handler: true });
    await expect(callback('code=c1')).rejects.toMatchObject({ code: 'account-blocked' });
    blocked = false;
    await callback('code=c2');
    expect(session.getSnapshot().status).toBe('authenticated');
  });
});
