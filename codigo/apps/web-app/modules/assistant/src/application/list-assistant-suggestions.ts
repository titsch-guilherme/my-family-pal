import { sortAssistantSuggestions, type AssistantSuggestion } from '../domain/assistant-suggestion.ts';
import type { AssistantSuggestionRepository } from '../domain/assistant-suggestion-repository.ts';

export type ListAssistantSuggestions = (options?: { readonly signal?: AbortSignal }) => Promise<readonly AssistantSuggestion[]>;

/** Caso de uso placeholder (04-assistente-ia/capacidades/*). */
export function createListAssistantSuggestions(deps: { readonly repository: AssistantSuggestionRepository }): ListAssistantSuggestions {
  return async (options) => sortAssistantSuggestions(await deps.repository.list(options));
}
