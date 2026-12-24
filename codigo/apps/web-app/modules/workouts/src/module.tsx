// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.
// Saúde › Treinos (/workouts): telas TreinosPlano (com Planos de treino em /workouts/plans), BibliotecaExercicios, ExecucaoTreino e ResumoTreino do módulo 03
// (capacidades exercicios, treinos e execucao-de-treino).

import { SnackbarProvider } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { ExerciseCreatePage, ExerciseDetailPage, ExerciseHistoryPage, LibraryPage } from './adapters/inbound/ui/LibraryPages.tsx';
import { PlanPage, WorkoutEditPage } from './adapters/inbound/ui/PlanPages.tsx';
import { PlansPage } from './adapters/inbound/ui/PlansPage.tsx';
import { SessionPage, SummaryPage } from './adapters/inbound/ui/SessionPages.tsx';
import { WorkoutInProgressBar } from './adapters/inbound/ui/WorkoutInProgressBar.tsx';
import { t } from './adapters/inbound/ui/texts.ts';
import { WorkoutsDependenciesProvider } from './di/workouts-dependencies.tsx';

const root = (
  <WorkoutsDependenciesProvider>
    <SnackbarProvider>
      <Outlet />
    </SnackbarProvider>
  </WorkoutsDependenciesProvider>
);

const workoutsModule: FeatureModule<'workouts'> = {
  id: 'workouts',
  get title() {
    return t.nav.workouts;
  },
  routes: [
    {
      path: 'workouts',
      element: root,
      children: [
        { index: true, element: <PlanPage /> },
        { path: 'new', element: <WorkoutEditPage /> },
        { path: 'plans', element: <PlansPage /> },
        { path: ':workoutId/edit', element: <WorkoutEditPage /> },
        { path: 'exercises', element: <LibraryPage /> },
        { path: 'exercises/new', element: <ExerciseCreatePage /> },
        { path: 'exercises/:exerciseId', element: <ExerciseDetailPage /> },
        { path: 'exercises/:exerciseId/history', element: <ExerciseHistoryPage /> },
        { path: 'session', element: <SessionPage /> },
        { path: 'session/summary', element: <SummaryPage /> },
      ],
    },
  ],
  // The workout in progress in sight on the main screens (RF-SAU-EXECUCAO-015).
  aboveNavigation: (
    <WorkoutsDependenciesProvider>
      <WorkoutInProgressBar />
    </WorkoutsDependenciesProvider>
  ),
  navItems: [{ id: 'workouts', moduleId: 'workouts', get label() { return t.nav.workouts; }, to: routes.workouts.root(), icon: 'workout', order: 30, placement: 'primary', accent: 'saude' }],
};

export default workoutsModule;
