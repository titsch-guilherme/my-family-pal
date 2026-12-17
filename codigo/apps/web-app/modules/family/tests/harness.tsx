// Renders the family module as the shell does (StandaloneModuleRoutes) over the fake gateway.
import { parseRuntimeConfig } from '@mfp/web-config';
import { StandaloneModuleRoutes } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { forgetAddMemberDraft } from '../src/adapters/inbound/ui/add-member-draft.ts';
import { createFakeFamilyGateway, createFakeState, type FakeState } from '../src/adapters/outbound/fake-family-gateway.ts';
import { createFakeLicenseSource } from '../src/adapters/outbound/fake-license-source.ts';
import { AboutDependenciesProvider } from '../src/di/about-dependencies.tsx';
import { FamilyDependenciesProvider } from '../src/di/family-dependencies.tsx';
import type { LicenseSource } from '../src/domain/about.ts';
import type { FamilyGateway } from '../src/domain/family-gateway.ts';
import familyModule from '../src/module.tsx';

// These scenarios are written against the pt-BR texts; rf-*-en-us tests cover en-US, the primary language.
document.documentElement.lang = 'pt-BR';

export const NOW = new Date('2026-12-09T12:00:00Z');

const ALL_MODULES = ['account', 'home', 'foods', 'recipes', 'menu', 'workouts', 'goals', 'assistant'];

export interface Harness {
  readonly state: FakeState;
  readonly gateway: FamilyGateway;
  readonly signOut: () => Promise<void>;
  readonly session: ReturnType<typeof createWebRuntime>['session'];
  readonly queryClient: ReturnType<typeof createWebRuntime>['queryClient'];
  readonly runtime: ReturnType<typeof createWebRuntime>;
}

export async function renderFamily(
  path: string | { readonly pathname: string; readonly state?: unknown },
  options: {
    readonly as?: string;
    readonly signedIn?: boolean;
    readonly state?: FakeState;
    readonly gateway?: Partial<FamilyGateway>;
    /** About the app: license lists and the modules available in this version (default: all of them). */
    readonly licenses?: LicenseSource;
    readonly modules?: ReadonlyArray<string>;
    /** Keep the app's own retries of a failed read (default: no retries, so a failure shows at once). */
    readonly appRetries?: boolean;
    /** The runtime of an earlier render: the same tab coming back to the screen, with what it kept in memory. */
    readonly runtime?: ReturnType<typeof createWebRuntime>;
  } = {},
): Promise<Harness> {
  const state = options.state ?? createFakeState(() => NOW);
  if (options.as) state.currentUserId = options.as;
  const gateway = { ...createFakeFamilyGateway(state), ...options.gateway };
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const reused = !!options.runtime;
  if (!reused) forgetAddMemberDraft();
  const runtime = options.runtime ?? createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
  if (!options.appRetries && !reused) runtime.queryClient.setDefaultOptions({ queries: { retry: false } });
  if (options.signedIn !== false && !reused) await runtime.session.initialize();
  render(
    <WebRuntimeProvider runtime={runtime}>
      <FamilyDependenciesProvider gateway={gateway}>
        <AboutDependenciesProvider source={options.licenses ?? createFakeLicenseSource()} modules={options.modules ?? ALL_MODULES}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/home" element={<><p>Início</p><Link to="/family">Abrir a família</Link></>} />
            <Route path="/account/*" element={<p>Conta</p>} />
            <Route path="/assistant" element={<p>Assistente</p>} />
            <Route path="*" element={<StandaloneModuleRoutes module={familyModule} />} />
          </Routes>
          {/* As the shell does while there is a session (ModuleSessionEffects): the Family badge. */}
          {options.signedIn !== false ? familyModule.sessionEffects : null}
        </MemoryRouter>
        </AboutDependenciesProvider>
      </FamilyDependenciesProvider>
    </WebRuntimeProvider>,
  );
  return { state, gateway, signOut: () => runtime.session.signOut(), session: runtime.session, queryClient: runtime.queryClient, runtime };
}

export const family = (state: FakeState) => state.families.get('f-1')!;
export const member = (state: FakeState, id: string) => family(state).members.find((m) => m.memberId === id);
export const button = (name: string | RegExp) => screen.findByRole('button', { name });
export const dialog = () => screen.findByRole('alertdialog');
