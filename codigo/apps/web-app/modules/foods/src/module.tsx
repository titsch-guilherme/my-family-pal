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
import { AddFoodForMenuPage, AddFoodPage } from './adapters/inbound/ui/diary/AddFoodPage.tsx';
import { DailyFoodsPage } from './adapters/inbound/ui/diary/DailyFoodsPage.tsx';
import { MealDetailPage, NutrientsPage } from './adapters/inbound/ui/diary/DiaryDetailPages.tsx';
import { EditEntryPage } from './adapters/inbound/ui/diary/EditEntryPage.tsx';
import { DiaryPage } from './adapters/inbound/ui/diary/DiaryPage.tsx';
import { MemberScreen } from './adapters/inbound/ui/diary/MemberScreen.tsx';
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
        { path: 'for-menu', element: <AddFoodForMenuPage /> },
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
        { path: 'add', element: <MemberScreen back={routes.diary.root()}><AddFoodPage /></MemberScreen> },
        { path: 'barcode', element: <BarcodePage /> },
        { path: 'quick', element: <MemberScreen back={routes.diary.root()}><QuickCaloriesPage /></MemberScreen> },
        { path: 'nutrients', element: <MemberScreen back={routes.diary.root()}><NutrientsPage /></MemberScreen> },
        { path: 'meal/:meal', element: <MemberScreen back={routes.diary.root()}><MealDetailPage /></MemberScreen> },
        { path: 'entry/:entryId', element: <MemberScreen back={routes.diary.root()}><EditEntryPage /></MemberScreen> },
        { path: 'targets', element: <TargetsPage /> },
        { path: 'targets/edit', element: <MemberScreen back={routes.diary.targets()}><TargetsEditPage /></MemberScreen> },
        { path: 'targets/daily', element: <MemberScreen back={routes.diary.targets()}><DailyFoodsPage /></MemberScreen> },
        { path: 'targets/history', element: <MemberScreen back={routes.diary.targets()}><TargetsHistoryPage /></MemberScreen> },
        { path: 'targets/suggest', element: <MemberScreen back={routes.diary.targets()}><TargetsSuggestPage /></MemberScreen> },
        { path: 'restrictions', element: <RestrictionsPage /> },
        { path: 'restrictions/diet', element: <MemberScreen back={routes.diary.restrictions()}><DietPage /></MemberScreen> },
        { path: 'restrictions/allergies', element: <MemberScreen back={routes.diary.restrictions()}><AllergiesPage /></MemberScreen> },
      ],
    },
  ],
  navItems: [{ id: 'foods', moduleId: 'foods', get label() { return t.nav.foods; }, to: routes.foods.root(), icon: 'food', order: 70, placement: 'secondary', accent: 'alimentacao' }],
};

export default foodsModule;
