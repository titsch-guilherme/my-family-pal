import type { PlannedMeal } from './planned-meal.ts';

/** Outbound port of the menu module. The HTTP adapter comes when the contract exists in codigo/contratos. */
export interface PlannedMealRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly PlannedMeal[]>;
}
