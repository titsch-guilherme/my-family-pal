// Entidade placeholder do módulo menu. Regras puras; sem React/HTTP/browser (R2).

export interface PlannedMeal {
  readonly id: string;
  readonly title: string;
}

/** Ordem de exibição por título (pt-BR). */
export function sortPlannedMeals(items: readonly PlannedMeal[]): PlannedMeal[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
