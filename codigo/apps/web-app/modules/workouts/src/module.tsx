// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { WorkoutsPage } from './adapters/inbound/ui/WorkoutsPage.tsx';
import { WorkoutsDependenciesProvider } from './di/workouts-dependencies.tsx';
import { t } from './adapters/inbound/ui/texts.ts';

const workoutsModule: FeatureModule<'workouts'> = {
  id: 'workouts',
  get title() {
    return t.nav.workouts;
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
  navItems: [{ id: 'workouts', moduleId: 'workouts', get label() { return t.nav.workouts; }, to: routes.workouts.root(), icon: 'workout', order: 30, placement: 'primary', accent: 'saude' }],
};

export default workoutsModule;
