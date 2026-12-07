import type { Recipe } from './recipe.ts';

/** Porta de saída do módulo recipes. O adaptador HTTP entra quando o contrato existir em codigo/contratos. */
export interface RecipeRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly Recipe[]>;
}
