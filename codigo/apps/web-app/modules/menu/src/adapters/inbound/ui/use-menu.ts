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

export function useMenuContext() {
  const gateway = useMenuGateway();
  return useQuery({ queryKey: menuKeys.context, queryFn: ({ signal }) => gateway.getContext({ signal }), staleTime: 60_000 });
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
  // Read on every open: a save is seen by the projection a moment later, and the 30 s of the runtime would keep the
  // portion of before on "Ajustar refeição" until a reload (DIV-207).
  return useQuery({ queryKey: menuKeys.week(familyId, weekStart), queryFn: ({ signal }) => gateway.getWeeklyMenu(familyId, weekStart, { signal }), enabled: !!familyId, staleTime: 0 });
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
        // The projection may take a few seconds (a menu generated with restrictions): read again at 1,5 s and 4 s.
        for (const ms of [1500, 4000]) setTimeout(() => void client.invalidateQueries({ queryKey: menuKeys.all }), ms);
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
