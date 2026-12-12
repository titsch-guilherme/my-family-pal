// Exposto como `./Module` (Module Federation). Contrato: FeatureModule de @mfp/web-navigation/react.

import { routes } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { Outlet } from 'react-router';
import { RecipesPage } from './adapters/inbound/ui/RecipesPage.tsx';
import { RecipesDependenciesProvider } from './di/recipes-dependencies.tsx';
import { t } from './adapters/inbound/ui/texts.ts';

const recipesModule: FeatureModule<'recipes'> = {
  id: 'recipes',
  get title() {
    return t.nav.recipes;
  },
  routes: [
    {
      path: 'recipes',
      element: (
        <RecipesDependenciesProvider>
          <Outlet />
        </RecipesDependenciesProvider>
      ),
      children: [{ index: true, element: <RecipesPage /> }],
    },
  ],
  navItems: [{ id: 'recipes', moduleId: 'recipes', get label() { return t.nav.recipes; }, to: routes.recipes.root(), icon: 'recipe', order: 60, placement: 'secondary', accent: 'alimentacao' }],
};

export default recipesModule;
