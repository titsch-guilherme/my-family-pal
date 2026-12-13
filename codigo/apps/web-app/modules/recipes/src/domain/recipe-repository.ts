import type { Recipe } from './recipe.ts';

/** Outbound port of the recipes module. The HTTP adapter comes when the contract exists in codigo/contratos. */
export interface RecipeRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly Recipe[]>;
}
