import { sortDayHighlights, type DayHighlight } from '../domain/day-highlight.ts';
import type { DayHighlightRepository } from '../domain/day-highlight-repository.ts';

export type ListDayHighlights = (options?: { readonly signal?: AbortSignal }) => Promise<readonly DayHighlight[]>;

/** Caso de uso placeholder (05-design/_arquivo/0-prototipo-inicial (Main)). */
export function createListDayHighlights(deps: { readonly repository: DayHighlightRepository }): ListDayHighlights {
  return async (options) => sortDayHighlights(await deps.repository.list(options));
}
