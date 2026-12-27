// Exposed as `./Module` (Module Federation). Contract: FeatureModule from @mfp/web-navigation/react.
// Catalog of recipes of the family (02-alimentacao/catalogo-de-receitas): list, detail, create and edit.

import { SnackbarProvider } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { AppRecipePage } from './adapters/inbound/ui/AppRecipePage.tsx';
import { RecipeDetailPage } from './adapters/inbound/ui/RecipeDetailPage.tsx';
import { RecipeFormPage } from './adapters/inbound/ui/RecipeFormPage.tsx';
import { RecipesListPage } from './adapters/inbound/ui/RecipesListPage.tsx';
import { t } from './adapters/inbound/ui/texts.ts';
import { RecipesDependenciesProvider } from './di/recipes-dependencies.tsx';

const recipesModule: FeatureModule<'recipes'> = {
  id: 'recipes',
  get title() {
    return t.nav.recipes;
  },
  routes: [
    {
      path: 'recipes',
      element: (
        <SnackbarProvider>
          <RecipesDependenciesProvider>
            <Outlet />
          </RecipesDependenciesProvider>
        </SnackbarProvider>
      ),
      children: [
        { index: true, element: <RecipesListPage /> },
        { path: 'new', element: <RecipeFormPage /> },
        { path: 'app/:baseRecipeId', element: <AppRecipePage /> },
        { path: ':recipeId', element: <RecipeDetailPage /> },
        { path: ':recipeId/edit', element: <RecipeFormPage /> },
      ],
    },
  ],
  navItems: [{ id: 'recipes', moduleId: 'recipes', get label() { return t.nav.recipes; }, to: routes.recipes.root(), icon: 'recipe', order: 60, placement: 'secondary', accent: 'alimentacao' }],
};

export default recipesModule;
