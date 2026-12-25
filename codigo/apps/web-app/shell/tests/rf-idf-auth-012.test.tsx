// @vitest-environment jsdom
// RF-IDF-AUTH-012: "Sua conta está bloqueada" in the place of the whole web-app (RN-IDF-AUTH-013 to -015).
import type { SessionProvider } from '@mfp/web-auth';
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { parseRuntimeConfig } from '@mfp/web-config';
import type { ConsentStore } from '@mfp/web-consent';
import { query } from '@mfp/web-networking';
import type { ModuleId } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { useWebRuntime, WebRuntimeProvider } from '@mfp/web-runtime/react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App.tsx';
import { createRemoteRegistry } from '../src/remotes/remote-registry.ts';

const SUPPORT = 'support@my-family-pal.com';
const TITLE = 'Sua conta está bloqueada';

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** A screen of the app: reads the members when it opens and removes one when asked. */
function Members() {
  const { http } = useWebRuntime();
  const members = useQuery({ queryKey: ['members'], queryFn: () => query<{ names: string[] }>(http.api, { service: 'family', name: 'ListFamilyMembers' }) });
  const removal = useQuery({ queryKey: ['removal'], enabled: false, queryFn: () => query(http.api, { service: 'family', name: 'RemoveMember' }) });
  return (
    <>
      <h1>Hoje</h1>
      <p>{members.data?.names.join(', ')}</p>
      <button onClick={() => void removal.refetch()}>Remover</button>
      {removal.isError ? <p role="alert">Só um administrador pode remover.</p> : null}
    </>
  );
}

const modules: Partial<Record<ModuleId, FeatureModule>> = {
  account: { id: 'account', title: 'Conta', routes: [{ path: 'account', children: [{ path: 'start', element: <Navigate to="/home" replace /> }] }], navItems: [] },
  home: {
    id: 'home',
    title: 'Início',
    routes: [{ path: 'home', children: [{ index: true, element: <Members /> }] }],
    navItems: [{ id: 'home', moduleId: 'home', label: 'Início', to: '/home', icon: 'home', order: 10, placement: 'primary' }],
  },
};

const refusal = (code: string, detail?: string) =>
  new Response(JSON.stringify({ type: 'about:blank', title: 'Forbidden', status: 403, code, ...(detail ? { detail } : {}) }), {
    status: 403,
    headers: { 'content-type': 'application/problem+json' },
  });

