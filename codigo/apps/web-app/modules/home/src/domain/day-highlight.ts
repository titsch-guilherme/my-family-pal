// Placeholder entity of the home module. Pure rules; no React/HTTP/browser (R2).

export interface DayHighlight {
  readonly id: string;
  readonly title: string;
}

/** Display order by title (pt-BR). */
export function sortDayHighlights(items: readonly DayHighlight[]): DayHighlight[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
