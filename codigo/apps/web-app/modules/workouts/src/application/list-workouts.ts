import { sortWorkouts, type Workout } from '../domain/workout.ts';
import type { WorkoutRepository } from '../domain/workout-repository.ts';

export type ListWorkouts = (options?: { readonly signal?: AbortSignal }) => Promise<readonly Workout[]>;

/** Caso de uso placeholder (03-saude-e-exercicios/capacidades/treinos). */
export function createListWorkouts(deps: { readonly repository: WorkoutRepository }): ListWorkouts {
  return async (options) => sortWorkouts(await deps.repository.list(options));
}
