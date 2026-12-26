// @vitest-environment jsdom
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { useSessionProvider } from '@mfp/web-auth/react';
import { parseRuntimeConfig } from '@mfp/web-config';
import type { ModuleId } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { forgetFamilyStorage, termsRefused } from '@mfp/web-runtime/device-storage';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Navigate, useLocation, useParams } from 'react-router';
import { safeReturnTo } from '../src/auth/auth-pages.tsx';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../src/app/App.tsx';
import { RemoteRegistryProvider } from '../src/remotes/remote-context.tsx';
import { createRemoteRegistry, type RemoteLoader } from '../src/remotes/remote-registry.ts';

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});
// Scenarios below are written against pt-BR; the en-US block at the end covers the primary language.
beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
});

/** Stand-in for the terms: refusing marks the entry and signs out (TermsPage). */
function TermsPage() {
  const session = useSessionProvider();
  const signedOut = (useLocation().state as { signedOut?: boolean } | null)?.signedOut === true;
  return signedOut ? <button onClick={() => void session.signOut()}>Sair</button> : <Navigate to="/account/terms" replace state={{ signedOut: true }} />;
}

function InvitePage() {
  return <p>convite {useParams().token}</p>;
}

const modules: Partial<Record<ModuleId, FeatureModule>> = {
  account: {
    id: 'account',
    title: 'Conta',
    // Stand-in for the real `/account/start`, which routes by GetMyContext.
    routes: [{ path: 'account', children: [{ path: 'start', element: <Navigate to="/home" replace /> }, { path: 'terms', element: <TermsPage /> }] }],
    navItems: [],
  },
  home: {
    id: 'home',
    title: 'Início',
    routes: [{ path: 'home', children: [{ index: true, element: <h1>Hoje</h1> }] }],
    navItems: [{ id: 'home', moduleId: 'home', label: 'Início', to: '/home', icon: 'home', order: 10, placement: 'primary' }],
  },
  family: {
    id: 'family',
    title: 'Família',
    routes: [
      { path: 'family', children: [{ index: true, element: <h1>Membros</h1> }] },
      { path: 'invite', children: [{ path: ':token', element: <InvitePage /> }] },
    ],
    navItems: [{ id: 'family', moduleId: 'family', label: 'Família', to: '/family', icon: 'family', order: 50, placement: 'primary' }],
  },
};

async function renderShell(path: string, options: { anonymous?: boolean; broken?: ModuleId[] } = {}) {
  const loader: RemoteLoader = {
    load: async (id) => {
      if (options.broken?.includes(id)) throw new Error('remote fora do ar');
      return modules[id];
    },
  };
  const registry = createRemoteRegistry({ loader, configured: ['account', 'home', 'family', 'menu'] });
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' } });
  const session = createDevSessionProvider({ autoSignIn: !options.anonymous });
  await session.initialize();
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', session, fetch: async () => Response.json({}) });
  await registry.preloadAll();
  render(
    <WebRuntimeProvider runtime={runtime}>
      <RemoteRegistryProvider registry={registry}>
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
        </MemoryRouter>
      </RemoteRegistryProvider>
    </WebRuntimeProvider>,
  );
  return registry;
}

