import type { AssistantSuggestion } from './assistant-suggestion.ts';

/** Porta de saída do módulo assistant. O adaptador HTTP entra quando o contrato existir em codigo/contratos. */
export interface AssistantSuggestionRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly AssistantSuggestion[]>;
}
