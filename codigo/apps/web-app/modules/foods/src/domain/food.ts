// Entidade placeholder do módulo foods. Regras puras; sem React/HTTP/browser (R2).

export interface Food {
  readonly id: string;
  readonly title: string;
}

/** Ordem de exibição por título (pt-BR). */
export function sortFoods(items: readonly Food[]): Food[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
