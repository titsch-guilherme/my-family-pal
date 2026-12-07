// Adaptador fake (dev local, standalone e testes). Dados fictícios.

import type { Food } from '../../domain/food.ts';
import type { FoodRepository } from '../../domain/food-repository.ts';

export const SAMPLE_FOODS: readonly Food[] = [
  { id: 'foods-1', title: 'Banana' },
  { id: 'foods-2', title: 'Arroz integral' },
  { id: 'foods-3', title: 'Ovo cozido' },
];

export function createFakeFoodRepository(items: readonly Food[] = SAMPLE_FOODS): FoodRepository {
  return { list: async () => items };
}
