// Entidade placeholder do módulo assistant. Regras puras; sem React/HTTP/browser (R2).

export interface AssistantSuggestion {
  readonly id: string;
  readonly title: string;
}

/** Ordem de exibição por título (pt-BR). */
export function sortAssistantSuggestions(items: readonly AssistantSuggestion[]): AssistantSuggestion[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
