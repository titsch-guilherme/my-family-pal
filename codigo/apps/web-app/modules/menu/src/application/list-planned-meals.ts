import { sortPlannedMeals, type PlannedMeal } from '../domain/planned-meal.ts';
import type { PlannedMealRepository } from '../domain/planned-meal-repository.ts';

export type ListPlannedMeals = (options?: { readonly signal?: AbortSignal }) => Promise<readonly PlannedMeal[]>;

/** Caso de uso placeholder (02-alimentacao/capacidades/cardapio-semanal). */
export function createListPlannedMeals(deps: { readonly repository: PlannedMealRepository }): ListPlannedMeals {
  return async (options) => sortPlannedMeals(await deps.repository.list(options));
}
