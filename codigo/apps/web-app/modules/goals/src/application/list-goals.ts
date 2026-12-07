import { sortGoals, type Goal } from '../domain/goal.ts';
import type { GoalRepository } from '../domain/goal-repository.ts';

export type ListGoals = (options?: { readonly signal?: AbortSignal }) => Promise<readonly Goal[]>;

/** Caso de uso placeholder (03-saude-e-exercicios/capacidades/{objetivos,progresso}). */
export function createListGoals(deps: { readonly repository: GoalRepository }): ListGoals {
  return async (options) => sortGoals(await deps.repository.list(options));
}
