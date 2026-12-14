// Composition of the assistant module. While there is no HTTP contract: the fake adapter in the local build, an empty
// repository in the dev and prod artifacts (ADR-0067).

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createListAssistantSuggestions, type ListAssistantSuggestions } from '../application/list-assistant-suggestions.ts';
import type { AssistantSuggestionRepository } from '../domain/assistant-suggestion-repository.ts';
import { localRepository } from './local-adapters.local.ts';

/** No HTTP contract yet: outside the local build the module shows its empty state (ADR-0067). */
const EMPTY: AssistantSuggestionRepository = { list: async () => [] };

export interface AssistantUseCases {
  readonly listAssistantSuggestions: ListAssistantSuggestions;
}

const AssistantContext = createContext<AssistantUseCases | null>(null);

export function AssistantDependenciesProvider(props: { readonly repository?: AssistantSuggestionRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listAssistantSuggestions: createListAssistantSuggestions({ repository: repository ?? localRepository?.() ?? EMPTY }) }), [repository]);
  return <AssistantContext.Provider value={useCases}>{props.children}</AssistantContext.Provider>;
}

export function useAssistantUseCases(): AssistantUseCases {
  const value = useContext(AssistantContext);
  if (!value) throw new Error('AssistantDependenciesProvider ausente');
  return value;
}
