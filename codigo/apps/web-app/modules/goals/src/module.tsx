// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { GoalsPage } from './adapters/inbound/ui/GoalsPage.tsx';
import { GoalsDependenciesProvider } from './di/goals-dependencies.tsx';
import { t } from './adapters/inbound/ui/texts.ts';

const goalsModule: FeatureModule<'goals'> = {
  id: 'goals',
  get title() {
    return t.nav.goals;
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
  navItems: [{ id: 'goals', moduleId: 'goals', get label() { return t.nav.goals; }, to: routes.goals.root(), icon: 'goal', order: 80, placement: 'secondary', accent: 'saude' }],
};

export default goalsModule;
