// Placeholder entity of the assistant module. Pure rules; no React/HTTP/browser (R2).

export interface AssistantSuggestion {
  readonly id: string;
  readonly title: string;
}

/** Display order by title (pt-BR). */
export function sortAssistantSuggestions(items: readonly AssistantSuggestion[]): AssistantSuggestion[] {
  return [...items].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
