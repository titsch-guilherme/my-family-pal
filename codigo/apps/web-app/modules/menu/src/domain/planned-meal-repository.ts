import type { PlannedMeal } from './planned-meal.ts';

/** Porta de saída do módulo menu. O adaptador HTTP entra quando o contrato existir em codigo/contratos. */
export interface PlannedMealRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly PlannedMeal[]>;
}
