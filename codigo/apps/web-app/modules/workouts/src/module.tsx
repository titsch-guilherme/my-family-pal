// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { WorkoutsPage } from './adapters/inbound/ui/WorkoutsPage.tsx';
import { WorkoutsDependenciesProvider } from './di/workouts-dependencies.tsx';

const workoutsModule: FeatureModule<'workouts'> = {
  id: 'workouts',
  title: 'Treinos',
  routes: [
    {
      path: 'workouts',
      element: (
        <WorkoutsDependenciesProvider>
          <Outlet />
        </WorkoutsDependenciesProvider>
      ),
      children: [{ index: true, element: <WorkoutsPage /> }],
    },
  ],
  navItems: [{ id: 'workouts', moduleId: 'workouts', label: 'Treinos', to: routes.workouts.root(), icon: 'workout', order: 30, placement: 'primary', accent: 'saude' }],
};

export default workoutsModule;
