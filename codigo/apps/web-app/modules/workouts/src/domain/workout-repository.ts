import type { Workout } from './workout.ts';

/** Porta de saída do módulo workouts. O adaptador HTTP entra quando o contrato existir em codigo/contratos. */
export interface WorkoutRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly Workout[]>;
}
