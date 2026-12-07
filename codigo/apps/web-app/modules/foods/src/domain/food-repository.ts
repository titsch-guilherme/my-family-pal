import type { Food } from './food.ts';

/** Porta de saída do módulo foods. O adaptador HTTP entra quando o contrato existir em codigo/contratos. */
export interface FoodRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly Food[]>;
}
