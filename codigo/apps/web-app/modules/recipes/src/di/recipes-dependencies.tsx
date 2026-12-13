// Composition of the recipes module. While there is no HTTP contract, it always uses the fake adapter.

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeRecipeRepository } from '../adapters/outbound/fake-recipe-repository.ts';
import { createListRecipes, type ListRecipes } from '../application/list-recipes.ts';
import type { RecipeRepository } from '../domain/recipe-repository.ts';

export interface RecipesUseCases {
  readonly listRecipes: ListRecipes;
}

const RecipesContext = createContext<RecipesUseCases | null>(null);

export function RecipesDependenciesProvider(props: { readonly repository?: RecipeRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listRecipes: createListRecipes({ repository: repository ?? createFakeRecipeRepository() }) }), [repository]);
  return <RecipesContext.Provider value={useCases}>{props.children}</RecipesContext.Provider>;
}

export function useRecipesUseCases(): RecipesUseCases {
  const value = useContext(RecipesContext);
  if (!value) throw new Error('RecipesDependenciesProvider ausente');
  return value;
}
