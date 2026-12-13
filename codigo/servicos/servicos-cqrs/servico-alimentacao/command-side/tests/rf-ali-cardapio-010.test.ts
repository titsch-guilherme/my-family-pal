import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, exampleTargets, generate, mealOf, menuOf, seedRecipes } from './menu-helpers.ts';

describe('RF-ALI-CARDAPIO-010 Replicar (duplicar) uma refeição', () => {
  it('[RF-ALI-CARDAPIO-010] C01 Replicar uma refeição', async () => {
    const h = await makeHarness();
    const ids = await seedRecipes(h);
    await exampleTargets(h);
    const { menuId } = (await generate(h)).body.result;
    await h.ok(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: WEEK, meal: 'dinner', recipeId: ids['Frango ao curry com arroz integral'] });
    await h.ok(PEOPLE.guilherme, 'DuplicateMeal', { familyId: FAMILY, menuId, from: { date: WEEK, meal: 'dinner' }, to: [{ date: '2026-12-08', meal: 'lunch' }] });
    const monday = mealOf(h, WEEK, 'dinner')!;
    const tuesday = mealOf(h, '2026-12-08', 'lunch')!;
    expect(tuesday.recipe).toEqual(monday.recipe);
    expect(tuesday.servings).toEqual(monday.servings);
    // Tuesday's coverage follows the copy.
    const coverage = menuOf(h)!.coverage.find((c: any) => c.memberId === MEMBERS.guilherme && c.date === '2026-12-08');
    expect(coverage.percent.kcal).toBeGreaterThan(0);
    expect(h.store.outbox.at(-1)!.data).toEqual({ menuId, weekStart: WEEK, changed: [{ date: '2026-12-08', meal: 'lunch' }] });
    expect((await h.send(PEOPLE.guilherme, 'DuplicateMeal', { familyId: FAMILY, menuId, from: { date: WEEK, meal: 'dinner' }, to: [{ date: '2026-12-21', meal: 'lunch' }] })).body.code).toBe('date-outside-week');
  });

  it('[RF-ALI-CARDAPIO-010] C02 Cópia independente', async () => {
    const h = await makeHarness();
    const ids = await seedRecipes(h);
    const { menuId } = (await generate(h)).body.result;
    await h.ok(PEOPLE.guilherme, 'DuplicateMeal', { familyId: FAMILY, menuId, from: { date: WEEK, meal: 'dinner' }, to: [{ date: '2026-12-08', meal: 'lunch' }] });
    const copied = mealOf(h, '2026-12-08', 'lunch')!.recipe.name;
    await h.ok(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: WEEK, meal: 'dinner', recipeId: ids['Feijoada light'] });
    await h.ok(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: WEEK, meal: 'dinner' });
    expect(mealOf(h, WEEK, 'dinner')).toBeUndefined();
    expect(mealOf(h, '2026-12-08', 'lunch')!.recipe.name).toBe(copied);
  });
});
