import { useQuery } from '@tanstack/react-query';
import { useMenuUseCases } from '../../../di/menu-dependencies.tsx';

export const menuQueryKeys = { all: ['menu'] as const, list: ['menu', 'list'] as const };

export function usePlannedMeals() {
  const { listPlannedMeals } = useMenuUseCases();
  return useQuery({ queryKey: menuQueryKeys.list, queryFn: ({ signal }) => listPlannedMeals({ signal }) });
}
