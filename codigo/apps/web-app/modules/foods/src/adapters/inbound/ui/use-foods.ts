// Screen state of the food catalog over TanStack Query: one query per contract and `useFoodAction` for commands
// (invalidates the module's cache now and once more shortly after, because the read side is eventually consistent).

import { isHttpError } from '@mfp/web-networking';
import { hashKey, keepPreviousData, type QueryKey, useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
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

/** Waits between reads of a context that has no family yet (the projection catching up with CMD-CreateFamily). */
export const NO_FAMILY_WAITS_MS: readonly number[] = [400, 800, 1_600, 3_200];

const NO_MEMBERS_RETRY_MS = 3_000;
const membersRead = (context: FoodsContext | null | undefined) => !!context?.members && !context.membersStale;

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
export function useFoodsContext() {
  const gateway = useFoodsGateway();
  const context = useQuery({
    queryKey: foodsKeys.context,
    queryFn: ({ signal }) => untilFamily(() => gateway.getContext({ signal }), signal),
    staleTime: (query) => (membersRead(query.state.data) ? 60_000 : 0),
    // The member list, or the whole new read, failed (a 429, for example): asked again until it comes (DIV-2123).
    refetchInterval: (query) => (query.state.data && (query.state.status === 'error' || !membersRead(query.state.data)) ? NO_MEMBERS_RETRY_MS : false),
    // `meta.household`: the context holds the members, so the family module reads it again after a change in the family
    // (its `settle`); a dependent created in Família shows here without waiting for the 60 s (review of PR 427).
    meta: { household: true },
  });
  return !context.data && context.isFetching ? ({ ...context, isPending: true } as typeof context) : context;
}

/**
 * A screen of one food. Nothing else is read without the context, so a context that failed is a failure of the screen and
 * not a food still loading; "Tentar de novo" reads the context then, and the food otherwise (DIV-2802).
 */
export const firstRead = (context: Read, food: Read) => ({
  loading: context.isPending || (!!context.data && food.isPending),
  retry: () => void (context.data ? food : context).refetch(),
});
type Read = { readonly isPending: boolean; readonly data?: unknown; readonly refetch: () => unknown };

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
    async <T>(action: () => Promise<T>, gone?: QueryKey): Promise<T | undefined> => {
      setBusy(true);
      setError(undefined);
      setDetails([]);
      try {
        const result = await action();
        // What was just deleted is only marked stale: read again with its version (ADR-0078), the service answers "not
        // found", and the screen, still open, would show it or keep retrying before it leaves.
        if (gone) await client.invalidateQueries({ queryKey: gone, exact: true, refetchType: 'none' });
        await client.invalidateQueries({ queryKey: foodsKeys.all, ...(gone ? { predicate: (q) => hashKey(q.queryKey) !== hashKey(gone) } : {}) });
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
