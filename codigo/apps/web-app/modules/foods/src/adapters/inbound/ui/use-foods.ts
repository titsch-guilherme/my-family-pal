import { useQuery } from '@tanstack/react-query';
import { useFoodsUseCases } from '../../../di/foods-dependencies.tsx';

export const foodsQueryKeys = { all: ['foods'] as const, list: ['foods', 'list'] as const };

export function useFoods() {
  const { listFoods } = useFoodsUseCases();
  return useQuery({ queryKey: foodsQueryKeys.list, queryFn: ({ signal }) => listFoods({ signal }) });
}
