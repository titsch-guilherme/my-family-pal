import { useQuery } from '@tanstack/react-query';
import { useHomeUseCases } from '../../../di/home-dependencies.tsx';

export const homeQueryKeys = { all: ['home'] as const, list: ['home', 'list'] as const };

export function useDayHighlights() {
  const { listDayHighlights } = useHomeUseCases();
  return useQuery({ queryKey: homeQueryKeys.list, queryFn: ({ signal }) => listDayHighlights({ signal }) });
}
