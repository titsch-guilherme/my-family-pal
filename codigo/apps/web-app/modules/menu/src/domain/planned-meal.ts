// Placeholder entity of the menu module. Pure rules; no React/HTTP/browser (R2).

export interface PlannedMeal {
  readonly id: string;
  readonly title: string;
}

/** Display order by title (pt-BR). */
export function sortPlannedMeals(items: readonly PlannedMeal[]): PlannedMeal[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
