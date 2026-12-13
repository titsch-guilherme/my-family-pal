// Placeholder entity of the foods module. Pure rules; no React/HTTP/browser (R2).

export interface Food {
  readonly id: string;
  readonly title: string;
}

/** Display order by title (pt-BR). */
export function sortFoods(items: readonly Food[]): Food[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
