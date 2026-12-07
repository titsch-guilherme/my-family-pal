import { sortFoods, type Food } from '../domain/food.ts';
import type { FoodRepository } from '../domain/food-repository.ts';

export type ListFoods = (options?: { readonly signal?: AbortSignal }) => Promise<readonly Food[]>;

/** Caso de uso placeholder (02-alimentacao/capacidades/{catalogo-de-alimentos,macros-por-membro}). */
export function createListFoods(deps: { readonly repository: FoodRepository }): ListFoods {
  return async (options) => sortFoods(await deps.repository.list(options));
}
