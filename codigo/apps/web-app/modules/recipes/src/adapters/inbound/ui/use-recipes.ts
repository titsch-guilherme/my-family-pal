// Screen state of the recipes over TanStack Query: one query per contract and `useRecipeAction` for commands
// (invalidates the module's cache now and once more shortly after, because the read side is eventually consistent).

import { isHttpError } from '@mfp/web-networking';
import { hashKey, keepPreviousData, type QueryKey, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { useRecipesGateway } from '../../../di/recipes-dependencies.tsx';
import type { Meal, RecipesContext } from '../../../domain/recipe.ts';
import { RecipesError } from '../../../domain/recipes-gateway.ts';

export const recipesKeys = {
  all: ['recipes'] as const,
  context: ['recipes', 'context'] as const,
  search: (familyId: string, text: string, meal: string) => ['recipes', familyId, 'search', text, meal] as const,
  recipe: (familyId: string, recipeId: string) => ['recipes', familyId, 'recipe', recipeId] as const,
  appSearch: (familyId: string, text: string) => ['recipes', familyId, 'app-search', text] as const,
  appRecipe: (familyId: string, baseRecipeId: string) => ['recipes', familyId, 'app-recipe', baseRecipeId] as const,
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

/** Waits between reads of a context that has no family yet (the projection catching up with CMD-CreateFamily). */
export const NO_FAMILY_WAITS_MS: readonly number[] = [400, 800, 1_600, 3_200];

/** Reads the context again while it has no family, up to `waits.length` times; then the last answer stands. */
export async function untilFamily<T>(read: () => Promise<T | null>, signal?: AbortSignal, waits: readonly number[] = NO_FAMILY_WAITS_MS): Promise<T | null> {
  let context = await read();
  for (const wait of waits) {
    if (context || signal?.aborted) return context;
    await new Promise((resolve) => setTimeout(resolve, wait));
    context = await read();
  }
  return context;
}

/**
 * The viewer's family. "No family yet" is never kept: the family can be created while this remote is loaded (a new
 * account creates it on the shell's screen and opens the module without reloading), so a missing family is asked again
 * on every mount and the screen waits for that answer instead of showing the stale one. Right after CMD-CreateFamily
 * the context projection may still say "no family" for a moment: the read is tried again a few times before that
 * answer is taken (E2E against dev, 2026-12-18: "Não foi possível carregar" and SearchFoods with an empty familyId).
 */
export function useRecipesContext() {
  const gateway = useRecipesGateway();
  const context = useQuery({
    queryKey: recipesKeys.context,
    queryFn: ({ signal }) => untilFamily(() => gateway.getContext({ signal }), signal),
    staleTime: (query) => (query.state.data ? 60_000 : 0),
    // `meta.household`: the context holds the members, so the family module reads it again after a change in the family
    // (its `settle`); a dependent created in Família shows here without waiting for the 60 s (review of PR 427).
    meta: { household: true },
  });
  return !context.data && context.isFetching ? ({ ...context, isPending: true } as typeof context) : context;
}

/**
 * A screen of one recipe. Nothing else is read without the context, so a context that failed is a failure of the screen and
 * not a recipe still loading; "Tentar de novo" reads the context then, and the recipe otherwise (DIV-2802).
 */
export const firstRead = (context: Read, recipe: Read) => ({
  loading: context.isPending || (!!context.data && recipe.isPending),
  retry: () => void (context.data ? recipe : context).refetch(),
});
type Read = { readonly isPending: boolean; readonly data?: unknown; readonly refetch: () => unknown };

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

/**
 * A recipe or food saved a moment ago may not be readable yet: the read side is eventually consistent (DIV-192, E2E
 * journey 02/02 against dev). Its "not found" is asked again for about 8 s, with the screen loading, before the app
 * says it is gone. Any other "not found" is final at once.
 */
export const FRESH_RETRIES = 6;
const freshRetry = (notFound: string, fresh: boolean) => (count: number, error: unknown) =>
  errorCode(error) === notFound ? fresh && count < FRESH_RETRIES : count < 2;
const freshDelay = (count: number) => Math.min(400 * 2 ** count, 1600);

export function useRecipe(context: RecipesContext | null | undefined, recipeId: string, fresh = false) {
  const gateway = useRecipesGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: recipesKeys.recipe(familyId, recipeId),
    queryFn: ({ signal }) => gateway.getRecipe(familyId, recipeId, { signal }),
    enabled: !!familyId && !!recipeId,
    retry: freshRetry('recipe-not-found', fresh),
    retryDelay: freshDelay,
  });
}

/** RF-ALI-RECEITA-010: the recipes of the app, asked only while the filter "Do app" is on. */
export function useAppRecipes(context: RecipesContext | null | undefined, text: string, enabled: boolean) {
  const gateway = useRecipesGateway();
  const familyId = context?.familyId ?? '';
  const q = searchText(text);
  return useQuery({
    queryKey: recipesKeys.appSearch(familyId, q),
    queryFn: ({ signal }) => gateway.searchAppRecipes(familyId, q ? { text: q } : {}, { signal }),
    enabled: enabled && !!familyId,
    placeholderData: keepPreviousData,
  });
}

export function useAppRecipe(context: RecipesContext | null | undefined, baseRecipeId: string) {
  const gateway = useRecipesGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: recipesKeys.appRecipe(familyId, baseRecipeId),
    queryFn: ({ signal }) => gateway.getAppRecipe(familyId, baseRecipeId, { signal }),
    enabled: !!familyId && !!baseRecipeId,
    retry: freshRetry('base-recipe-not-found', false),
    retryDelay: freshDelay,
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
    // Asked again every time the search opens: a food registered in the middle of the recipe must show up (DIV-197).
    staleTime: 0,
  });
}

export function useFood(context: RecipesContext | null | undefined, foodId: string, fresh = false) {
  const gateway = useRecipesGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: recipesKeys.food(familyId, foodId),
    queryFn: ({ signal }) => gateway.getFood(familyId, foodId, { signal }),
    enabled: !!familyId && !!foodId,
    retry: freshRetry('food-not-found', fresh),
    retryDelay: freshDelay,
  });
}

/** Runs a command, refreshes the module's queries and keeps the running/error state of the screen. */
export function useRecipeAction() {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const run = useCallback(
    async <T>(action: () => Promise<T>, gone?: QueryKey): Promise<{ ok: true; value: T } | { ok: false }> => {
      setBusy(true);
      setError(undefined);
      try {
        const value = await action();
        // What was just deleted is only marked stale: read again with its version (ADR-0078), the service answers "not
        // found", and the screen, still open, would show it or keep retrying before it leaves.
        if (gone) await client.invalidateQueries({ queryKey: gone, exact: true, refetchType: 'none' });
        await client.invalidateQueries({ queryKey: recipesKeys.all, ...(gone ? { predicate: (q) => hashKey(q.queryKey) !== hashKey(gone) } : {}) });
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
