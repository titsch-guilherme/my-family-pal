// Screen state of the diary, targets and restrictions over TanStack Query, and the URL state of the diary
// (`?member=`, `?date=`, `?meal=`), so a reload or a shared link opens the same day of the same member.

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import { DEFAULT_SPLIT, isDate, isMeal, mealOfHour, type Meal, type Targets, type WeightGoal } from '../../../../domain/diary.ts';
import type { FamilyMember, FoodsContext } from '../../../../domain/food.ts';
import { NUTRITION_GOALS } from '../../../../domain/reference-names.generated.ts';
import { useFoodsContext } from '../use-foods.ts';
import { useToday } from '../use-today.ts';

export const diaryKeys = {
  day: (familyId: string, memberId: string, date: string) => ['foods', familyId, 'diary', memberId, date] as const,
  /** A planned meal on its way to the diary. */
  planned: (familyId: string, memberId: string, date: string, ...meal: readonly Meal[]) => ['foods', familyId, 'planned', memberId, date, ...meal] as const,
  quick: (familyId: string, memberId: string) => ['foods', familyId, 'quick-items', memberId] as const,
  targets: (familyId: string, memberId: string, history: boolean) => ['foods', familyId, 'targets', memberId, history] as const,
  restrictions: (familyId: string, memberId: string) => ['foods', familyId, 'restrictions', memberId] as const,
};

export interface DiaryParams {
  readonly context: FoodsContext | null | undefined;
  /** Whose diary: `?member=` when the user may open it, else the user. */
  readonly memberId: string;
  readonly member: FamilyMember | undefined;
  readonly self: boolean;
  /** The address asks for someone who cannot be opened (left the family, for one): what shows is the user's own data. */
  readonly gone: boolean;
  readonly date: string;
  readonly today: string;
  readonly meal: Meal;
  readonly now: Date;
  /** Search string that keeps member and date (for links between the diary screens). */
  readonly query: (extra?: Record<string, string>) => string;
  /**
   * `query` for a screen that goes on with what is being logged: the address always names the day, today included, so
   * midnight does not change it on the way there or back (RN-ALI-CARDAPIO-028).
   */
  readonly onward: (extra?: Record<string, string>) => string;
}

/**
 * Member, day and meal of the diary screens, from the URL with safe defaults. A screen that only shows a day passes
 * `follow` while nothing is being logged on it: it moves to the new day by itself (RN-ALI-CARDAPIO-028).
 */
export function useDiaryParams(follow = false): DiaryParams & { readonly contextQuery: ReturnType<typeof useFoodsContext> } {
  const read = useFoodsContext();
  const [params, setParams] = useSearchParams();
  const { today, now } = useToday(follow);
  const asked = params.get('member');
  // Only the list just read says that `asked` cannot be opened. Without a list, or with one kept from an earlier read,
  // who has just joined the family may be missing: the screen waits for the new list instead of showing, or changing,
  // the viewer's own data in place of that person's (DIV-2123).
  const missing = !!asked && !!read.data && asked !== read.data.memberId && !read.data.members?.some((m) => m.memberId === asked);
  const unknown = missing && (!read.data?.members || !!read.data.membersStale || read.isFetching || read.isPaused || read.isError);
  const contextQuery = unknown ? ({ ...read, data: undefined, isPending: true } as unknown as typeof read) : read;
  const context = contextQuery.data;
  const members = context?.members ?? [];
  const allowed = !!asked && (members.some((m) => m.memberId === asked) || asked === context?.memberId);
  // While the context is being read, whoever the address asks for stays: the back links and the day arrows on screen
  // would otherwise drop them and open the viewer's own data.
  const waiting = !!asked && context === undefined;
  const gone = !!asked && !allowed && !waiting;
  const memberId = allowed || waiting ? asked : (context?.memberId ?? '');
  const rawDate = params.get('date');
  const date = isDate(rawDate) ? rawDate : today;
  // An address that names the day that was today moves with it; another day, chosen by the person, stays.
  const before = useRef(today);
  useEffect(() => {
    const turned = before.current !== today && rawDate === before.current;
    before.current = today;
    if (turned) setParams((q) => (q.delete('date'), q), { replace: true });
  }, [today, rawDate, setParams]);
  const rawMeal = params.get('meal');
  const meal = isMeal(rawMeal) ? rawMeal : mealOfHour(now, date);
  const query = (extra: Record<string, string> = {}) => {
    const q = new URLSearchParams();
    if (memberId && memberId !== context?.memberId) q.set('member', memberId);
    if (date !== today) q.set('date', date);
    for (const [k, v] of Object.entries(extra)) q.set(k, v);
    const s = q.toString();
    return s ? `?${s}` : '';
  };
  return {
      contextQuery,
      context,
      memberId,
      member: members.find((m) => m.memberId === memberId),
      self: memberId === context?.memberId,
      gone,
      date,
      today,
      meal,
      now,
      query,
      onward: (extra = {}) => query({ date, ...extra }),
  };
}

const GOAL_IDS: Readonly<Record<WeightGoal, string>> = { lose: 'lose-weight', maintain: 'maintain-weight', gain: 'gain-weight' };
export const goalOf = (goal: WeightGoal) => NUTRITION_GOALS.find((g) => g.id === GOAL_IDS[goal])!;

