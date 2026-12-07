// Entidade placeholder do módulo recipes. Regras puras; sem React/HTTP/browser (R2).

export interface Recipe {
  readonly id: string;
  readonly title: string;
}

/** Ordem de exibição por título (pt-BR). */
export function sortRecipes(items: readonly Recipe[]): Recipe[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
