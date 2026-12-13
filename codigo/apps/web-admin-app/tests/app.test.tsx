// @vitest-environment jsdom
import { createDevSessionProvider } from '@mfp/web-auth';
import { parseRuntimeConfig } from '@mfp/web-config';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { AdminRoutes } from '../src/app/App.tsx';
import { ADMIN_MODULES, adminNavEntries } from '../src/app/admin-modules.ts';
import { safeReturnTo } from '../src/app/auth-pages.tsx';

afterEach(cleanup);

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

describe('composição do app', () => {
  it('registra os três módulos com menu ordenado', () => {
    expect(ADMIN_MODULES.map((m) => m.module.id)).toEqual(['users-families', 'catalog', 'assistant-monitoring']);
    expect(adminNavEntries().map((e) => e.to)).toEqual(['/families', '/catalog', '/assistant-monitoring']);
  });

  it('raiz redireciona para usuários e famílias, com navegação lateral', async () => {
    await renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Usuários e famílias' })).toBeTruthy();
    const nav = screen.getByRole('navigation', { name: 'Navegação do backoffice' });
    expect(nav.textContent).toContain('Catálogo base');
  });

  it('monta os módulos placeholder', async () => {
    await renderApp('/catalog');
    expect(await screen.findByText(/1200 alimentos/)).toBeTruthy();
    cleanup();
    await renderApp('/assistant-monitoring');
    expect(await screen.findByText(/320 ações/)).toBeTruthy();
  });

  it('anônimo vai para o login', async () => {
    await renderApp('/catalog', { anonymous: true });
    expect(await screen.findByText('Backoffice My Family Pal')).toBeTruthy();
  });

  it('rota desconhecida mostra página não encontrada', async () => {
    await renderApp('/nada');
    expect(await screen.findByText('Página não encontrada')).toBeTruthy();
  });
});

describe('safeReturnTo', () => {
  it('aceita só caminhos internos fora de /auth', () => {
    expect(safeReturnTo('/catalog')).toBe('/catalog');
    expect(safeReturnTo('//evil.com')).toBe('/');
    expect(safeReturnTo('/\\evil.com')).toBe('/');
    expect(safeReturnTo('https://evil.com')).toBe('/');
    expect(safeReturnTo('/auth/callback')).toBe('/');
    expect(safeReturnTo(null)).toBe('/');
  });
});
