// Exposed as `./Module` (Module Federation). Contract: FeatureModule of @mfp/web-navigation/react.
// Catalog of foods (02-alimentacao/catalogo-de-alimentos): list, detail, create/edit, measures and allergens.

import { routes } from '@mfp/web-navigation';
import { SnackbarProvider } from '@mfp/ui';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { AllergensPage } from './adapters/inbound/ui/AllergensPage.tsx';
import { FoodDetailPage } from './adapters/inbound/ui/FoodDetailPage.tsx';
import { FoodFormPage } from './adapters/inbound/ui/FoodFormPage.tsx';
import { FoodsListPage } from './adapters/inbound/ui/FoodsListPage.tsx';
import { MeasuresPage } from './adapters/inbound/ui/MeasuresPage.tsx';
import { t } from './adapters/inbound/ui/texts.ts';
import { FoodsDependenciesProvider } from './di/foods-dependencies.tsx';

const foodsModule: FeatureModule<'foods'> = {
  id: 'foods',
  get title() {
    return t.nav.foods;
  },
  routes: [
    {
      path: 'foods',
      element: (
        <SnackbarProvider>
          <FoodsDependenciesProvider>
            <Outlet />
          </FoodsDependenciesProvider>
        </SnackbarProvider>
      ),
      children: [
        { index: true, element: <FoodsListPage /> },
        { path: 'new', element: <FoodFormPage /> },
        { path: ':foodId', element: <FoodDetailPage /> },
        { path: ':foodId/edit', element: <FoodFormPage /> },
        { path: ':foodId/measures', element: <MeasuresPage /> },
        { path: ':foodId/allergens', element: <AllergensPage /> },
      ],
    },
  ],
  navItems: [{ id: 'foods', moduleId: 'foods', get label() { return t.nav.foods; }, to: routes.foods.root(), icon: 'food', order: 70, placement: 'secondary', accent: 'alimentacao' }],
};

export default foodsModule;