describe('shell', () => {
  it('[RF-IDF-AUTH-005] / passa pelo destino de entrada e monta a navegação com os destinos configurados', async () => {
    await renderShell('/');
    expect(await screen.findByRole('heading', { name: 'Hoje' })).toBeTruthy();
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    expect(within(nav).getAllByRole('link').map((a) => a.textContent)).toEqual(['Início', 'Alimentação', 'Família']);
    expect(within(nav).getByRole('link', { name: 'Início' }).getAttribute('aria-current')).toBe('page');
  });

  it('deep link /invite/:token é público e pertence ao remote family', async () => {
    await renderShell('/invite/tok-9', { anonymous: true });
    expect(await screen.findByText('convite tok-9')).toBeTruthy();
  });

  it('rota protegida manda anônimo para o login', async () => {
    await renderShell('/family', { anonymous: true });
    expect(await screen.findByRole('button', { name: 'Continuar com Google' })).toBeTruthy();
  });

  it('um remote fora do ar não derruba o shell', async () => {
    await renderShell('/menu', { broken: ['menu'] });
    expect((await screen.findByRole('alert')).textContent).toContain('Alimentação indisponível');
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeTruthy();
  });

  it('remote ausente do config.json mostra indisponível sem botão de nova tentativa', async () => {
    await renderShell('/goals');
    expect((await screen.findByRole('alert')).textContent).toContain('Objetivos indisponível');
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull();
  });

  it('[RF-IDF-AUTH-009] C01 Acesso ao web-app sem sessão em qualquer ambiente', async () => {
    await renderShell('/menu', { anonymous: true });
    expect(await screen.findByRole('button', { name: 'Continuar com Google' })).toBeTruthy();
    expect(screen.getByText('Tem um convite? Abra o link recebido.')).toBeTruthy();
    expect(screen.queryByRole('navigation')).toBeNull();
  });

  it('[RF-IDF-AUTH-009] C02 Conta não convidada no ambiente dev', async () => {
    await renderShell('/auth/sign-in?error=restricted', { anonymous: true });
    expect((await screen.findByRole('alert')).textContent).toContain('Esta conta não foi convidada para o ambiente de desenvolvimento.');
  });

  it('[RF-IDF-AUTH-006] a sessão encerrada volta ao login com um aviso informativo, não com um erro', async () => {
    await renderShell('/auth/sign-in?error=expired', { anonymous: true });
    expect((await screen.findByText('Sua sessão terminou. Entre de novo.')).closest('[role="status"]')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('[RF-IDF-AUTH-011] C02 quem recusa os termos fica na tela depois de sair, sem ir para o login', async () => {
    await renderShell('/account/terms');
    fireEvent.click(await screen.findByRole('button', { name: 'Sair' }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.getByRole('button', { name: 'Sair' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Continuar com Google' })).toBeNull();
  });

  it('[RF-IDF-AUTH-011] C02 com o Cognito, que recarrega a página ao sair, o app aberto de novo leva à tela da recusa', async () => {
    // What refusing leaves in the tab; signing out also erases the family's data.
    termsRefused.mark();
    forgetFamilyStorage();
    await renderShell('/', { anonymous: true });
    expect(await screen.findByRole('button', { name: 'Sair' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Continuar com Google' })).toBeNull();
  });

  it('[RF-IDF-AUTH-011] C02 um login novo apaga a marca da recusa', async () => {
    termsRefused.mark();
    await renderShell('/');
    expect(await screen.findByRole('heading', { name: 'Hoje' })).toBeTruthy();
    expect(termsRefused.marked()).toBe(false);
  });

  it('[RF-IDF-AUTH-009] C03 Mesma regra de destino: o login com Google no web-app passa pelo destino de entrada (RF-IDF-AUTH-005)', async () => {
    await renderShell('/auth/sign-in', { anonymous: true });
    fireEvent.click(await screen.findByRole('button', { name: 'Continuar com Google' }));
    // `/account/start` (here a stand-in that sends to Início) decides the destination.
    expect(await screen.findByRole('heading', { name: 'Hoje' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeTruthy();
  });

  it('[RF-IDF-AUTH-005] sem returnTo, o login volta para o destino de entrada', () => {
    expect(safeReturnTo(null)).toBe('/account/start');
    expect(safeReturnTo('//evil.example')).toBe('/account/start');
    expect(safeReturnTo('/\\evil.example')).toBe('/account/start');
    expect(safeReturnTo('/\tevil.example')).toBe('/account/start');
    expect(safeReturnTo('/invite/tok')).toBe('/invite/tok');
  });
});

describe('shell em en-US (idioma primário, RNF-I18N-001)', () => {
  beforeEach(() => {
    document.documentElement.lang = 'en-US';
  });

  it('login, navegação e remote indisponível em inglês', async () => {
    await renderShell('/family', { anonymous: true });
    expect(await screen.findByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    // Manual test of 2026-12-13 (B5): the legal line was fixed pt-BR text outside the catalog.
    expect(document.body.textContent).toContain('By continuing, you agree to the Terms of Use and the Privacy Policy.');
    expect(screen.getByRole('link', { name: 'Terms of Use' }).getAttribute('href')).toBe('/terms');
    expect(document.body.textContent).not.toContain('Ao continuar');
    cleanup();
    await renderShell('/menu', { broken: ['menu'] });
    expect((await screen.findByRole('alert')).textContent).toContain('Food is unavailable right now');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeTruthy();
  });
});
