import { sortRecipes, type Recipe } from '../domain/recipe.ts';
import type { RecipeRepository } from '../domain/recipe-repository.ts';

export type ListRecipes = (options?: { readonly signal?: AbortSignal }) => Promise<readonly Recipe[]>;

/** Caso de uso placeholder (02-alimentacao/capacidades/catalogo-de-receitas). */
export function createListRecipes(deps: { readonly repository: RecipeRepository }): ListRecipes {
  return async (options) => sortRecipes(await deps.repository.list(options));
}
