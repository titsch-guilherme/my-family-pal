import type { Goal } from './goal.ts';

/** Porta de saída do módulo goals. O adaptador HTTP entra quando o contrato existir em codigo/contratos. */
export interface GoalRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly Goal[]>;
}
