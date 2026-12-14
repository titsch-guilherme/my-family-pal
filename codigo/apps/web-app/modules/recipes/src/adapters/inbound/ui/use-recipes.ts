// Screen state of the recipes over TanStack Query: one query per contract and `useRecipeAction` for commands
// (invalidates the module's cache now and once more shortly after, because the read side is eventually consistent).

import { isHttpError } from '@mfp/web-networking';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { useRecipesGateway } from '../../../di/recipes-dependencies.tsx';
import type { Meal, RecipesContext } from '../../../domain/recipe.ts';
import { RecipesError } from '../../../domain/recipes-gateway.ts';

export const recipesKeys = {
  all: ['recipes'] as const,
  context: ['recipes', 'context'] as const,
  search: (familyId: string, text: string, meal: string) => ['recipes', familyId, 'search', text, meal] as const,
  recipe: (familyId: string, recipeId: string) => ['recipes', familyId, 'recipe', recipeId] as const,
  favorites: (familyId: string, memberId: string) => ['recipes', familyId, 'favorites', memberId] as const,
  restrictions: (familyId: string, memberId: string) => ['recipes', familyId, 'restrictions', memberId] as const,
  foods: (familyId: string, text: string) => ['recipes', familyId, 'foods', text] as const,
  food: (familyId: string, foodId: string) => ['recipes', familyId, 'food', foodId] as const,
};

export const errorCode = (error: unknown): string | undefined => {
  if (error instanceof RecipesError) return error.code;
  if (isHttpError(error)) return error.kind === 'http' ? ((error.problem?.code as string | undefined) ?? String(error.status)) : 'network';
  return undefined;
};

export function useRecipesContext() {
  const gateway = useRecipesGateway();
  return useQuery({ queryKey: recipesKeys.context, queryFn: ({ signal }) => gateway.getContext({ signal }), staleTime: 60_000 });
}

/** RN-ALI-RECEITA-008: search ignores case and accents; one character does not search yet. */
export const searchText = (text: string) => (text.trim().length >= 2 ? text.trim() : '');

export function useRecipeSearch(context: RecipesContext | null | undefined, text: string, meal: Meal | '') {
  const gateway = useRecipesGateway();
  const familyId = context?.familyId ?? '';
  const q = searchText(text);
  return useQuery({
    queryKey: recipesKeys.search(familyId, q, meal),
    queryFn: ({ signal }) => gateway.searchRecipes(familyId, { ...(q ? { text: q } : {}), ...(meal ? { meal } : {}) }, { signal }),
    enabled: !!familyId,
    placeholderData: keepPreviousData,
  });
}

export function useRecipe(context: RecipesContext | null | undefined, recipeId: string) {
  const gateway = useRecipesGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: recipesKeys.recipe(familyId, recipeId),
    queryFn: ({ signal }) => gateway.getRecipe(familyId, recipeId, { signal }),
    enabled: !!familyId && !!recipeId,
    retry: (count, error) => errorCode(error) !== 'recipe-not-found' && count < 2,
  });
}

export function useFavoriteRecipes(context: RecipesContext | null | undefined) {
  const gateway = useRecipesGateway();
  const familyId = context?.familyId ?? '';
  const memberId = context?.memberId ?? '';
  return useQuery({
    queryKey: recipesKeys.favorites(familyId, memberId),
    queryFn: ({ signal }) => gateway.listFavoriteRecipes(familyId, memberId, { signal }),
    enabled: !!familyId && !!memberId,
  });
}

/** The user's own restrictions: the warnings speak of the member in focus (RN-ALI-RESTRICAO-006). */
export function useMyRestrictions(context: RecipesContext | null | undefined) {
  const gateway = useRecipesGateway();
  const familyId = context?.familyId ?? '';
  const memberId = context?.memberId ?? '';
  return useQuery({
    queryKey: recipesKeys.restrictions(familyId, memberId),
    queryFn: ({ signal }) => gateway.getDietaryRestrictions(familyId, memberId, { signal }),
    enabled: !!familyId && !!memberId,
  });
}

export function useFoodSearch(context: RecipesContext | null | undefined, text: string) {
  const gateway = useRecipesGateway();
  const familyId = context?.familyId ?? '';
  const q = searchText(text);
  return useQuery({
    queryKey: recipesKeys.foods(familyId, q),
    queryFn: ({ signal }) => gateway.searchFoods(familyId, q, { signal }),
    enabled: !!familyId && !!q,
    placeholderData: keepPreviousData,
  });
}

export function useFood(context: RecipesContext | null | undefined, foodId: string) {
  const gateway = useRecipesGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: recipesKeys.food(familyId, foodId),
    queryFn: ({ signal }) => gateway.getFood(familyId, foodId, { signal }),
    enabled: !!familyId && !!foodId,
  });
}

/** Runs a command, refreshes the module's queries and keeps the running/error state of the screen. */
export function useRecipeAction() {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const run = useCallback(
    async <T>(action: () => Promise<T>): Promise<{ ok: true; value: T } | { ok: false }> => {
      setBusy(true);
      setError(undefined);
      try {
        const value = await action();
        await client.invalidateQueries({ queryKey: recipesKeys.all });
        setTimeout(() => void client.invalidateQueries({ queryKey: recipesKeys.all }), 1500);
        return { ok: true, value };
      } catch (e) {
        setError(errorCode(e) ?? 'network');
        return { ok: false };
      } finally {
        setBusy(false);
      }
    },
    [client],
  );
  return { run, busy, error, setError } as const;
}
