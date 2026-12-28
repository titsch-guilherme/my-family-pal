// @vitest-environment jsdom
// DIV-2500: the session expires and someone comes back on the same browser. Another account finds nothing of the previous
// one, as after "Sair da conta" (RF-IDF-AUTH-008, RN-IDF-AUTH-007, ADR-0038 item 3); the same account keeps everything.
import { createCognitoSessionProvider } from '@mfp/web-auth';
import { parseRuntimeConfig } from '@mfp/web-config';
import type { ConsentStore } from '@mfp/web-consent';
import { updateMemberPreferences, type ModuleId } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { useHttpClient } from '@mfp/web-networking/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { useQuery } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Navigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App.tsx';
import { createRemoteRegistry } from '../src/remotes/remote-registry.ts';

const DRAFT = 'mfp.recipes.draft.new';
const WORKOUT = 'mfp.workouts.session.s1';
const TOUR_SEEN = 'mfp.onboarding.seen';

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(cleanup);

const jwt = (claims: object) => `h.${btoa(JSON.stringify(claims))}.s`;
const claimsOf = (token: string) => JSON.parse(atob(token.split('.')[1]!)) as { 'mfp:uid': string };
/** `sub` changes with the way of signing in; `mfp:uid` is the account. */
const tokens = (userId: string, sub = userId) => ({
  accessToken: jwt({ sub, 'mfp:uid': userId }),
  idToken: jwt({ sub, email: `${userId}@example.test`, 'cognito:username': sub }),
  expiresIn: 3600,
});

/** What each screen drew, in order: a name shown for one frame counts. */
let drawn: string[] = [];

function Members() {
  const http = useHttpClient('api');
  const { data } = useQuery({
    queryKey: ['members'],
    queryFn: async () => (await http.request<{ names: string }>({ method: 'GET', path: '/api/family/v1/queries/Names' })).data.names,
  });
  drawn.push(data ?? '');
  return <p>Pessoas: {data}</p>;
}

const modules: Partial<Record<ModuleId, FeatureModule>> = {
  account: { id: 'account', title: 'Conta', routes: [{ path: 'account', children: [{ path: 'start', element: <Navigate to="/home" replace /> }] }], navItems: [] },
  home: { id: 'home', title: 'Início', routes: [{ path: 'home', children: [{ index: true, element: <Members /> }] }], navItems: [] },
};

/** The token handler and the API: `cookie` is whose session the browser has. */
function server(cookie: ReturnType<typeof tokens> | null) {
  const state = { cookie, next: tokens('bia'), onCommand: (_token: string | null): unknown => undefined };
  const fetch: typeof globalThis.fetch = async (input, init) => {
    const { pathname } = new URL(String(input instanceof Request ? input.url : input), 'http://localhost');
    if (pathname.endsWith('/v1/refresh')) return state.cookie ? Response.json(state.cookie) : new Response('{}', { status: 401 });
    if (pathname.endsWith('/v1/password') || pathname.endsWith('/v1/token')) return Response.json((state.cookie = state.next));
    if (pathname.endsWith('/GetFeatureFlags')) return Response.json({ flags: { 'auth.password-sign-in.enabled': true } });
    if (pathname.endsWith('/Names')) {
      const token = new Headers(init?.headers).get('authorization');
      return token ? Response.json({ names: `família de ${claimsOf(token)['mfp:uid']}` }) : new Response('{}', { status: 401 });
    }
    if (pathname.includes('/commands/')) state.onCommand(new Headers(init?.headers).get('authorization'));
    return Response.json({ dismissedNotices: [] });
  };
  return { state, fetch };
}

