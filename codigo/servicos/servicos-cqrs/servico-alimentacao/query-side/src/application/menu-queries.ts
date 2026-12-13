// Query of the family's weekly menu (QRY-GetWeeklyMenu). Any member reads it (RN-ALI-CARDAPIO-013); a dependent sees
// only his own coverage (the contract's authorization), adults see everyone's (PQ-028).

import type { Actor } from '@mfp/service-kit';
import { DomainError, ForbiddenError } from '@mfp/service-kit/errors';
import { actingMember } from '../domain/access.ts';
import { addDays, isDate } from '../domain/dates.ts';
import type { Meal } from '../domain/diary-view.ts';
import type { ReadModel } from '../ports/read-model.ts';

export interface WeeklyMenuQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly weekStart?: string | undefined;
  readonly date?: string | undefined;
}

type Macros = { readonly kcal: number; readonly proteinG: number; readonly carbsG: number; readonly fatG: number };

/** The menu as the command side stores it (only what the query reads). */
export interface MenuRecord {
  readonly menuId: string;
  readonly weekStart: string;
  readonly status: 'draft' | 'approved';
  readonly includeLateSnack: boolean;
  readonly meals: ReadonlyArray<{
    readonly date: string;
    readonly meal: Meal;
    readonly recipe: { readonly recipeId: string; readonly name: string; readonly perServing: Macros };
    readonly servings: ReadonlyArray<{ readonly memberId: string; readonly servings: number; readonly manual: boolean }>;
  }>;
  readonly coverage: ReadonlyArray<{ readonly memberId: string; readonly date: string; readonly percent: Readonly<Record<string, number>> }>;
  readonly warnings: ReadonlyArray<string>;
  readonly approvedAt: string | null;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Monday of the week of a date (AAAA-MM-DD). */
export const mondayOf = (date: string): string => addDays(date, -((new Date(`${date}T00:00:00.000Z`).getUTCDay() + 6) % 7));

export function createMenuQueries(views: ReadModel) {
  return {
    /** QRY-GetWeeklyMenu (RF-ALI-CARDAPIO-001, -003, -008, -011): by `weekStart`, or the week of `date`. */
    getWeeklyMenu: async (q: WeeklyMenuQuery) => {
      if (q.actor.type !== 'user' && q.actor.type !== 'assistant') throw new ForbiddenError('Only a family member can do this.', 'user-required');
      const stored = await views.getDirectory(q.familyId);
      const me = actingMember(stored?.directory, q.actor.userId);
      const day = q.weekStart ?? q.date;
      if (!day || !isDate(day)) throw new DomainError('invalid-week', 'Inform the week (Monday) or a date.');
      const weekStart = mondayOf(day);
      if (q.weekStart && weekStart !== q.weekStart) throw new DomainError('invalid-week', 'The week starts on a Monday (AAAA-MM-DD).');
      const menu = await views.getRecord<MenuRecord>(q.familyId, 'menu', weekStart);
      if (!menu) return { menu: null };
      const seesAll = me.kind === 'adult';
      return {
        menu: {
          menuId: menu.menuId,
          weekStart: menu.weekStart,
          status: menu.status,
          includeLateSnack: menu.includeLateSnack,
          approvedAt: menu.approvedAt,
          meals: menu.meals.map((m) => ({
            date: m.date,
            meal: m.meal,
            recipeId: m.recipe.recipeId,
            recipeName: m.recipe.name,
            servings: m.servings.map((s) => ({ memberId: s.memberId, servings: s.servings, manual: s.manual })),
            leftoverOf: null,
            perServing: { kcal: round1(m.recipe.perServing.kcal), proteinG: round1(m.recipe.perServing.proteinG), carbsG: round1(m.recipe.perServing.carbsG), fatG: round1(m.recipe.perServing.fatG) },
          })),
          coverage: menu.coverage.filter((c) => seesAll || c.memberId === me.memberId),
          warnings: menu.warnings.filter((w) => seesAll || !w.startsWith('coverage:') || w.startsWith(`coverage:${me.memberId}:`)),
        },
      };
    },
  };
}
