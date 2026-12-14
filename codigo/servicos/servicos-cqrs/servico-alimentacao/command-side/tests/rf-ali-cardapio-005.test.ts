import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, exampleTargets, generate, mealOf, menuOf, seedRecipes, setTargets } from './menu-helpers.ts';

describe('RF-ALI-CARDAPIO-005 Aprovar o cardápio', () => {
  it('[RF-ALI-CARDAPIO-005] C01 Aprovação', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    await exampleTargets(h);
    const { menuId } = (await generate(h)).body.result;
    expect((await h.send(PEOPLE.lia, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId })).status).toBe(403);
    await h.ok(PEOPLE.marina, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId });
    const menu = menuOf(h)!;
    expect(menu).toMatchObject({ status: 'approved', approvedBy: MEMBERS.marina, approvedAt: '2026-12-08T12:00:00.000Z' });
    // The targets of that moment are kept (RN-ALI-CARDAPIO-010): a later change of target does not touch them.
    expect(menu.approvedTargets[MEMBERS.marina]).toMatchObject({ proteinG: 120 });
    await setTargets(h, MEMBERS.marina, { mode: 'grams', proteinG: 150, carbsG: null, fatG: null }, PEOPLE.marina);
    expect(menuOf(h)!.approvedTargets[MEMBERS.marina]).toMatchObject({ proteinG: 120 });
    expect(h.store.outbox.at(-2)!.data).toEqual({ menuId, weekStart: WEEK });
    expect((await h.send(PEOPLE.marina, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId })).body.code).toBe('already-approved');
  });

  it('[RF-ALI-CARDAPIO-005] C02 Edição de cardápio aprovado', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    await exampleTargets(h);
    const { menuId } = (await generate(h)).body.result;
    await h.ok(PEOPLE.marina, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId });
    await h.ok(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: '2026-12-10', meal: 'lunch', servings: [{ memberId: MEMBERS.guilherme, servings: 2 }] });
    const menu = menuOf(h)!;
    expect(menu.status).toBe('approved');
    expect(menu.changes).toEqual([{ at: '2026-12-08T12:00:00.000Z', by: MEMBERS.guilherme, date: '2026-12-10', meal: 'lunch' }]);
    expect(mealOf(h, '2026-12-10', 'lunch')!.servings.find((s: any) => s.memberId === MEMBERS.guilherme).servings).toBe(2);
  });
});
