import { useQuery } from '@tanstack/react-query';
import { useAssistantUseCases } from '../../../di/assistant-dependencies.tsx';

export const assistantQueryKeys = { all: ['assistant'] as const, list: ['assistant', 'list'] as const };

export function useAssistantSuggestions() {
  const { listAssistantSuggestions } = useAssistantUseCases();
  return useQuery({ queryKey: assistantQueryKeys.list, queryFn: ({ signal }) => listAssistantSuggestions({ signal }) });
}
