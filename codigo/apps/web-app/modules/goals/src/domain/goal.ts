// Entidade placeholder do módulo goals. Regras puras; sem React/HTTP/browser (R2).

export interface Goal {
  readonly id: string;
  readonly title: string;
}

/** Ordem de exibição por título (pt-BR). */
export function sortGoals(items: readonly Goal[]): Goal[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
