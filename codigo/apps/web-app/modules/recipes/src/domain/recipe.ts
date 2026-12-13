// Placeholder entity of the recipes module. Pure rules; no React/HTTP/browser (R2).

export interface Recipe {
  readonly id: string;
  readonly title: string;
}

/** Display order by title (pt-BR). */
export function sortRecipes(items: readonly Recipe[]): Recipe[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