/** One page load of the app. */
async function load({ state, fetch }: ReturnType<typeof server>, path = '/app/home') {
  window.history.replaceState(null, '', path);
  let late = 0;
  const session = createCognitoSessionProvider({
    now: () => Date.now() + late,
    domain: 'https://auth.example.test',
    region: 'us-east-1',
    clientId: 'c',
    redirectUri: 'http://localhost/app/auth/callback',
    logoutUri: 'http://localhost/app/',
    scopes: ['openid'],
    tokenHandlerUrl: 'http://localhost/api/auth/v1',
    navigate: () => undefined,
    fetch,
  });
  await session.initialize();
  const runtime = createWebRuntime(parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' } }), { app: 'web-app', origin: 'http://localhost', session, fetch });
  const registry = createRemoteRegistry({ loader: { load: async (id) => modules[id] }, configured: ['account', 'home'] });
  await registry.preloadAll();
  const consentStore = { read: () => ({ analytics: false }), write: () => undefined } as unknown as ConsentStore;
  const reload = vi.fn();
  render(
    <WebRuntimeProvider runtime={runtime}>
      <App registry={registry} basePath="/app/" locale="pt-BR" consentStore={consentStore} reload={reload} />
    </WebRuntimeProvider>,
  );
  /** The access token reaches its end and the service answers `state.cookie` to the refresh. */
  const tokenEnds = async (ask: () => Promise<unknown> = session.getAccessToken) => {
    late += 3_600_000;
    await act(ask);
  };
  const expire = async () => {
    state.cookie = null;
    await tokenEnds();
    await screen.findByRole('form', { name: 'Entrar com e-mail' });
  };
  return { runtime, session, reload, tokenEnds, expire };
}

function keepOnTheBrowser() {
  sessionStorage.setItem(DRAFT, '{"name":"Bolo"}');
  localStorage.setItem(WORKOUT, '{"revision":3}');
  localStorage.setItem(TOUR_SEEN, '{"v":1}');
}
const kept = () => [sessionStorage.getItem(DRAFT), localStorage.getItem(WORKOUT), localStorage.getItem(TOUR_SEEN)];

function signInWithPassword() {
  drawn = [];
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'pessoa@example.test' } });
  fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'uma-senha' } });
  fireEvent.click(screen.getByRole('button', { name: 'Entrar com e-mail' }));
}

