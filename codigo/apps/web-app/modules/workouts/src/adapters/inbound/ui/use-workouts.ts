import { useQuery } from '@tanstack/react-query';
import { useWorkoutsUseCases } from '../../../di/workouts-dependencies.tsx';

export const workoutsQueryKeys = { all: ['workouts'] as const, list: ['workouts', 'list'] as const };

export function useWorkouts() {
  const { listWorkouts } = useWorkoutsUseCases();
  return useQuery({ queryKey: workoutsQueryKeys.list, queryFn: ({ signal }) => listWorkouts({ signal }) });
}
