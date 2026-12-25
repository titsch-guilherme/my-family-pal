// Exposed as `./Module` (Module Federation). Contract: FeatureModule of @mfp/web-navigation/react.
// Catalog of foods (02-alimentacao/catalogo-de-alimentos): list, detail, create/edit, measures and allergens; and the
// food diary of a member (diario-alimentar), with the macro targets and the dietary restrictions.

import { routes } from '@mfp/web-navigation';
import { SnackbarProvider } from '@mfp/ui';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { AllergensPage } from './adapters/inbound/ui/AllergensPage.tsx';
import { BarcodePage } from './adapters/inbound/ui/BarcodePage.tsx';
import { FoodDetailPage } from './adapters/inbound/ui/FoodDetailPage.tsx';
import { FoodFormPage } from './adapters/inbound/ui/FoodFormPage.tsx';
import { FoodsListPage } from './adapters/inbound/ui/FoodsListPage.tsx';
import { MeasuresPage } from './adapters/inbound/ui/MeasuresPage.tsx';
import { MenuMealsPage } from './adapters/inbound/ui/MenuMealsPage.tsx';
import { AddFoodPage } from './adapters/inbound/ui/diary/AddFoodPage.tsx';
import { DailyFoodsPage } from './adapters/inbound/ui/diary/DailyFoodsPage.tsx';
import { MealDetailPage, NutrientsPage } from './adapters/inbound/ui/diary/DiaryDetailPages.tsx';
import { EditEntryPage } from './adapters/inbound/ui/diary/EditEntryPage.tsx';
import { DiaryPage } from './adapters/inbound/ui/diary/DiaryPage.tsx';
import { QuickCaloriesPage } from './adapters/inbound/ui/diary/QuickCaloriesPage.tsx';
import { AllergiesPage, DietPage, RestrictionsPage } from './adapters/inbound/ui/diary/RestrictionsPages.tsx';
import { TargetsEditPage, TargetsHistoryPage, TargetsPage } from './adapters/inbound/ui/diary/TargetsPages.tsx';
import { TargetsSuggestPage } from './adapters/inbound/ui/diary/TargetsSuggestPage.tsx';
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
        { path: 'barcode', element: <BarcodePage /> },
        { path: ':foodId', element: <FoodDetailPage /> },
        { path: ':foodId/edit', element: <FoodFormPage /> },
        { path: ':foodId/measures', element: <MeasuresPage /> },
        { path: ':foodId/allergens', element: <AllergensPage /> },
        { path: ':foodId/menu', element: <MenuMealsPage /> },
      ],
    },
    {
      path: 'diary',
      element: (
        <SnackbarProvider>
          <FoodsDependenciesProvider>
            <Outlet />
          </FoodsDependenciesProvider>
        </SnackbarProvider>
      ),
      children: [
        { index: true, element: <DiaryPage /> },
        { path: 'add', element: <AddFoodPage /> },
        { path: 'barcode', element: <BarcodePage /> },
        { path: 'quick', element: <QuickCaloriesPage /> },
        { path: 'nutrients', element: <NutrientsPage /> },
        { path: 'meal/:meal', element: <MealDetailPage /> },
        { path: 'entry/:entryId', element: <EditEntryPage /> },
        { path: 'targets', element: <TargetsPage /> },
        { path: 'targets/edit', element: <TargetsEditPage /> },
        { path: 'targets/daily', element: <DailyFoodsPage /> },
        { path: 'targets/history', element: <TargetsHistoryPage /> },
        { path: 'targets/suggest', element: <TargetsSuggestPage /> },
        { path: 'restrictions', element: <RestrictionsPage /> },
        { path: 'restrictions/diet', element: <DietPage /> },
        { path: 'restrictions/allergies', element: <AllergiesPage /> },
      ],
    },
  ],
  navItems: [{ id: 'foods', moduleId: 'foods', get label() { return t.nav.foods; }, to: routes.foods.root(), icon: 'food', order: 70, placement: 'secondary', accent: 'alimentacao' }],
};

export default foodsModule;
