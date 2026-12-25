// The weekly menu of a family for the operators (RF-BKO-API-003).
import AdminGetWeeklyMenu from '@mfp/contracts/nutrition/admin/queries/AdminGetWeeklyMenu.v1.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';
import { REASON, makeAdminHarness } from './admin-helpers.ts';
import { FAMILY, PEOPLE } from './helpers.ts';
import { WEEK, exampleMenu, seedMenu } from './menu-helpers.ts';

describe('management query of the weekly menu', () => {
  it('[RF-BKO-API-003] C01 Ler o cardápio: the menu the family sees, with its state', async () => {
    const { ask, get, views, trail } = await makeAdminHarness();
    await seedMenu(views, exampleMenu({ status: 'approved', approvedAt: '2026-12-06T12:00:00.000Z' }));
    const { menu: family } = (await get<{ menu: object }>(PEOPLE.guilherme, 'GetWeeklyMenu', { weekStart: WEEK })).body;
    for (const params of [{ weekStart: WEEK }, { date: '2026-12-09' }] as Record<string, string>[]) {
      const { status, body } = await ask(AdminGetWeeklyMenu, params);
      expect(status, JSON.stringify(body)).toBe(200);
      expect(body.menu).toEqual(family);
      expect(body.menu.status).toBe('approved');
      expect(body.menu.coverage).toHaveLength(2);
    }
    expect(trail.records.at(-1)).toMatchObject({ operation: 'AdminGetWeeklyMenu', operatorId: 'leo', familyId: FAMILY, reason: REASON, result: 'done' });
  });

  it('answers no menu, and refuses a wrong week, an unknown family, the curator and no reason', async () => {
    const { ask } = await makeAdminHarness();
    expect((await ask(AdminGetWeeklyMenu, { weekStart: WEEK })).body).toEqual({ menu: null });
    expect((await ask(AdminGetWeeklyMenu, { weekStart: '2026-12-09' })).body.code).toBe('invalid-week');
    expect(await ask(AdminGetWeeklyMenu, { weekStart: WEEK, familyId: 'nope' })).toMatchObject({ status: 404, body: { code: 'family-not-found' } });
    expect((await ask(AdminGetWeeklyMenu, { weekStart: WEEK }, { as: 'caio' })).status).toBe(403);
    expect((await ask(AdminGetWeeklyMenu, { weekStart: WEEK }, { reason: null })).status).toBe(400);
  });
});
