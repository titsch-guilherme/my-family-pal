import type { CloudEvent } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import type { MenuRecord } from '../src/application/menu-queries.ts';
import { FAMILY, MEMBERS, PEOPLE, foodEvent, makeHarness } from './helpers.ts';
import { WEEK, exampleMenu } from './menu-helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

const DAY = '2026-12-09';
const nutritionEvent = (name: string, id: string): CloudEvent => ({ ...foodEvent('FoodDeleted', 'x', id), type: `mfp.nutrition.${name}.v1`, data: { menuId: 'MENU-1', weekStart: WEEK } });

const discarded = async () => {
  const h = await makeHarness();
  await seedRecipes(h.views, recipe({ recipeId: 'R-CURRY' }));
  const put = (version: number, data: object) => h.source.putRecord({ familyId: FAMILY, kind: 'menu', id: WEEK, version, data });
  const generated = async (version: number, over: Partial<MenuRecord> = {}) => {
    put(version, exampleMenu({ version, ...over }));
    await h.container.project(nutritionEvent('WeeklyMenuGenerated', `E${version}`));
  };
  await generated(1);
  const menu = async (versions?: string) => h.get<{ menu: { menuId: string } | null }>(PEOPLE.guilherme, 'GetWeeklyMenu', { weekStart: WEEK, ...(versions ? { versions } : {}) });
  expect((await menu()).body.menu).not.toBeNull();
  put(2, { familyId: FAMILY, menuId: 'MENU-1', weekStart: WEEK, status: 'discarded', discardedBy: MEMBERS.guilherme, discardedAt: '2026-12-08T12:00:00.000Z', version: 2 });
  return { h, menu, generated, project: () => h.container.project(nutritionEvent('WeeklyMenuDiscarded', 'E2')) };
};

describe('RF-ALI-CARDAPIO-020 Descartar o cardápio da semana (consultas)', () => {
  it('[RF-ALI-CARDAPIO-020] C01 Descartar: the week has no menu, once the projection has it', async () => {
    const { h, menu, project } = await discarded();
    expect((await menu(`menu/${WEEK}:2`)).status).toBe(409);
    expect(await project()).toBe('applied');
    expect(await menu(`menu/${WEEK}:2`)).toMatchObject({ status: 200, body: { menu: null } });
    // The recipe no longer says that a menu uses it.
    expect((await h.get<{ menuWeeks: string[] }>(PEOPLE.guilherme, 'GetRecipe', { recipeId: 'R-CURRY' })).body.menuWeeks).toEqual([]);
  });

  it('[RF-ALI-CARDAPIO-020] C03 O diário não muda: nothing planned is offered', async () => {
    const { h, project } = await discarded();
    const planned = async () => (await h.get<{ plannedMeals: unknown[] }>(PEOPLE.guilherme, 'GetFoodDiary', { memberId: MEMBERS.guilherme, date: DAY })).body;
    expect(JSON.stringify(await planned())).toContain('R-CURRY');
    await project();
    expect(JSON.stringify(await planned())).not.toContain('R-CURRY');
  });

  it('[RF-ALI-CARDAPIO-020] C05 Criar outro depois de descartar: the new menu is read, and the first-use guide does not come back', async () => {
    const { h, menu, generated, project } = await discarded();
    await project();
    expect((await h.get<{ visible: boolean }>(PEOPLE.guilherme, 'GetMenuSetupGuide', {})).body.visible).toBe(false);
    // Read right after generating: not the week without a menu, but the new one.
    expect((await menu(`menu/${WEEK}:3`)).status).toBe(409);
    await generated(3, { menuId: 'MENU-2' });
    expect((await menu(`menu/${WEEK}:3`)).body.menu).toMatchObject({ menuId: 'MENU-2' });
  });
});
