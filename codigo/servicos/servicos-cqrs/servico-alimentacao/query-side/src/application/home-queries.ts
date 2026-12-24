// QRY-GetHomeNutritionSummary: the nutrition part of the Home panel (module 07, RN-INI-PAINEL-011), one read per opening
// for every widget. The diary is read by member and month, never by day; the menus, by week.

import type { Actor } from '@mfp/service-kit';
import { ValidationError } from '@mfp/service-kit/errors';
import { assertAdult, memberOf } from '../domain/access.ts';
import { addDays, isDate } from '../domain/dates.ts';
import type { DiaryEntryRecord, MemberTargetsRecord } from '../domain/diary-view.ts';
import { MAX_HOME_DAYS, mealDay, todayIntake } from '../domain/home.ts';
import type { RecipeRecord } from '../domain/recipe-view.ts';
import type { ReadModel } from '../ports/read-model.ts';
import { guideRecipeCounts, mondayOf, type MenuRecord } from './menu-queries.ts';

export interface HomeQuery {
  readonly actor: Actor;
  readonly familyId: string;
  /** Today in the calendar of who asks. */
  readonly date: string;
  readonly from: string;
}

/** Every date from `from` to `date`; 400 when the period is not 1 to 92 days. */
const periodOf = ({ from, date }: HomeQuery): string[] => {
  const dates: string[] = [];
  if (isDate(from) && isDate(date)) for (let d = from; d <= date && dates.length <= MAX_HOME_DAYS; d = addDays(d, 1)) dates.push(d);
  if (dates.length < 1 || dates.length > MAX_HOME_DAYS) {
    throw new ValidationError(`The period goes from 1 to ${MAX_HOME_DAYS} days.`, [{ pointer: '/from', detail: 'invalid-period' }]);
  }
  return dates;
};

const distinct = (values: string[]): string[] => [...new Set(values)];

export function createHomeQueries(views: ReadModel) {
  return {
    /** Only for adults (RN-INI-PAINEL-010): the Home of a dependent is the one of module 01. */
    getHomeNutritionSummary: async (q: HomeQuery) => {
      const me = await memberOf(views, q.actor, q.familyId);
      assertAdult(me);
      const dates = periodOf(q);
      const directory = (await views.getDirectory(q.familyId))?.directory;
      const active = (directory?.members ?? []).filter((m) => m.status === 'active');
      // Whoever asks comes first, then the order of the directory.
      const members = [...active.filter((m) => m.memberId === me.memberId), ...active.filter((m) => m.memberId !== me.memberId)];
      const months = distinct(dates.map((d) => d.slice(0, 7)));

      const [targets, diaries, menus, recipes] = await Promise.all([
        Promise.all(members.map((m) => views.getRecord<MemberTargetsRecord>(q.familyId, 'targets', m.memberId).then((r) => r?.targets ?? null))),
        Promise.all(
          members.map((m) => Promise.all(months.map((month) => views.listRecords<DiaryEntryRecord>(q.familyId, 'entry', `${m.memberId}#${month}`))).then((lists) => Map.groupBy(lists.flat(), (e) => e.date))),
        ),
        Promise.all(distinct(dates.map(mondayOf)).map((week) => views.getRecord<MenuRecord>(q.familyId, 'menu', week))),
        views.listRecords<RecipeRecord>(q.familyId, 'recipe', ''),
      ]);
      const planned = Map.groupBy(menus.flatMap((menu) => menu?.meals ?? []), (m) => m.date);

      const adults = members.flatMap((m, i) => (m.kind === 'adult' ? [targets[i]] : []));
      const recipeSteps = guideRecipeCounts(recipes);
      // Read further back only when the period does not answer.
      const [everHadMenu, loggedAnyMeal] = await Promise.all([
        menus.some((menu) => menu !== undefined) || views.listStored(q.familyId, 'menu', '').then((all) => all.length > 0),
        dates.some((d) => diaries[0]?.has(d)) || views.listRecords(q.familyId, 'entry', `${me.memberId}#`).then((all) => all.length > 0),
      ]);

      return {
        date: q.date,
        from: q.from,
        members: members.map((m, i) => ({
          memberId: m.memberId,
          today: todayIntake(diaries[i]?.get(q.date) ?? [], targets[i] ?? null),
          days: dates.map((d) => mealDay(d, (planned.get(d) ?? []).map((p) => p.meal), diaries[i]?.get(d) ?? [])),
        })),
        setup: {
          adultsWithTargets: adults.filter((t) => t).length,
          adults: adults.length,
          recipesReady: recipeSteps.reduce((sum, s) => sum + Math.min(s.count, s.required), 0),
          recipesRequired: recipeSteps.reduce((sum, s) => sum + s.required, 0),
          everHadMenu,
          loggedAnyMeal,
        },
      };
    },
  };
}
