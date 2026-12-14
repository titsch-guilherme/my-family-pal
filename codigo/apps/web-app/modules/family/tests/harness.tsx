// Renders the family module as the shell does (StandaloneModuleRoutes) over the fake gateway.
import { parseRuntimeConfig } from '@mfp/web-config';
import { StandaloneModuleRoutes } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { createFakeFamilyGateway, createFakeState, type FakeState } from '../src/adapters/outbound/fake-family-gateway.ts';
import { FamilyDependenciesProvider } from '../src/di/family-dependencies.tsx';
import type { FamilyGateway } from '../src/domain/family-gateway.ts';
import familyModule from '../src/module.tsx';

// These scenarios are written against the pt-BR texts; rf-*-en-us tests cover en-US, the primary language.
document.documentElement.lang = 'pt-BR';

export const NOW = new Date('2026-12-09T12:00:00Z');

export interface Harness {
  readonly state: FakeState;
  readonly gateway: FamilyGateway;
  readonly signOut: () => Promise<void>;
  readonly session: ReturnType<typeof createWebRuntime>['session'];
  readonly queryClient: ReturnType<typeof createWebRuntime>['queryClient'];
}

export async function renderFamily(
  path: string,
  options: { readonly as?: string; readonly signedIn?: boolean; readonly state?: FakeState; readonly gateway?: Partial<FamilyGateway> } = {},
): Promise<Harness> {
  const state = options.state ?? createFakeState(() => NOW);
  if (options.as) state.currentUserId = options.as;
  const gateway = { ...createFakeFamilyGateway(state), ...options.gateway };
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
  runtime.queryClient.setDefaultOptions({ queries: { retry: false } });
  if (options.signedIn !== false) await runtime.session.initialize();
  render(
    <WebRuntimeProvider runtime={runtime}>
      <FamilyDependenciesProvider gateway={gateway}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/home" element={<p>Início</p>} />
            <Route path="/account/*" element={<p>Conta</p>} />
            <Route path="*" element={<StandaloneModuleRoutes module={familyModule} />} />
          </Routes>
        </MemoryRouter>
      </FamilyDependenciesProvider>
    </WebRuntimeProvider>,
  );
  return { state, gateway, signOut: () => runtime.session.signOut(), session: runtime.session, queryClient: runtime.queryClient };
}

export const family = (state: FakeState) => state.families.get('f-1')!;
export const member = (state: FakeState, id: string) => family(state).members.find((m) => m.memberId === id);
export const button = (name: string | RegExp) => screen.findByRole('button', { name });
export const dialog = () => screen.findByRole('alertdialog');
