// Adaptador fake (dev local, standalone e testes). Dados fictícios.

import type { Goal } from '../../domain/goal.ts';
import type { GoalRepository } from '../../domain/goal-repository.ts';

export const SAMPLE_GOALS: readonly Goal[] = [
  { id: 'goals-1', title: 'Treinar 4x por semana' },
  { id: 'goals-2', title: 'Beber 2 L de água por dia' },
];

export function createFakeGoalRepository(items: readonly Goal[] = SAMPLE_GOALS): GoalRepository {
  return { list: async () => items };
}
