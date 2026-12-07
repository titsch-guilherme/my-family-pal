// Adaptador fake (dev local, standalone e testes). Dados fictícios.

import type { DayHighlight } from '../../domain/day-highlight.ts';
import type { DayHighlightRepository } from '../../domain/day-highlight-repository.ts';

export const SAMPLE_DAY_HIGHLIGHTS: readonly DayHighlight[] = [
  { id: 'home-1', title: 'Almoço: arroz, feijão e salada' },
  { id: 'home-2', title: 'Treino de 30 min às 18h' },
  { id: 'home-3', title: 'Meta da semana: 3 de 4 treinos' },
];

export function createFakeDayHighlightRepository(items: readonly DayHighlight[] = SAMPLE_DAY_HIGHLIGHTS): DayHighlightRepository {
  return { list: async () => items };
}
