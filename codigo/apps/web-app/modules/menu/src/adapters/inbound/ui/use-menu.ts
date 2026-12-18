// Screen state of the menu over TanStack Query: one query per contract and `useMenuAction` for commands (invalidates
// the module's cache now and once more shortly after, because the read side is eventually consistent).

import { isHttpError } from '@mfp/web-networking';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useMenuGateway, useNow } from '../../../di/menu-dependencies.tsx';
import { isDate, localDate, mondayOf, type MenuContext } from '../../../domain/menu.ts';
import { MenuError } from '../../../domain/menu-gateway.ts';

export const menuKeys = {
  all: ['menu'] as const,
  context: ['menu', 'context'] as const,
  week: (familyId: string, weekStart: string) => ['menu', familyId, 'week', weekStart] as const,
  recipes: (familyId: string) => ['menu', familyId, 'recipes'] as const,
  recipe: (familyId: string, recipeId: string) => ['menu', familyId, 'recipe', recipeId] as const,
  restrictions: (familyId: string, memberId: string) => ['menu', familyId, 'restrictions', memberId] as const,
};

export const errorCode = (error: unknown): string | undefined => {
  if (error instanceof MenuError) return error.code;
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
export function useMenuContext() {
  const gateway = useMenuGateway();
  const context = useQuery({
    queryKey: menuKeys.context,
    queryFn: ({ signal }) => untilFamily(() => gateway.getContext({ signal }), signal),
    staleTime: (query) => (query.state.data ? 60_000 : 0),
  });
  return !context.data && context.isFetching ? ({ ...context, isPending: true } as typeof context) : context;
}

/** Today (client's local date), the week in the URL (`?week=`, a Monday) and the day (`?day=`). */
export function useWeekParams() {
  const [params, setParams] = useSearchParams();
  const today = localDate(useNow()());
  const rawWeek = params.get('week');
  const weekStart = isDate(rawWeek) ? mondayOf(rawWeek) : mondayOf(today);
  const rawDay = params.get('day');
  const day = isDate(rawDay) && mondayOf(rawDay) === weekStart ? rawDay : mondayOf(today) === weekStart ? today : weekStart;
  return { today, weekStart, day, params, setParams } as const;
}

export function useWeeklyMenu(context: MenuContext | null | undefined, weekStart: string) {
  const gateway = useMenuGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({ queryKey: menuKeys.week(familyId, weekStart), queryFn: ({ signal }) => gateway.getWeeklyMenu(familyId, weekStart, { signal }), enabled: !!familyId });
}

export function useRecipeOptions(context: MenuContext | null | undefined, enabled = true) {
  const gateway = useMenuGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({ queryKey: menuKeys.recipes(familyId), queryFn: ({ signal }) => gateway.listRecipes(familyId, { signal }), enabled: !!familyId && enabled, staleTime: 60_000 });
}

export function useRecipeInfo(context: MenuContext | null | undefined, recipeId: string | undefined) {
  const gateway = useMenuGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({ queryKey: menuKeys.recipe(familyId, recipeId ?? ''), queryFn: ({ signal }) => gateway.getRecipe(familyId, recipeId!, { signal }), enabled: !!familyId && !!recipeId });
}

export function useRestrictions(context: MenuContext | null | undefined, memberIds: ReadonlyArray<string>) {
  const gateway = useMenuGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: [...menuKeys.restrictions(familyId, memberIds.join(','))],
    queryFn: async ({ signal }) => (await Promise.all(memberIds.map((m) => gateway.getRestrictions(familyId, m, { signal }).catch(() => null)))).filter((r) => r !== null),
    enabled: !!familyId && memberIds.length > 0,
  });
}

/** Runs a command, refreshes the module's queries and keeps the running/error state of the screen. */
export function useMenuAction() {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const run = useCallback(
    async <T>(action: () => Promise<T>): Promise<{ ok: true; value: T } | { ok: false; code: string }> => {
      setBusy(true);
      setError(undefined);
      try {
        const value = await action();
        await client.invalidateQueries({ queryKey: menuKeys.all });
        setTimeout(() => void client.invalidateQueries({ queryKey: menuKeys.all }), 1500);
        return { ok: true, value };
      } catch (e) {
        const code = errorCode(e) ?? 'network';
        setError(code);
        return { ok: false, code };
      } finally {
        setBusy(false);
      }
    },
    [client],
  );
  return { run, busy, error, setError } as const;
}
