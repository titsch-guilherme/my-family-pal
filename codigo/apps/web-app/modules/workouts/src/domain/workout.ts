// Entidade placeholder do módulo workouts. Regras puras; sem React/HTTP/browser (R2).

export interface Workout {
  readonly id: string;
  readonly title: string;
}

/** Ordem de exibição por título (pt-BR). */
export function sortWorkouts(items: readonly Workout[]): Workout[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
