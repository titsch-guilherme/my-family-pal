import type { AssistantSuggestion } from './assistant-suggestion.ts';

/** Outbound port of the assistant module. The HTTP adapter comes when the contract exists in codigo/contratos. */
export interface AssistantSuggestionRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly AssistantSuggestion[]>;
}
