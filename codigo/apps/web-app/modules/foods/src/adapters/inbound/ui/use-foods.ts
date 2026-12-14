// Screen state of the food catalog over TanStack Query: one query per contract and `useFoodAction` for commands
// (invalidates the module's cache now and once more shortly after, because the read side is eventually consistent).

import { isHttpError } from '@mfp/web-networking';
import { keepPreviousData, useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { useFoodsGateway } from '../../../di/foods-dependencies.tsx';
import type { FoodsContext } from '../../../domain/food.ts';
import { FoodsError } from '../../../domain/foods-gateway.ts';

export const foodsKeys = {
  all: ['foods'] as const,
  context: ['foods', 'context'] as const,
  search: (familyId: string, text: string, category: string) => ['foods', familyId, 'search', text, category] as const,
  food: (familyId: string, foodId: string) => ['foods', familyId, 'food', foodId] as const,
  recipes: (familyId: string, text: string) => ['foods', familyId, 'recipes', text] as const,
  recipe: (familyId: string, recipeId: string) => ['foods', familyId, 'recipe', recipeId] as const,
};

/** Error code of a command or query (problem+json `code`, `network`, or the HTTP status). */
export const errorCode = (error: unknown): string | undefined => {
  if (error instanceof FoodsError) return error.code;
  if (isHttpError(error)) return error.kind === 'http' ? ((error.problem?.code as string | undefined) ?? String(error.status)) : 'network';
  return undefined;
};

export function useFoodsContext() {
  const gateway = useFoodsGateway();
  return useQuery({ queryKey: foodsKeys.context, queryFn: ({ signal }) => gateway.getContext({ signal }), staleTime: 60_000 });
}

/** Text shorter than 2 characters does not search (RF-ALI-ALIMENTO-001 C03): the list stays as without text. */
export const searchText = (text: string) => {
  const clean = text.trim();
  return clean.length >= 2 ? clean : '';
};

/**
 * QRY-SearchFoods page by page (the service returns 25 and a `nextCursor`): the list shows every page loaded so far
 * and "Load more" asks for the next one, with the same text and category.
 */
export function useFoodSearch(context: FoodsContext | null | undefined, text: string, category: string) {
  const gateway = useFoodsGateway();
  const familyId = context?.familyId ?? '';
  const q = searchText(text);
  return useInfiniteQuery({
    queryKey: foodsKeys.search(familyId, q, category),
    queryFn: ({ signal, pageParam }) =>
      gateway.searchFoods(familyId, { ...(q ? { text: q } : {}), ...(category ? { category } : {}), ...(pageParam ? { cursor: pageParam } : {}) }, { signal }),
    initialPageParam: '',
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    select: (data) => ({ items: data.pages.flatMap((page) => page.items) }),
    enabled: !!familyId,
    placeholderData: keepPreviousData,
  });
}

export function useFood(context: FoodsContext | null | undefined, foodId: string) {
  const gateway = useFoodsGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: foodsKeys.food(familyId, foodId),
    queryFn: ({ signal }) => gateway.getFood(familyId, foodId, { signal }),
    enabled: !!familyId && !!foodId,
    retry: (count, error) => errorCode(error) !== 'food-not-found' && count < 2,
  });
}

/** Runs a command, refreshes the catalog and keeps the running/error state of the screen. */
export function useFoodAction() {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [details, setDetails] = useState<readonly string[]>([]);
  const run = useCallback(
    async <T>(action: () => Promise<T>): Promise<T | undefined> => {
      setBusy(true);
      setError(undefined);
      setDetails([]);
      try {
        const result = await action();
        await client.invalidateQueries({ queryKey: foodsKeys.all });
        setTimeout(() => void client.invalidateQueries({ queryKey: foodsKeys.all }), 1500);
        return result;
      } catch (e) {
        setError(errorCode(e) ?? 'network');
        setDetails(e instanceof FoodsError ? e.details : []);
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [client],
  );
  return { run, busy, error, details, setError } as const;
}

/** Family recipes for the search of "Adicionar alimento" (RF-ALI-DIARIO-005 C02): same text as the foods. */
export function useRecipeSearch(context: FoodsContext | null | undefined, text: string) {
  const gateway = useFoodsGateway();
  const familyId = context?.familyId ?? '';
  const q = searchText(text);
  return useQuery({
    queryKey: foodsKeys.recipes(familyId, q),
    queryFn: ({ signal }) => gateway.searchRecipes(familyId, q, { signal }),
    enabled: !!familyId && !!q,
    placeholderData: keepPreviousData,
  });
}

/** One recipe, when the diary is opened from it (`?recipe=`, "Registrar no diário" of the recipe). */
export function useRecipeHit(context: FoodsContext | null | undefined, recipeId: string) {
  const gateway = useFoodsGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: foodsKeys.recipe(familyId, recipeId),
    queryFn: ({ signal }) => gateway.getRecipe(familyId, recipeId, { signal }),
    enabled: !!familyId && !!recipeId,
  });
}
