// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { FoodsPage } from './adapters/inbound/ui/FoodsPage.tsx';
import { FoodsDependenciesProvider } from './di/foods-dependencies.tsx';
import { t } from './adapters/inbound/ui/texts.ts';

const foodsModule: FeatureModule<'foods'> = {
  id: 'foods',
  get title() {
    return t.nav.foods;
  },
  routes: [
    {
      path: 'foods',
      element: (
        <FoodsDependenciesProvider>
          <Outlet />
        </FoodsDependenciesProvider>
      ),
      children: [{ index: true, element: <FoodsPage /> }],
    },
  ],
  navItems: [{ id: 'foods', moduleId: 'foods', get label() { return t.nav.foods; }, to: routes.foods.root(), icon: 'food', order: 70, placement: 'secondary', accent: 'alimentacao' }],
};

export default foodsModule;
