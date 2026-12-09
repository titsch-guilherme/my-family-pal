// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes, tr } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { GoalsPage } from './adapters/inbound/ui/GoalsPage.tsx';
import { GoalsDependenciesProvider } from './di/goals-dependencies.tsx';

const goalsModule: FeatureModule<'goals'> = {
  id: 'goals',
  get title() {
    return tr('Objetivos', 'Goals');
  },
  routes: [
    {
      path: 'goals',
      element: (
        <GoalsDependenciesProvider>
          <Outlet />
        </GoalsDependenciesProvider>
      ),
      children: [{ index: true, element: <GoalsPage /> }],
    },
  ],
  navItems: [{ id: 'goals', moduleId: 'goals', get label() { return tr('Objetivos', 'Goals'); }, to: routes.goals.root(), icon: 'goal', order: 80, placement: 'secondary', accent: 'saude' }],
};

export default goalsModule;
