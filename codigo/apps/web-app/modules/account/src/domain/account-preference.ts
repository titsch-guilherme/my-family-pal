// Entidade placeholder do módulo account. Regras puras; sem React/HTTP/browser (R2).

export interface AccountPreference {
  readonly id: string;
  readonly title: string;
}

/** Ordem de exibição por título (pt-BR). */
export function sortAccountPreferences(items: readonly AccountPreference[]): AccountPreference[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
