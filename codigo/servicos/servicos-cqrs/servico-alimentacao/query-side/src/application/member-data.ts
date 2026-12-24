// QRY-AdminGetMemberData (RF-BKO-VISAO-004): what a member has in this module, for the family record of the backoffice.
// Read only, in short: numbers and choices, no list of what the person ate.

import { NotFoundError } from '@mfp/service-kit/errors';
import { familyMember } from '../domain/access.ts';
import { effectiveKcal, sumMacros, type DiaryEntryRecord, type MemberTargetsRecord, type RestrictionsRecord } from '../domain/diary-view.ts';
import { localDateOf } from '../domain/local-date.ts';
import { isOpen, type Viewer } from '../domain/reveal.ts';
import type { ReadModel } from '../ports/read-model.ts';
import type { Clock } from './member-queries.ts';
import { mondayOf, type MenuRecord } from './menu-queries.ts';

export interface MemberDataQuery {
  readonly familyId: string;
  readonly memberId: string;
  readonly viewer: Viewer;
  /** Of who asks: "today" and the current week. */
  readonly timeZone?: string | undefined;
}

const DAYS_OF_WEEK = 7;

export const createMemberDataQuery = (views: ReadModel, clock: Clock) => async ({ familyId, memberId, viewer, timeZone }: MemberDataQuery) => {
  const stored = await views.getDirectory(familyId);
  if (!stored) throw new NotFoundError('Family not found.', 'family-not-found');
  familyMember(stored.directory, memberId);
  const now = clock.now();
  const today = localDateOf(now, timeZone);
  const week = mondayOf(today);
  const [menus, recipes, foods, reveal] = await Promise.all([
    views.listRecords<MenuRecord>(familyId, 'menu', ''),
    views.listRecords(familyId, 'recipe', ''),
    views.listFamilyFoods(familyId),
    views.getReveal(familyId, memberId, viewer.operatorId),
  ]);
  const menu = menus.find((m) => m.weekStart === week);

  // What is hidden is not even read.
  const sensitive = async () => {
    const [targets, restrictions, entries] = await Promise.all([
      views.getRecord<MemberTargetsRecord>(familyId, 'targets', memberId).then((r) => r?.targets),
      views.getRecord<RestrictionsRecord>(familyId, 'restrictions', memberId),
      views.listRecords<DiaryEntryRecord>(familyId, 'entry', `${memberId}#${today}#`),
    ]);
    return {
      macroTargets: targets ? { kcal: effectiveKcal(targets), proteinG: targets.proteinG, carbsG: targets.carbsG, fatG: targets.fatG } : null,
      dietaryRestrictions: { diet: restrictions?.diet ?? null, restrictions: restrictions?.restrictions ?? [], excludedAllergens: restrictions?.excludedAllergens ?? [] },
      foodDiaryToday: { date: today, entries: entries.length, kcal: sumMacros(entries).kcal },
    };
  };
  const hidden = { hidden: true, ...(viewer.mayReveal ? { reveal: { command: 'CMD-AdminRevealSensitiveData', memberId } } : {}) };
  const health = isOpen(reveal, viewer, now) ? await sensitive() : { macroTargets: hidden, dietaryRestrictions: hidden, foodDiaryToday: hidden };
  return {
    module: 'nutrition' as const,
    items: [
      {
        key: 'weeklyMenu',
        sensitive: false,
        value: {
          weekStart: week,
          status: menu?.status ?? null,
          plannedDays: new Set(menu?.meals.map((m) => m.date)).size,
          days: DAYS_OF_WEEK,
          previousWeeks: menus.filter((m) => m.weekStart < week).length,
        },
      },
      { key: 'recipes', sensitive: false, value: { count: recipes.length } },
      { key: 'familyFoods', sensitive: false, value: { count: foods.length } },
      ...Object.entries(health).map(([key, value]) => ({ key, sensitive: true, value })),
    ],
  };
};

export type MemberData = ReturnType<typeof createMemberDataQuery>;
