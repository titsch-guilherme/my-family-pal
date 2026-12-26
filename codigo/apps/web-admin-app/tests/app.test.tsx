// @vitest-environment jsdom
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { parseRuntimeConfig } from '@mfp/web-config';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { AdminRoutes } from '../src/app/App.tsx';
import { ADMIN_MODULES, adminNavEntries } from '../src/app/admin-modules.ts';
import { safeReturnTo } from '../src/app/auth-pages.tsx';

document.documentElement.lang = 'pt-BR';
afterEach(() => {
  cleanup();
  localStorage.clear();
});

async function renderApp(path: string, options: { anonymous?: boolean } = {}) {
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: { 'dev.fakeAdapters': true } });
  const session = createDevSessionProvider({ autoSignIn: !options.anonymous });
  const runtime = createWebRuntime(config, { app: 'web-admin-app', origin: 'http://localhost', session });
  await session.initialize();
  render(
    <WebRuntimeProvider runtime={runtime}>
      <MemoryRouter initialEntries={[path]}>
        <AdminRoutes />
      </MemoryRouter>
    </WebRuntimeProvider>,
  );
}

describe('app composition', () => {
  it('registers the modules with a sorted menu', () => {
    expect(ADMIN_MODULES.map((m) => m.module.id)).toEqual(['users-families', 'catalog', 'catalog-batches', 'assistant-monitoring', 'audit', 'operator-access']);
    expect(adminNavEntries(ADMIN_MODULES, { roles: ['platform-admin'] }).map((e) => e.to)).toEqual(['/families', '/catalog', '/batches', '/assistant-monitoring', '/audit', '/operators']);
  });

  it('root redirects to users and families, with side navigation', async () => {
    await renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Busca' })).toBeTruthy();
    const nav = screen.getByRole('navigation', { name: 'Navegação do backoffice' });
    expect(nav.textContent).toBe('My Family PalBackoffice · localBuscaCatálogoLotesUso do assistenteTrilhaOperadoresRRafaAdministrador da plataformaSair');
  });

  it('mounts the placeholder modules', async () => {
    await renderApp('/catalog');
    expect(await screen.findByRole('heading', { name: 'Arroz branco cozido' })).toBeTruthy();
    cleanup();
    await renderApp('/batches');
    expect(await screen.findByRole('link', { name: 'L-0044' })).toBeTruthy();
    cleanup();
    await renderApp('/assistant-monitoring');
    expect(await screen.findByText('USD 412,80')).toBeTruthy();
  });

  it('an anonymous visitor goes to login', async () => {
    await renderApp('/catalog', { anonymous: true });
    expect(await screen.findByRole('button', { name: 'Entrar com passkey' })).toBeTruthy();
  });

  it('an unknown route shows the not found page', async () => {
    await renderApp('/nada');
    expect(await screen.findByText('Página não encontrada')).toBeTruthy();
  });
});

describe('safeReturnTo', () => {
  it('accepts only internal paths outside /auth', () => {
    expect(safeReturnTo('/catalog')).toBe('/catalog');
    expect(safeReturnTo('//evil.com')).toBe('/');
    expect(safeReturnTo('/\\evil.com')).toBe('/');
    expect(safeReturnTo('https://evil.com')).toBe('/');
    expect(safeReturnTo('/auth/callback')).toBe('/');
    expect(safeReturnTo(null)).toBe('/');
  });
});
