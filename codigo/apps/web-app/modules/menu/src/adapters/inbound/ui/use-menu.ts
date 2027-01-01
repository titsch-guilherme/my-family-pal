// Screen state of the menu over TanStack Query: one query per contract and `useMenuAction` for commands (invalidates
// the module's cache now and once more shortly after, because the read side is eventually consistent).

import { pickedFoods, type PickedFoods } from '@mfp/web-navigation';
import { isHttpError } from '@mfp/web-networking';
import { keepPreviousData, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useMenuGateway, useNow } from '../../../di/menu-dependencies.tsx';
import { isDate, localDate, mondayOf, toSend, type Meal, type MenuContext, type PickedItem, type WeeklyMenu } from '../../../domain/menu.ts';
import { useToday } from './use-today.ts';
import { choicesToSend, type CopySource, type PlanDraft } from '../../../domain/plan.ts';
import { MenuError } from '../../../domain/menu-gateway.ts';

export const menuKeys = {
  all: ['menu'] as const,
  context: ['menu', 'context'] as const,
  week: (familyId: string, weekStart: string) => ['menu', familyId, 'week', weekStart] as const,
  dishes: (familyId: string) => ['menu', familyId, 'dishes'] as const,
  preview: (familyId: string, input: string) => ['menu', familyId, 'preview', input] as const,
  targets: (familyId: string, memberId: string) => ['menu', familyId, 'targets', memberId] as const,
  recipe: (familyId: string, recipeId: string) => ['menu', familyId, 'recipe', recipeId] as const,
  food: (familyId: string, foodId: string) => ['menu', familyId, 'food', foodId] as const,
  restrictions: (familyId: string, memberId: string) => ['menu', familyId, 'restrictions', memberId] as const,
  guide: (familyId: string) => ['menu', familyId, 'guide'] as const,
};

/**
 * The menu's first-use guide (RF-ALI-CARDAPIO-013), read only when the week has no menu: its progress is read from the
 * family's data on every open (RN-ALI-CARDAPIO-014), so a recipe added in Receitas shows when coming back (C03).
 */
export function useMenuGuide(context: MenuContext | null | undefined, enabled: boolean) {
  const gateway = useMenuGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({ queryKey: menuKeys.guide(familyId), queryFn: ({ signal }) => gateway.getSetupGuide(familyId, { signal }), enabled: enabled && !!familyId && !!context?.canEdit, staleTime: 0 });
}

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
    // `meta.household`: the context holds the members, so the family module reads it again after a change in the family
    // (its `settle`); a dependent created in Família shows here without waiting for the 60 s (review of PR 427).
    meta: { household: true },
  });
  return !context.data && context.isFetching ? ({ ...context, isPending: true } as typeof context) : context;
}

/** What was picked in the search of foods for this screen: handed over once, when it is `ready` (RN-ALI-CARDAPIO-027). */
export function usePickedFoods(ready: boolean, onPicked: (picked: PickedFoods) => void) {
  const { state, pathname, search } = useLocation();
  const navigate = useNavigate();
  const taken = useRef<PickedFoods | null>(null);
  useEffect(() => {
    const picked = pickedFoods(state);
    if (!picked || !ready || taken.current === picked) return;
    taken.current = picked;
    // Reading the page again, or coming back to it, does not add them twice.
    void navigate(`${pathname}${search}`, { replace: true, state: null });
    onPicked(picked);
  });
}

/** Today (client's local date), the week in the URL (`?week=`, a Monday) and the day (`?day=`). `follow`: see `useToday`. */
export function useWeekParams(follow = false) {
  const [params, setParams] = useSearchParams();
  const { today } = useToday(follow);
  const rawWeek = params.get('week');
  const weekStart = isDate(rawWeek) ? mondayOf(rawWeek) : mondayOf(today);
  const rawDay = params.get('day');
  const day = isDate(rawDay) && mondayOf(rawDay) === weekStart ? rawDay : mondayOf(today) === weekStart ? today : weekStart;
  // The screen on the day that was today moves with it (RN-ALI-CARDAPIO-028); another day, chosen by the person, stays.
  const before = useRef({ today, day });
  useEffect(() => {
    const was = before.current;
    before.current = { today, day };
    if (was.today !== today && was.day === was.today) setParams((q) => (q.delete('week'), q.delete('day'), q), { replace: true });
  }, [today, day, setParams]);
  return { today, weekStart, day, params, setParams } as const;
}

/**
 * A portion saved on "Ajustar refeição" that the read side may not show yet (DIV-207): the projection takes seconds,
 * so each read of the week shows the saved portion, marked manual, until a read has it or 30 s pass. Only on the same
 * menu: a replaced week (new menu) or a new recipe in the slot (portions recalculated) drops it.
 */
interface PendingServing {
  readonly familyId: string;
  readonly menuId: string;
  readonly weekStart: string;
  readonly date: string;
  readonly meal: string;
  readonly memberId: string;
  readonly servings: number;
  readonly at: number;
}

