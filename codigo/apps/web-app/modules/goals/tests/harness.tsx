// Renders the goals module as the shell does (StandaloneModuleRoutes) over the fake health gateway.
import { SnackbarProvider } from '@mfp/ui';
import { parseRuntimeConfig } from '@mfp/web-config';
import { StandaloneModuleRoutes } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, parsePath, useNavigate } from 'react-router';
import { forgetDependentNotices } from '../src/adapters/inbound/ui/dependent-notice.tsx';
import { forgetFormDrafts } from '../src/adapters/inbound/ui/form-draft.ts';
import { createFakeHealthGateway, createFakeState, MARINA, type FakeState, type FakeVariant } from '../src/adapters/outbound/fake-health-gateway.ts';
import { GoalsDependenciesProvider } from '../src/di/goals-dependencies.tsx';
import type { HealthGateway } from '../src/domain/health-gateway.ts';
import goalsModule from '../src/module.tsx';
import { click, type } from './steps.ts';

// The scenarios are written against the pt-BR texts.
document.documentElement.lang = 'pt-BR';

let visits = 0;

export interface Harness {
  readonly state: FakeState;
  readonly gateway: HealthGateway;
  readonly queryClient: ReturnType<typeof createWebRuntime>['queryClient'];
  /** The back of the browser. */
  readonly back: () => void;
  /** The forward of the browser. */
  readonly forward: () => void;
}

export async function renderGoals(
  path: string,
  options: { readonly variant?: FakeVariant; readonly state?: FakeState; readonly protoStates?: boolean; readonly edit?: (state: FakeState) => void; readonly keepDrafts?: boolean; readonly gateway?: (real: HealthGateway) => Partial<HealthGateway>; /** What an earlier screen read a moment ago. */ readonly cached?: { readonly household: unknown } } = {},
): Promise<Harness> {
  if (!options.keepDrafts) {
    forgetFormDrafts();
    forgetDependentNotices();
  }
  const state = options.state ?? createFakeState(options.variant ?? 'default');
  options.edit?.(state);
  const real = createFakeHealthGateway(state);
  const gateway: HealthGateway = { ...real, ...options.gateway?.(real) };
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
  runtime.queryClient.setDefaultOptions({ queries: { retry: false } });
  await runtime.session.initialize();
  if (options.cached) runtime.queryClient.setQueryData(['health-goals', 'household'], options.cached.household, { updatedAt: Date.now() - 1 });
  let go = (_steps: number) => {};
  const Browser = () => {
    const navigate = useNavigate();
    go = (steps) => void navigate(steps);
    return null;
  };
  render(
    <WebRuntimeProvider runtime={runtime}>
      <GoalsDependenciesProvider gateway={gateway} protoStates={options.protoStates ?? true}>
        <SnackbarProvider>
          {/* An entry of its own, as each visit has in the browser. */}
          <MemoryRouter initialEntries={[{ ...parsePath(path), key: `visit-${visits++}` }]}>
            <Browser />
            <Routes>
              <Route path="*" element={<StandaloneModuleRoutes module={goalsModule} />} />
            </Routes>
          </MemoryRouter>
        </SnackbarProvider>
      </GoalsDependenciesProvider>
    </WebRuntimeProvider>,
  );
  return { state, gateway, queryClient: runtime.queryClient, back: () => act(() => go(-1)), forward: () => act(() => go(1)) };
}

export const button = (name: string | RegExp) => screen.findByRole('button', { name });
export const dialog = () => screen.findByRole('dialog');

/** Marina creates "Correr 5 km", which no read of the list brings, and opens its actions from the list. */
export async function openGoalCreatedJustNow(): Promise<void> {
  await renderGoals('/goals', { edit: (s) => (s.viewerMemberId = MARINA), gateway: () => ({ listGoals: async () => [] }) });
  await click('Criar o primeiro objetivo');
  await click('Continuar');
  type('Valor de partida', '86');
  type('Alvo', '78');
  type('Nome do objetivo', 'Correr 5 km');
  await click('Criar objetivo');
  await click(/Correr 5 km/, 'link');
  await click('Mais ações');
}
