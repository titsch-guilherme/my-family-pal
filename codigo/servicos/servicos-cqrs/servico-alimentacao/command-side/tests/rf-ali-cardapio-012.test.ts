import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { NEXT_WEEK, WEEK, exampleTargets, generate, menuOf, seedRecipes } from './menu-helpers.ts';

describe('RF-ALI-CARDAPIO-012 Replicar (duplicar) um cardápio semanal anterior', () => {
  it('[RF-ALI-CARDAPIO-012] C01 Replicar a semana passada', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    await exampleTargets(h);
    const { menuId } = (await generate(h)).body.result;
    await h.ok(PEOPLE.guilherme, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId });
    const copy = { familyId: FAMILY, sourceWeekStart: WEEK, targetWeekStart: NEXT_WEEK };
    await h.ok(PEOPLE.guilherme, 'DuplicateWeeklyMenu', copy);
    const source = menuOf(h)!;
    const target = menuOf(h, NEXT_WEEK)!;
    expect(target.status).toBe('draft');
    expect(target.menuId).not.toBe(source.menuId);
    expect(target.meals.map((m: any) => [m.meal, m.recipe.name])).toEqual(source.meals.map((m: any) => [m.meal, m.recipe.name]));
    expect(target.meals[0].date).toBe(NEXT_WEEK);
    expect(target.coverage.find((c: any) => c.memberId === MEMBERS.guilherme && c.date === NEXT_WEEK)).toBeDefined();
    expect(h.store.outbox.at(-1)!.type).toBe('mfp.nutrition.WeeklyMenuGenerated.v1');
    // The target week already has a menu now: replacing needs the confirmation.
    expect((await h.send(PEOPLE.guilherme, 'DuplicateWeeklyMenu', copy)).body.code).toBe('menu-exists');
    expect((await h.send(PEOPLE.guilherme, 'DuplicateWeeklyMenu', { ...copy, replaceExisting: true })).status).toBe(200);
    expect((await h.send(PEOPLE.lia, 'DuplicateWeeklyMenu', { ...copy, replaceExisting: true })).status).toBe(403);
  });
});
