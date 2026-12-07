import { useQuery } from '@tanstack/react-query';
import { useGoalsUseCases } from '../../../di/goals-dependencies.tsx';

export const goalsQueryKeys = { all: ['goals'] as const, list: ['goals', 'list'] as const };

export function useGoals() {
  const { listGoals } = useGoalsUseCases();
  return useQuery({ queryKey: goalsQueryKeys.list, queryFn: ({ signal }) => listGoals({ signal }) });
}
