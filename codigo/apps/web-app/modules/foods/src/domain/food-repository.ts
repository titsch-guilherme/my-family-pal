import type { Food } from './food.ts';

/** Outbound port of the foods module. The HTTP adapter comes when the contract exists in codigo/contratos. */
export interface FoodRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly Food[]>;
}
