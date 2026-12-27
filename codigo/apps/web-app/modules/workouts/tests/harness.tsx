// Renders the workouts module as the shell does (StandaloneModuleRoutes) over the fake gateways.
import { SnackbarProvider } from '@mfp/ui';
import { forgetEndedSessions } from '../src/application/session-use-cases.ts';
import { parseRuntimeConfig } from '@mfp/web-config';
import { StandaloneModuleRoutes } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import type { QueryClient } from '@tanstack/react-query';
import { act, configure, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router';
import { keys } from '../src/adapters/inbound/ui/library-common.tsx';
import { forgetNewExerciseDraft } from '../src/adapters/inbound/ui/new-exercise-draft.ts';
import { forgetNewWorkoutDraft } from '../src/adapters/inbound/ui/PlanPages.tsx';
import { WorkoutsDependenciesProvider } from '../src/di/workouts-dependencies.tsx';
import { createFakeWorkouts, type FakeWorkouts } from '../src/di/local-adapters.local.ts';
import workoutsModule from '../src/module.tsx';

// `findBy…` and `waitFor` wait 1 s by default. On a loaded machine (the full web-app run, the CI) a whole screen can take
// longer to come back: leaving a session right after starting it waited more than that for "Treinos".
configure({ asyncUtilTimeout: 5_000 });

// The scenarios are written against the pt-BR texts.
document.documentElement.lang = 'pt-BR';

let client: QueryClient | null = null;
let navigate: ReturnType<typeof useNavigate> | null = null;
function Navigator() {
  navigate = useNavigate();
  return null;
}
/** The family is read again, as when the window gets the focus back. */
export const readFamilyAgain = (): Promise<void> => act(async () => client?.invalidateQueries({ queryKey: keys.household }));
/** The browser's "back". */
export const goBack = (): void => act(() => void navigate?.(-1));

export async function renderWorkouts(
  path: string,
  options: { readonly variant?: string | null; readonly fake?: FakeWorkouts; readonly protoStates?: boolean; readonly keepDrafts?: boolean; readonly edit?: (fake: FakeWorkouts) => void } = {},
): Promise<FakeWorkouts> {
  forgetEndedSessions();
  if (!options.keepDrafts) {
    forgetNewWorkoutDraft();
    forgetNewExerciseDraft();
  }
  const fake = options.fake ?? createFakeWorkouts(options.variant ?? new URL(path, 'http://x').searchParams.get('state'));
  options.edit?.(fake);
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
  runtime.queryClient.setDefaultOptions({ queries: { retry: false } });
  client = runtime.queryClient;
  await runtime.session.initialize();
  render(
    <WebRuntimeProvider runtime={runtime}>
      <WorkoutsDependenciesProvider gateways={fake} protoStates={options.protoStates ?? true}>
        <SnackbarProvider>
          <MemoryRouter initialEntries={[path]}>
            <Navigator />
            <Routes>
              <Route path="*" element={<StandaloneModuleRoutes module={workoutsModule} />} />
            </Routes>
          </MemoryRouter>
        </SnackbarProvider>
      </WorkoutsDependenciesProvider>
    </WebRuntimeProvider>,
  );
  return fake;
}

export const button = (name: string | RegExp) => screen.findByRole('button', { name });
export const dialog = () => screen.findByRole('dialog');
