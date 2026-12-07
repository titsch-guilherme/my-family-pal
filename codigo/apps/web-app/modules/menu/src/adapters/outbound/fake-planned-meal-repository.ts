// Adaptador fake (dev local, standalone e testes). Dados fictícios.

import type { PlannedMeal } from '../../domain/planned-meal.ts';
import type { PlannedMealRepository } from '../../domain/planned-meal-repository.ts';

export const SAMPLE_PLANNED_MEALS: readonly PlannedMeal[] = [
  { id: 'menu-1', title: 'Segunda — almoço' },
  { id: 'menu-2', title: 'Segunda — jantar' },
  { id: 'menu-3', title: 'Terça — almoço' },
];

export function createFakePlannedMealRepository(items: readonly PlannedMeal[] = SAMPLE_PLANNED_MEALS): PlannedMealRepository {
  return { list: async () => items };
}
