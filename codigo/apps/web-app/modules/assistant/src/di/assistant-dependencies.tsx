// Composition of the assistant module. While there is no HTTP contract, it always uses the fake adapter.

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeAssistantSuggestionRepository } from '../adapters/outbound/fake-assistant-suggestion-repository.ts';
import { createListAssistantSuggestions, type ListAssistantSuggestions } from '../application/list-assistant-suggestions.ts';
import type { AssistantSuggestionRepository } from '../domain/assistant-suggestion-repository.ts';

export interface AssistantUseCases {
  readonly listAssistantSuggestions: ListAssistantSuggestions;
}

const AssistantContext = createContext<AssistantUseCases | null>(null);

export function AssistantDependenciesProvider(props: { readonly repository?: AssistantSuggestionRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listAssistantSuggestions: createListAssistantSuggestions({ repository: repository ?? createFakeAssistantSuggestionRepository() }) }), [repository]);
  return <AssistantContext.Provider value={useCases}>{props.children}</AssistantContext.Provider>;
}

export function useAssistantUseCases(): AssistantUseCases {
  const value = useContext(AssistantContext);
  if (!value) throw new Error('AssistantDependenciesProvider ausente');
  return value;
}
