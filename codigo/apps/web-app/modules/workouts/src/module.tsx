// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes, tr } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { WorkoutsPage } from './adapters/inbound/ui/WorkoutsPage.tsx';
import { WorkoutsDependenciesProvider } from './di/workouts-dependencies.tsx';

const workoutsModule: FeatureModule<'workouts'> = {
  id: 'workouts',
  get title() {
    return tr('Treinos', 'Workouts');
  },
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
  navItems: [{ id: 'workouts', moduleId: 'workouts', get label() { return tr('Treinos', 'Workouts'); }, to: routes.workouts.root(), icon: 'workout', order: 30, placement: 'primary', accent: 'saude' }],
};

export default workoutsModule;