describe('[RF-IDF-AUTH-008] Outra conta depois de a sessão expirar', () => {
  it('[RF-IDF-AUTH-008] C01 com e-mail e senha, na mesma página, a outra conta não vê nada da anterior e a página recomeça', async () => {
    const { runtime, reload, expire } = await load(server(tokens('ana')));
    await screen.findByText('Pessoas: família de ana');
    keepOnTheBrowser();
    await expire();
    signInWithPassword();

    await waitFor(() => expect(reload).toHaveBeenCalled());
    expect(drawn).toEqual([]);
    expect(screen.queryByText(/família de ana/)).toBeNull();
    expect(runtime.queryClient.getQueryData(['members'])).toBeUndefined();
    // What says nothing about the family stays.
    expect(kept()).toEqual([null, null, '{"v":1}']);
    // The page that loads again opens where the sign-in was going.
    expect(window.location.pathname).toBe('/app/home');
  });

  it('[RF-IDF-AUTH-008] C01 com Google, que recarrega a página, a outra conta não acha o que a anterior guardou no navegador', async () => {
    const first = await load(server(tokens('ana')));
    await screen.findByText('Pessoas: família de ana');
    keepOnTheBrowser();
    await first.expire();
    cleanup();

    sessionStorage.setItem('mfp.auth.pending', JSON.stringify({ verifier: 'v', state: 's', returnTo: '/home' }));
    const { reload } = await load(server(null), '/app/auth/callback?code=c&state=s');
    await screen.findByText('Pessoas: família de bia');
    expect(kept()).toEqual([null, null, '{"v":1}']);
    // This page was never of anyone else.
    expect(reload).not.toHaveBeenCalled();
  });

  it('[RF-IDF-AUTH-008] C01 a mesma conta volta e acha tudo, também quando entra de outro jeito', async () => {
    const backend = server(tokens('ana'));
    backend.state.next = tokens('ana', 'ana-by-password');
    const { runtime, reload, expire } = await load(backend);
    await screen.findByText('Pessoas: família de ana');
    keepOnTheBrowser();
    await expire();
    signInWithPassword();

    await screen.findByText('Pessoas: família de ana');
    expect(reload).not.toHaveBeenCalled();
    expect(kept()).toEqual(['{"name":"Bolo"}', '{"revision":3}', '{"v":1}']);
    expect(runtime.queryClient.getQueryData(['members'])).toBe('família de ana');
  });

  it('[RF-IDF-AUTH-008] C01 quem cria conta depois de a sessão de outra pessoa expirar não aceita os termos de novo', async () => {
    const { reload, expire } = await load(server(tokens('ana')));
    await screen.findByText('Pessoas: família de ana');
    await expire();
    const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
    fireEvent.click(screen.getByRole('link', { name: 'Criar conta com e-mail' }));
    await screen.findByRole('heading', { name: 'Criar conta' });
    type('Nome', 'Bia');
    type('E-mail', 'bia@example.test');
    type('Senha', 'Uma-senha-longa-82');
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    await screen.findByRole('heading', { name: 'Confirme seu e-mail' });
    type('Código', '482913');
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));

    await waitFor(() => expect(reload).toHaveBeenCalled());
    // The address and its state stay across the page load.
    expect(window.location.pathname).toBe('/app/account/start');
    expect((window.history.state as { usr: unknown }).usr).toEqual({ termsAccepted: true });
  });

  /** Bia signed in on another tab: the storage both share is hers, with what she already kept there. */
  const HERS = { 'mfp.menu.plan.f.bia.w': '{"bia":1}', 'mfp.workouts.session.bia': '{"revision":7}' };
  const signInOnAnotherTab = (state: ReturnType<typeof server>['state']) => {
    state.cookie = tokens('bia');
    localStorage.removeItem(WORKOUT);
    for (const [key, value] of Object.entries(HERS)) localStorage.setItem(key, value);
    const owner = JSON.stringify({ subject: 'bia', userId: 'bia' });
    localStorage.setItem('mfp.account', owner);
    return owner;
  };

  it('[RF-IDF-AUTH-008] C01 outra conta entrou noutra aba: esta recomeça na hora e não apaga o que a outra já guardou', async () => {
    const backend = server(tokens('ana'));
    const { session, reload } = await load(backend);
    await screen.findByText('Pessoas: família de ana');
    keepOnTheBrowser();
    const owner = signInOnAnotherTab(backend.state);
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: 'mfp.account', newValue: owner })));

    expect(reload).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(/família de ana/)).toBeNull();
    expect(sessionStorage.getItem(DRAFT)).toBeNull();
    expect({ ...localStorage }).toMatchObject(HERS);
    // Nothing of Ana goes out any more.
    expect(await session.getAccessToken()).toBeNull();
  });

  it('[RF-IDF-AUTH-008] C01 outra conta entrou noutra aba e a sessão se renova: o pedido da anterior não sai como a nova', async () => {
    const backend = server(tokens('ana'));
    const { runtime, reload, tokenEnds } = await load(backend);
    await screen.findByText('Pessoas: família de ana');
    keepOnTheBrowser();
    signInOnAnotherTab(backend.state);
    const sent: Array<string | null> = [];
    backend.state.onCommand = (token) => sent.push(token);
    await tokenEnds(() => runtime.http.api.request({ method: 'POST', path: '/api/family/v1/commands/UpdateMyPreferences', body: {} }));

    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(sent).toEqual([null]);
    expect(screen.queryByText(/família de ana/)).toBeNull();
    expect(sessionStorage.getItem(DRAFT)).toBeNull();
    expect({ ...localStorage }).toMatchObject(HERS);
  });

  it('[RF-IDF-AUTH-008] C01 um aviso de saída da pessoa anterior não segura a página', async () => {
    const { reload, expire } = await load(server(tokens('ana')));
    await screen.findByText('Pessoas: família de ana');
    const warn = (event: Event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    let held: boolean | undefined;
    reload.mockImplementation(() => {
      held = !window.dispatchEvent(new Event('beforeunload', { cancelable: true }));
    });
    await expire();
    signInWithPassword();
    await waitFor(() => expect(held).toBe(false));
    window.removeEventListener('beforeunload', warn);
  });

  it('[RF-IDF-AUTH-008] C01 a mesma conta volta: a preferência que não tinha sido enviada continua no navegador (DIV-2501)', async () => {
    const backend = server(tokens('ana'));
    const { expire } = await load(backend);
    await screen.findByText('Pessoas: família de ana');
    backend.state.onCommand = () => {
      throw new TypeError('offline');
    };
    act(() => updateMemberPreferences({ firstStepsDismissed: true }));
    await expire();
    expect(localStorage.getItem('mfp.preferences.pending.ana')).toContain('firstStepsDismissed');
  });
});
