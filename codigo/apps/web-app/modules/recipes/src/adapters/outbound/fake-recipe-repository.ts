// Adaptador fake (dev local, standalone e testes). Dados fictícios.

import type { Recipe } from '../../domain/recipe.ts';
import type { RecipeRepository } from '../../domain/recipe-repository.ts';

export const SAMPLE_RECIPES: readonly Recipe[] = [
  { id: 'recipes-1', title: 'Panqueca de banana' },
  { id: 'recipes-2', title: 'Escondidinho de frango' },
  { id: 'recipes-3', title: 'Salada de grão-de-bico' },
];

export function createFakeRecipeRepository(items: readonly Recipe[] = SAMPLE_RECIPES): RecipeRepository {
  return { list: async () => items };
}
