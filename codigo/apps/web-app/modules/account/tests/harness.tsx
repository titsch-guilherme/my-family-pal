import { parseRuntimeConfig } from '@mfp/web-config';
import { StandaloneModuleRoutes } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { createFakeAccountGateway, createFakeAccountState, type FakeAccountState } from '../src/adapters/outbound/fake-account-gateway.ts';
import { AccountDependenciesProvider } from '../src/di/account-dependencies.tsx';
import type { AccountGateway } from '../src/domain/account-gateway.ts';
import accountModule from '../src/module.tsx';

// These scenarios are written against the pt-BR texts; rf-*-en-us tests cover en-US, the primary language.
document.documentElement.lang = 'pt-BR';

function Where() {
  const location = useLocation();
  return (
    <p data-testid="where" data-state={JSON.stringify(location.state ?? null)}>
      {location.pathname}
    </p>
  );
}

export async function renderAccount(path: string | { readonly pathname: string; readonly state?: unknown }, state: FakeAccountState = createFakeAccountState(), gateway: Partial<AccountGateway> = {}) {
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
  await runtime.session.initialize();
  render(
    <WebRuntimeProvider runtime={runtime}>
      <AccountDependenciesProvider gateway={{ ...createFakeAccountGateway(state), ...gateway }}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/home" element={<Where />} />
            <Route path="/family/*" element={<Where />} />
            <Route path="/auth/*" element={<Where />} />
            <Route path="*" element={<StandaloneModuleRoutes module={accountModule} />} />
          </Routes>
        </MemoryRouter>
      </AccountDependenciesProvider>
    </WebRuntimeProvider>,
  );
  return { state, session: runtime.session };
}