const PENDING_KEY = ['menu-pending-servings'] as const;
const PENDING_FOR_MS = 30_000;

/**
 * Keeps the portions just saved, so the next screens show them before the projection does. `resetSlot` (a new recipe or
 * a cleared meal) first forgets every portion kept for that meal: the service recalculates them.
 */
export function useRememberSavedServings() {
  const client = useQueryClient();
  return useCallback(
    (
      familyId: string,
      menuId: string,
      slot: { readonly date: string; readonly meal: string },
      servings: ReadonlyArray<{ readonly memberId: string; readonly servings: number }>,
      resetSlot = false,
    ) => {
      const at = Date.now();
      const added = servings.map((x) => ({ familyId, menuId, weekStart: mondayOf(slot.date), date: slot.date, meal: slot.meal, memberId: x.memberId, servings: x.servings, at }));
      const sameSlot = (p: PendingServing) => p.familyId === familyId && p.date === slot.date && p.meal === slot.meal;
      const replaced = (p: PendingServing) => sameSlot(p) && (resetSlot || added.some((a) => a.memberId === p.memberId));
      client.setQueryData<PendingServing[]>(PENDING_KEY, (now = []) => [...now.filter((p) => !replaced(p)), ...added]);
    },
    [client],
  );
}

const shownAsSaved = (menu: WeeklyMenu, p: PendingServing) =>
  menu.meals.some((m) => m.date === p.date && m.meal === p.meal && m.servings.some((s) => s.memberId === p.memberId && s.servings === p.servings && s.manual));

function withPending(menu: WeeklyMenu | null | undefined, pending: ReadonlyArray<PendingServing>): WeeklyMenu | null | undefined {
  if (!menu || pending.length === 0) return menu;
  return {
    ...menu,
    meals: menu.meals.map((m) => {
      const mine = pending.filter((p) => p.menuId === menu.menuId && p.date === m.date && p.meal === m.meal);
      if (mine.length === 0) return m;
      const servings = m.servings.map((s) => {
        const p = mine.find((x) => x.memberId === s.memberId);
        return p ? { ...s, servings: p.servings, manual: true } : s;
      });
      const missing = mine.filter((p) => !m.servings.some((s) => s.memberId === p.memberId)).map((p) => ({ memberId: p.memberId, servings: p.servings, manual: true }));
      return { ...m, servings: [...servings, ...missing] };
    }),
  };
}

export function useWeeklyMenu(context: MenuContext | null | undefined, weekStart: string) {
  const gateway = useMenuGateway();
  const client = useQueryClient();
  const familyId = context?.familyId ?? '';
  // Read on every open: a save is seen by the projection a moment later, and the 30 s of the runtime would keep the
  // portion of before on "Ajustar refeição" until a reload (DIV-207).
  const query = useQuery({ queryKey: menuKeys.week(familyId, weekStart), queryFn: ({ signal }) => gateway.getWeeklyMenu(familyId, weekStart, { signal }), enabled: !!familyId, staleTime: 0 });
  const all = useQuery<PendingServing[]>({ queryKey: PENDING_KEY, queryFn: () => client.getQueryData<PendingServing[]>(PENDING_KEY) ?? [], enabled: false, initialData: [] }).data;
  const ofWeek = (p: PendingServing) => p.familyId === familyId && p.weekStart === weekStart;
  const now = Date.now();
  const otherMenu = (p: PendingServing) => !!query.data && query.data.menuId !== p.menuId;
  const pending = all.filter((p) => ofWeek(p) && now - p.at < PENDING_FOR_MS && !otherMenu(p) && !(query.data && shownAsSaved(query.data, p)));
  // Forget what a read already shows or what is too old.
  const done = all.filter((p) => ofWeek(p) && !pending.includes(p)).length;
  useEffect(() => {
    if (done > 0) client.setQueryData<PendingServing[]>(PENDING_KEY, (list = []) => list.filter((p) => !ofWeek(p) || pending.includes(p)));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when something was done
  }, [done]);
  const pendingKey = JSON.stringify(pending);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `pendingKey` is the content of `pending`
  const data = useMemo(() => withPending(query.data, pending), [query.data, pendingKey]);
  return { ...query, data } as typeof query;
}

/**
 * Everything the family can put in a meal: the recipes and the foods marked for the menu ("Ver todas"). Read on every
 * open: a diet or an allergy set in another screen changes the warnings of each dish.
 */
export function useDishes(context: MenuContext | null | undefined) {
  const gateway = useMenuGateway();
  const today = localDate(useNow()());
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: menuKeys.dishes(familyId),
    queryFn: async ({ signal }) => (await gateway.previewDay(familyId, { date: today, choices: [], listDishes: true }, { signal })).dishes ?? [],
    enabled: !!familyId,
    staleTime: 0,
  });
}

