// Composition of the recipes module. While there is no HTTP contract: the fake adapter in the local build, an empty
// repository in the dev and prod artifacts (ADR-0067).

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createListRecipes, type ListRecipes } from '../application/list-recipes.ts';
import type { RecipeRepository } from '../domain/recipe-repository.ts';
import { localRepository } from './local-adapters.local.ts';

/** No HTTP contract yet: outside the local build the module shows its empty state (ADR-0067). */
const EMPTY: RecipeRepository = { list: async () => [] };

export interface RecipesUseCases {
  readonly listRecipes: ListRecipes;
}

const RecipesContext = createContext<RecipesUseCases | null>(null);

export function RecipesDependenciesProvider(props: { readonly repository?: RecipeRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listRecipes: createListRecipes({ repository: repository ?? localRepository?.() ?? EMPTY }) }), [repository]);
  return <RecipesContext.Provider value={useCases}>{props.children}</RecipesContext.Provider>;
}

export function useRecipesUseCases(): RecipesUseCases {
  const value = useContext(RecipesContext);
  if (!value) throw new Error('RecipesDependenciesProvider ausente');
  return value;
}
