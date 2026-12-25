// The Home screen with a fake gateway (no network), for the mocked cases of module 07 in the web-app.
import { SnackbarProvider } from '@mfp/ui';
import { parseRuntimeConfig } from '@mfp/web-config';
import { configureMemberPreferences, DESTINATIONS, type PreferencesBackend } from '@mfp/web-navigation';
import { MainNavigationProvider, type MainNavigationValue } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { vi } from 'vitest';
import { createFakeHomeGateway } from '../src/adapters/outbound/fake-home-gateway.ts';
import { HomePage } from '../src/adapters/inbound/ui/HomePage.tsx';
import { HomeDependenciesProvider } from '../src/di/home-dependencies.tsx';
import type { HomeGateway } from '../src/domain/home-gateway.ts';

document.documentElement.lang = 'pt-BR';

function Where() {
  return <output data-testid="where" data-state={String(useLocation().state)}>{useLocation().pathname + useLocation().search}</output>;
}

export const saved: unknown[] = [];
const backend: PreferencesBackend = { load: async () => ({ dismissedNotices: [] }), save: async (u) => void saved.push(u) };

export async function renderHome(options: { readonly state?: string; readonly gateway?: Partial<HomeGateway>; readonly navigation?: Partial<MainNavigationValue>; /** false: the test itself waits for what it opens. */ readonly settled?: boolean; readonly title?: RegExp } = {}) {
  const gateway = { ...createFakeHomeGateway(0, options.state), ...options.gateway };
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
  // The defaults of the app stay (a read is fresh for 30 s, DIV-210); only the retries go.
  const defaults = runtime.queryClient.getDefaultOptions();
  runtime.queryClient.setDefaultOptions({ ...defaults, queries: { ...defaults.queries, retry: false } });
  const navigation: MainNavigationValue = { launched: DESTINATIONS.map((d) => d.id), shortcuts: [], ...options.navigation };
  render(
    <WebRuntimeProvider runtime={runtime}>
      <HomeDependenciesProvider gateway={gateway}>
        <MainNavigationProvider value={navigation}>
          <MemoryRouter initialEntries={['/home']}>
            <SnackbarProvider>
            <Routes>
              <Route path="/home" element={<HomePage />} />
              <Route path="*" element={<p>outra tela <Link to="/home">voltar ao Início</Link></p>} />
            </Routes>
            </SnackbarProvider>
            <Where />
          </MemoryRouter>
        </MainNavigationProvider>
      </HomeDependenciesProvider>
    </WebRuntimeProvider>,
  );
  if (options.settled !== false) await screen.findByRole('heading', { level: 1, name: options.title ?? /Guilherme/ });
}

export const at = (hh: number, mm = 0) => vi.setSystemTime(new Date(2026, 11, 8, hh, mm));
export const where = () => screen.getByTestId('where').textContent;

export async function openTuesday() {
  vi.useFakeTimers({ toFake: ['Date'] });
  at(19, 30);
  saved.length = 0;
  localStorage.clear();
  configureMemberPreferences(backend);
  await act(async () => {});
}
export const setOnline = async (value: boolean) => {
  Object.defineProperty(navigator, 'onLine', { configurable: true, value });
  await act(async () => void window.dispatchEvent(new Event(value ? 'online' : 'offline')));
};

export async function close() {
  await setOnline(true);
  cleanup();
  configureMemberPreferences(null);
  vi.useRealTimers();
}
