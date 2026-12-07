import { useQuery } from '@tanstack/react-query';
import { useRecipesUseCases } from '../../../di/recipes-dependencies.tsx';

export const recipesQueryKeys = { all: ['recipes'] as const, list: ['recipes', 'list'] as const };

export function useRecipes() {
  const { listRecipes } = useRecipesUseCases();
  return useQuery({ queryKey: recipesQueryKeys.list, queryFn: ({ signal }) => listRecipes({ signal }) });
}
