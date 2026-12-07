// Adaptador fake (dev local, standalone e testes). Dados fictícios.

import type { AssistantSuggestion } from '../../domain/assistant-suggestion.ts';
import type { AssistantSuggestionRepository } from '../../domain/assistant-suggestion-repository.ts';

export const SAMPLE_ASSISTANT_SUGGESTIONS: readonly AssistantSuggestion[] = [
  { id: 'assistant-1', title: 'Monte o cardápio da semana' },
  { id: 'assistant-2', title: 'Registre o treino de hoje' },
  { id: 'assistant-3', title: 'Quais receitas usam banana?' },
];

export function createFakeAssistantSuggestionRepository(items: readonly AssistantSuggestion[] = SAMPLE_ASSISTANT_SUGGESTIONS): AssistantSuggestionRepository {
  return { list: async () => items };
}
