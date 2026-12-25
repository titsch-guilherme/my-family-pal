// What a member has in each module, in the management API: codigo/contratos/{nutrition,health}/admin/queries/AdminGetMemberData.v1.json.
import { query, type HttpClient } from '@mfp/web-networking';
import type { CountAndLast, FamilyNutrition, Health, MemberData, Nutrition, NutritionHealth } from '../../domain/member-data.ts';
import type { Reason } from '../../domain/reason.ts';
import type { RevealTarget } from '../../domain/reveal.ts';

export interface MemberDataDto {
  readonly items: readonly { readonly key: string; readonly value: unknown }[];
}

/** The values by key; `undefined` when the item is hidden or was not sent. */
const reader = ({ items }: MemberDataDto) => {
  const values = new Map(items.map(({ key, value }) => [key, value]));
  return <T>(key: string): T | undefined => {
    const value = values.get(key);
    return typeof value === 'object' && value !== null && 'hidden' in value ? undefined : (value as T | undefined);
  };
};

export const nutritionOf = (dto: MemberDataDto): Nutrition => {
  const value = reader(dto);
  const restrictions = value<NutritionHealth['restrictions']>('dietaryRestrictions');
  return {
    family: {
      menu: value<FamilyNutrition['menu']>('weeklyMenu') ?? { status: null, plannedDays: 0, days: 7, previousWeeks: 0 },
      recipes: value<{ readonly count: number }>('recipes')?.count ?? 0,
      foods: value<{ readonly count: number }>('familyFoods')?.count ?? 0,
    },
    health: restrictions
      ? { targets: value<NutritionHealth['targets']>('macroTargets') ?? null, restrictions, today: value<NutritionHealth['today']>('foodDiaryToday') ?? { entries: 0, kcal: 0 } }
      : null,
  };
};

export const healthOf = (dto: MemberDataDto): Health | null => {
  const value = reader(dto);
  const sessions = value<Health['recentSessions']>('recentSessions');
  if (!sessions) return null;
  return {
    plan: value<Health['plan']>('workoutPlan') ?? null,
    workouts: value<{ readonly count: number }>('workouts')?.count ?? 0,
    recentSessions: sessions,
    goals: value<Health['goals']>('goals') ?? [],
    lastMeasure: value<Health['lastMeasure']>('lastProgress') ?? null,
    assessments: value<CountAndLast>('bodyAssessments') ?? { count: 0, lastDate: null },
  };
};

export const createHttpMemberData = (http: HttpClient): MemberData => {
  const read = (service: 'nutrition' | 'health', { familyId, memberId }: RevealTarget, reason: Reason, signal?: AbortSignal) =>
    query<MemberDataDto>(http, {
      service,
      name: 'AdminGetMemberData',
      params: { familyId, memberId },
      sensitiveParams: { reason: { category: reason.kind, text: reason.text } },
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      ...(signal ? { signal } : {}),
    });
  return {
    nutrition: async (target, reason, signal) => nutritionOf(await read('nutrition', target, reason, signal)),
    health: async (target, reason, signal) => healthOf(await read('health', target, reason, signal)),
  };
};
