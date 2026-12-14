// Screen state of the diary, targets and restrictions over TanStack Query, and the URL state of the diary
// (`?member=`, `?date=`, `?meal=`), so a reload or a shared link opens the same day of the same member.

import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { useFoodsGateway, useNow } from '../../../../di/foods-dependencies.tsx';
import { isDate, isMeal, localDate, mealOfHour, type Meal } from '../../../../domain/diary.ts';
import type { FamilyMember, FoodsContext } from '../../../../domain/food.ts';
import { useFoodsContext } from '../use-foods.ts';

export const diaryKeys = {
  day: (familyId: string, memberId: string, date: string) => ['foods', familyId, 'diary', memberId, date] as const,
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
  readonly date: string;
  readonly today: string;
  readonly meal: Meal;
  readonly now: Date;
  /** Search string that keeps member and date (for links between the diary screens). */
  readonly query: (extra?: Record<string, string>) => string;
}

/** Member, day and meal of the diary screens, from the URL with safe defaults. */
export function useDiaryParams(): DiaryParams & { readonly contextQuery: ReturnType<typeof useFoodsContext> } {
  const contextQuery = useFoodsContext();
  const context = contextQuery.data;
  const [params] = useSearchParams();
  const now = useNow()();
  const today = localDate(now);
  const asked = params.get('member');
  const members = context?.members ?? [];
  const allowed = !!asked && (members.some((m) => m.memberId === asked) || asked === context?.memberId);
  const memberId = allowed ? asked : (context?.memberId ?? '');
  const rawDate = params.get('date');
  const date = isDate(rawDate) ? rawDate : today;
  const rawMeal = params.get('meal');
  const meal = isMeal(rawMeal) ? rawMeal : mealOfHour(now, date);
  return {
      contextQuery,
      context,
      memberId,
      member: members.find((m) => m.memberId === memberId),
      self: memberId === context?.memberId,
      date,
      today,
      meal,
      now,
      query: (extra: Record<string, string> = {}) => {
        const q = new URLSearchParams();
        if (memberId && memberId !== context?.memberId) q.set('member', memberId);
        if (date !== today) q.set('date', date);
        for (const [k, v] of Object.entries(extra)) q.set(k, v);
        const s = q.toString();
        return s ? `?${s}` : '';
      },
  };
}

export function useFoodDiary(familyId: string | undefined, memberId: string, date: string) {
  const gateway = useFoodsGateway();
  return useQuery({
    queryKey: diaryKeys.day(familyId ?? '', memberId, date),
    queryFn: ({ signal }) => gateway.getFoodDiary(familyId!, memberId, date, { signal }),
    enabled: !!familyId && !!memberId,
  });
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
  return useQuery({
    queryKey: diaryKeys.targets(familyId ?? '', memberId, history),
    queryFn: ({ signal }) => gateway.getMemberMacroTargets(familyId!, memberId, history, { signal }),
    enabled: !!familyId && !!memberId,
  });
}

export function useRestrictions(familyId: string | undefined, memberId: string) {
  const gateway = useFoodsGateway();
  return useQuery({
    queryKey: diaryKeys.restrictions(familyId ?? '', memberId),
    queryFn: ({ signal }) => gateway.getDietaryRestrictions(familyId!, memberId, { signal }),
    enabled: !!familyId && !!memberId,
  });
}
