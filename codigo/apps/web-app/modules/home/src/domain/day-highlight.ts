// Entidade placeholder do módulo home. Regras puras; sem React/HTTP/browser (R2).

export interface DayHighlight {
  readonly id: string;
  readonly title: string;
}

/** Ordem de exibição por título (pt-BR). */
export function sortDayHighlights(items: readonly DayHighlight[]): DayHighlight[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