async function open(options: { path?: string; session?: SessionProvider; answer?: (url: string) => Response | undefined } = {}) {
  window.history.replaceState(null, '', `/app${options.path ?? '/home'}`);
  const session = options.session ?? createDevSessionProvider();
  await session.initialize();
  const answers = { of: options.answer ?? (() => undefined) };
  const fetchMock: typeof fetch = async (input) => {
    const url = String(input instanceof Request ? input.url : input);
    return answers.of(url) ?? Response.json(url.includes('ListFamilyMembers') ? { names: ['Marina', 'Lia'] } : { dismissedNotices: [] });
  };
  const runtime = createWebRuntime(parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' } }), { app: 'web-app', origin: 'http://localhost', session, fetch: fetchMock });
  const registry = createRemoteRegistry({ loader: { load: async (id) => modules[id] }, configured: ['account', 'home'] });
  await registry.preloadAll();
  const consentStore: ConsentStore = { read: () => ({ analytics: false }) as never, write: () => undefined } as never;
  render(
    <WebRuntimeProvider runtime={runtime}>
      <App registry={registry} basePath="/app/" locale="pt-BR" consentStore={consentStore} />
    </WebRuntimeProvider>,
  );
  return { runtime, session, answers };
}

const blockedScreen = () => screen.findByRole('heading', { level: 1, name: TITLE });
const blockNow = async (app: Awaited<ReturnType<typeof open>>, detail?: string) => {
  app.answers.of = () => refusal('account-blocked', detail);
  fireEvent.click(screen.getByRole('button', { name: 'Remover' }));
  await blockedScreen();
};

describe('[RF-IDF-AUTH-012] Conta bloqueada', () => {
  it('[RF-IDF-AUTH-012] C01 Bloqueio durante o uso: a tela ocupa o lugar do app e nada da família fica no navegador', async () => {
    localStorage.setItem('mfp.workouts.session.s1', '{"revision":3}');
    localStorage.setItem('mfp.preferences.pending.dev-user', '{"firstStepsDismissed":{"value":true,"updatedAt":"2026-12-08T10:00:00Z"}}');
    sessionStorage.setItem('mfp.recipes.draft.new', '{"name":"Bolo"}');
    localStorage.setItem('mfp.onboarding.seen', '{"v":1}');
    localStorage.setItem('other-site', '1');
    const app = await open();
    expect(await screen.findByText('Marina, Lia')).toBeTruthy();

    await blockNow(app);

    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.queryByText('Marina, Lia')).toBeNull();
    expect(app.session.getSnapshot()).toEqual({ status: 'blocked', session: null });
    expect(app.runtime.queryClient.getQueryCache().getAll()).toEqual([]);
    expect(Object.keys(sessionStorage)).toEqual([]);
    // What says nothing about the family stays: the tour already seen, and what is not ours.
    expect(Object.keys(localStorage).sort()).toEqual(['mfp.onboarding.seen', 'other-site']);
  });

  it('[RF-IDF-AUTH-012] C02 Entrar com a conta bloqueada: o retorno do login mostra a tela, e não uma falha', async () => {
    const dev = createDevSessionProvider({ autoSignIn: false });
    let listener: () => void = () => undefined;
    let snapshot = dev.getSnapshot();
    const session: SessionProvider = {
      ...dev,
      initialize: async () => void (snapshot = { status: 'anonymous', session: null }),
      getSnapshot: () => snapshot,
      subscribe: (l) => ((listener = l), () => undefined),
      handleRedirectCallback: async () => {
        snapshot = { status: 'blocked', session: null };
        listener();
        throw new Error('The account is blocked.');
      },
    };
    await open({ path: '/auth/callback?error=invalid_request', session });
    expect(await blockedScreen()).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(session.getSnapshot().session).toBeNull();
  });

  it('[RF-IDF-AUTH-012] C03 Família bloqueada: a mesma tela, sem o motivo nem de quem é o bloqueio', async () => {
    const app = await open();
    await screen.findByText('Marina, Lia');
    await blockNow(app, 'The family f-1 was blocked: chargeback');
    const text = document.querySelector('main')?.textContent ?? '';
    expect(text).toContain('Você não pode usar o My Family Pal com esta conta agora. Seus dados continuam guardados.');
    expect(text).not.toMatch(/fam[ií]lia (est[áa] )?bloque|f-1|chargeback/i);
  });

  it('[RF-IDF-AUTH-012] C04 Falar com o suporte: copia o endereço e abre o e-mail com ele como destinatário', async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText } }));
    const app = await open();
    await screen.findByText('Marina, Lia');
    await blockNow(app);
    expect(screen.getByText(SUPPORT)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Copiar endereço de e-mail' }));
    expect((await screen.findByRole('status')).textContent).toBe('Endereço copiado');
    expect(writeText).toHaveBeenCalledWith(SUPPORT);
    expect(screen.getByRole('link', { name: 'Escrever para o suporte' }).getAttribute('href')).toBe(`mailto:${SUPPORT}`);
  });

  it('[RF-IDF-AUTH-012] C05 C06 Voltar para o login, e entrar de novo depois do desbloqueio', async () => {
    const app = await open();
    await screen.findByText('Marina, Lia');
    await blockNow(app);
    fireEvent.click(screen.getByRole('button', { name: 'Voltar para o login' }));
    const signIn = await screen.findByRole('button', { name: 'Continuar com Google' });
    expect(window.location.pathname).toBe('/app/auth/sign-in');

    app.answers.of = () => undefined;
    fireEvent.click(signIn);
    // The destination of RF-IDF-AUTH-005, with the same data as before.
    expect(await screen.findByText('Marina, Lia')).toBeTruthy();
    await waitFor(() => expect(window.location.pathname).toBe('/app/home'));
  });

  it('[RF-IDF-AUTH-012] C07 Outras recusas não mostram esta tela: vale a mensagem da ação, no mesmo lugar', async () => {
    const app = await open();
    await screen.findByText('Marina, Lia');
    app.answers.of = (url) => (url.includes('RemoveMember') ? refusal('not-allowed') : undefined);
    fireEvent.click(screen.getByRole('button', { name: 'Remover' }));
    expect(await screen.findByText('Só um administrador pode remover.')).toBeTruthy();
    expect(screen.queryByText(TITLE)).toBeNull();
    expect(app.session.getSnapshot().status).toBe('authenticated');
  });
});