interface AskedDay {
  readonly date: string;
  readonly suggestFor?: Meal;
}

/** How a day of the plan is asked to the service, with everything chosen in the week. */
function usePreviewOptions({ familyId }: MenuContext, plan: PlanDraft, days: ReadonlyArray<string>) {
  const gateway = useMenuGateway();
  const choices = choicesToSend(plan, days);
  const includeLateSnack = plan.meals.includes('late_snack');
  return (input: AskedDay) => ({
    queryKey: menuKeys.preview(familyId, JSON.stringify({ ...input, choices, includeLateSnack })),
    queryFn: async ({ signal }: { signal: AbortSignal }) => ({ ...(await gateway.previewDay(familyId, { ...input, choices, includeLateSnack }, { signal })), suggestedFor: input.suggestFor }),
    staleTime: 60_000,
  });
}

/** Days of the plan as the service would make them (RN-ALI-CARDAPIO-021). */
export function usePlanPreviews(context: MenuContext, plan: PlanDraft, days: ReadonlyArray<string>) {
  const optionsOf = usePreviewOptions(context, plan, days);
  return useQueries({ queries: days.map((date) => optionsOf({ date })) });
}

/**
 * One day of the plan; while it is calculated again, it stays as it was. Not with `useQueries`: it makes a new observer
 * for each new key, and `keepPreviousData` then has nothing to keep.
 */
export function useDayPreview(context: MenuContext, plan: PlanDraft, days: ReadonlyArray<string>, input: AskedDay) {
  const optionsOf = usePreviewOptions(context, plan, days);
  const result = useQuery({ ...optionsOf(input), placeholderData: keepPreviousData });
  return { ...result, code: result.error ? (errorCode(result.error) ?? 'network') : undefined };
}

/**
 * The restrictions in the meals "Copiar de" brings, by meal. The list of dishes has only the recipes and the foods marked
 * for the menu; any other food is in a meal too, and only the service knows what it has (RN-ALI-CARDAPIO-021, -026 f).
 */
export function useCopyWarnings({ familyId }: MenuContext, date: string, source: CopySource | null) {
  const gateway = useMenuGateway();
  const choices = (source?.meals ?? []).map(({ items, ...choice }) => ({ date, ...choice, ...(items ? { items: toSend(items) } : {}) }));
  return useQuery({
    queryKey: menuKeys.preview(familyId, JSON.stringify({ copy: date, choices })),
    queryFn: async ({ signal }) => (await gateway.previewDay(familyId, { date, choices }, { signal })).meals.map(({ meal, warnings }) => ({ meal, warnings })),
    enabled: source !== null,
    staleTime: 0,
  });
}

/** The target of the member, to tell how much of the day is left; null without one. */
export function useTargets(context: MenuContext, memberId: string) {
  const gateway = useMenuGateway();
  return useQuery({ queryKey: menuKeys.targets(context.familyId, memberId), queryFn: ({ signal }) => gateway.getTargets(context.familyId, memberId, { signal }), staleTime: 60_000 });
}

/** Allergens and diets of what the meal has: recipes, and foods of the menu (RF-ALI-ALIMENTO-019 C05). */
export function useDishInfos({ familyId }: MenuContext, dishes: ReadonlyArray<Pick<PickedItem, 'itemKind' | 'itemId'>>) {
  const gateway = useMenuGateway();
  return useQueries({
    queries: dishes.map(({ itemKind, itemId }) => ({
      queryKey: itemKind === 'food' ? menuKeys.food(familyId, itemId) : menuKeys.recipe(familyId, itemId),
      queryFn: ({ signal }: { signal: AbortSignal }) => (itemKind === 'food' ? gateway.getFood(familyId, itemId, { signal }) : gateway.getRecipe(familyId, itemId, { signal })),
    })),
  }).flatMap((read) => read.data ?? []);
}

export function useRestrictions(context: MenuContext | null | undefined, memberIds: ReadonlyArray<string>) {
  const gateway = useMenuGateway();
  const familyId = context?.familyId ?? '';
  return useQuery({
    queryKey: [...menuKeys.restrictions(familyId, memberIds.join(','))],
    queryFn: async ({ signal }) => (await Promise.all(memberIds.map((m) => gateway.getRestrictions(familyId, m, { signal }).catch(() => null)))).filter((r) => r !== null),
    enabled: !!familyId && memberIds.length > 0,
    staleTime: 0,
  });
}

/** Runs a command, refreshes the module's queries and keeps the running/error state of the screen. */
export function useMenuAction() {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const run = useCallback(
    /** `reads`: nothing was saved, so there is nothing to read again. */
    async <T>(action: () => Promise<T>, { reads = false }: { readonly reads?: boolean } = {}): Promise<{ ok: true; value: T } | { ok: false; code: string }> => {
      setBusy(true);
      setError(undefined);
      try {
        const value = await action();
        if (reads) return { ok: true, value };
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
