// QRY-AdminGetWeeklyMenu (RF-BKO-API-003): the menu the family sees, for the operators.

import { NUTRITION_READ_SCOPES } from '@mfp/contracts/nutrition/read-scopes.ts';
import { teamMayRead } from '../domain/access.ts';
import type { ReadModel } from '../ports/read-model.ts';
import { findMenu, menuView, type WeeklyMenuQuery } from './menu-queries.ts';
import { assertCaughtUp } from './read-your-writes.ts';

export const createAdminMenuQueries = (views: ReadModel) => ({
  /** With the coverage and every warning, as an adult of the family sees it (DEC-1502). */
  getWeeklyMenu: async (q: WeeklyMenuQuery) => {
    await assertCaughtUp(views, NUTRITION_READ_SCOPES.GetWeeklyMenu, q, teamMayRead);
    await teamMayRead(views, q.actor, q.familyId);
    const menu = await findMenu(views, q);
    return { menu: menu ? menuView(menu, menu) : null };
  },
});

export type AdminMenuQueries = ReturnType<typeof createAdminMenuQueries>;
