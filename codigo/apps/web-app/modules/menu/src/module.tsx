// Exposed as `./Module` (Module Federation). Contract: FeatureModule from @mfp/web-navigation/react.
// The family's weekly menu (02-alimentacao/cardapio-semanal): week, step by step, adjust a meal, today's meals and the
// shopping list (02-alimentacao/lista-de-compras).

import { SnackbarProvider } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { MealPage } from './adapters/inbound/ui/MealPage.tsx';
import { PlanPage } from './adapters/inbound/ui/PlanPage.tsx';
import { ShoppingPage } from './adapters/inbound/ui/ShoppingPage.tsx';
import { TodayPage } from './adapters/inbound/ui/TodayPage.tsx';
import { WeekPage } from './adapters/inbound/ui/WeekPage.tsx';
import { t } from './adapters/inbound/ui/texts.ts';
import { MenuDependenciesProvider } from './di/menu-dependencies.tsx';

const menuModule: FeatureModule<'menu'> = {
  id: 'menu',
  get title() {
    return t.nav.menu;
  },
  routes: [
    {
      path: 'menu',
      element: (
        <SnackbarProvider>
          <MenuDependenciesProvider>
            <Outlet />
          </MenuDependenciesProvider>
        </SnackbarProvider>
      ),
      children: [
        { index: true, element: <WeekPage /> },
        { path: 'meal', element: <MealPage /> },
        { path: 'plan', element: <PlanPage /> },
        { path: 'today', element: <TodayPage /> },
        { path: 'shopping', element: <ShoppingPage /> },
      ],
    },
  ],
  navItems: [{ id: 'menu', moduleId: 'menu', get label() { return t.nav.menu; }, to: routes.menu.root(), icon: 'menu', order: 20, placement: 'primary', accent: 'alimentacao' }],
};

export default menuModule;
