// Adaptador fake (dev local, standalone e testes). Dados fictícios.

import type { Workout } from '../../domain/workout.ts';
import type { WorkoutRepository } from '../../domain/workout-repository.ts';

export const SAMPLE_WORKOUTS: readonly Workout[] = [
  { id: 'workouts-1', title: 'Caminhada leve' },
  { id: 'workouts-2', title: 'Funcional 30 min' },
  { id: 'workouts-3', title: 'Alongamento' },
];

export function createFakeWorkoutRepository(items: readonly Workout[] = SAMPLE_WORKOUTS): WorkoutRepository {
  return { list: async () => items };
}