/** What the service already knows for a suggestion: the weight goal, the weight and the profile. Adults only. */
export function useSuggestionPrefill(familyId: string | undefined, memberId: string, enabled: boolean) {
  const gateway = useFoodsGateway();
  return useQuery({
    queryKey: ['foods', familyId ?? '', 'suggestion', memberId, 'prefill'],
    queryFn: ({ signal }) => gateway.calculateSuggestedMacroTargets(familyId!, memberId, {}, { signal }),
    enabled: !!familyId && !!memberId && enabled,
  });
}

/** RN-ALI-MACRO-012: the split of the member's goal, or the one of "Manter peso" without a goal, for a dependent and
 * while the goal is not known. */
export function useGoalSplit(params: DiaryParams): { readonly carbs: number; readonly protein: number; readonly fat: number } {
  const goal = useSuggestionPrefill(params.context?.familyId, params.memberId, params.member?.kind !== 'dependent').data?.prefill?.goal;
  return goal ? goalOf(goal).macroSplit : DEFAULT_SPLIT;
}

/**
 * A target just saved or removed that the read side may not show yet (DIV-214): the projection takes seconds, so for
 * 30 s each read of that member's target and diary shows what was saved, until a read has it.
 */
interface PendingTargets {
  readonly familyId: string;
  readonly memberId: string;
  readonly targets: Targets | null;
  readonly at: number;
}

const PENDING_TARGETS = ['foods-pending-targets'] as const;
const PENDING_FOR_MS = 30_000;

const sameTargets = (a: Targets | null, b: Targets | null) =>
  a === b || (!!a && !!b && a.kcal === b.kcal && a.carbsG === b.carbsG && a.proteinG === b.proteinG && a.fatG === b.fatG);

/** Keeps the target just saved (or `null`, removed), so the next screens show it before the projection does. */
export function useRememberSavedTargets() {
  const client = useQueryClient();
  return useCallback(
    (familyId: string, memberId: string, targets: Targets | null) =>
      client.setQueryData<PendingTargets[]>(PENDING_TARGETS, (now = []) => [...now.filter((p) => !(p.familyId === familyId && p.memberId === memberId)), { familyId, memberId, targets, at: Date.now() }]),
    [client],
  );
}

/** The pending target of the member, while no read has it yet and for at most 30 s. */
function usePendingTargets(familyId: string, memberId: string, read: Targets | null | undefined): PendingTargets | undefined {
  const client = useQueryClient();
  const all = useQuery<PendingTargets[]>({ queryKey: PENDING_TARGETS, queryFn: () => client.getQueryData<PendingTargets[]>(PENDING_TARGETS) ?? [], enabled: false, initialData: [] }).data;
  const p = all.find((x) => x.familyId === familyId && x.memberId === memberId);
  if (!p || Date.now() - p.at >= PENDING_FOR_MS || (read !== undefined && sameTargets(read, p.targets))) return undefined;
  return p;
}

export function useFoodDiary(familyId: string | undefined, memberId: string, date: string) {
  const gateway = useFoodsGateway();
  const query = useQuery({
    queryKey: diaryKeys.day(familyId ?? '', memberId, date),
    queryFn: ({ signal }) => gateway.getFoodDiary(familyId!, memberId, date, { signal }),
    enabled: !!familyId && !!memberId,
  });
  const pending = usePendingTargets(familyId ?? '', memberId, query.data?.targets);
  const data = useMemo(() => (query.data && pending ? { ...query.data, targets: pending.targets } : query.data), [query.data, pending]);
  return { ...query, data } as typeof query;
}

export function useQuickItems(familyId: string | undefined, memberId: string) {
  const gateway = useFoodsGateway();
  return useQuery({
    queryKey: diaryKeys.quick(familyId ?? '', memberId),
    queryFn: ({ signal }) => gateway.listRecentAndFavoriteItems(familyId!, memberId, { signal }),
    enabled: !!familyId && !!memberId,
  });
}

export function useMemberTargets(familyId: string | undefined, memberId: string, history = false) {
  const gateway = useFoodsGateway();
  const query = useQuery({
    queryKey: diaryKeys.targets(familyId ?? '', memberId, history),
    queryFn: ({ signal }) => gateway.getMemberMacroTargets(familyId!, memberId, history, { signal }),
    enabled: !!familyId && !!memberId,
    // A weight recorded in the health area makes a suggested target stale (RF-ALI-MACRO-012, DIV-233): the target screen
    // asks again each time it opens, instead of showing the read of a few seconds ago.
    refetchOnMount: 'always',
  });
  const pending = usePendingTargets(familyId ?? '', memberId, query.data?.targets);
  const data = useMemo(() => (query.data && pending ? { ...query.data, targets: pending.targets } : query.data), [query.data, pending]);
  return { ...query, data } as typeof query;
}

export function useRestrictions(familyId: string | undefined, memberId: string) {
  const gateway = useFoodsGateway();
  return useQuery({
    queryKey: diaryKeys.restrictions(familyId ?? '', memberId),
    queryFn: ({ signal }) => gateway.getDietaryRestrictions(familyId!, memberId, { signal }),
    enabled: !!familyId && !!memberId,
  });
}
