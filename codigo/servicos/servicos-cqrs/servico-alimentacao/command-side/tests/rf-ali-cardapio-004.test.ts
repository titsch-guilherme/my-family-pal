import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, exampleTargets, generate, mealOf, menuOf, seedRecipes } from './menu-helpers.ts';

const WEDNESDAY = '2026-12-09';

describe('RF-ALI-CARDAPIO-004 Ajustar uma refeição', () => {
  it('[RF-ALI-CARDAPIO-004] C01 Trocar a receita', async () => {
    const h = await makeHarness();
    const ids = await seedRecipes(h, [
      { name: 'Frango ao curry com arroz integral', meals: ['lunch', 'dinner'], kcal: 600 },
      { name: 'Sopa de legumes com frango', meals: ['dinner'], kcal: 300 },
    ]);
    await exampleTargets(h);
    const { menuId } = (await generate(h)).body.result;
    // Wednesday's dinner starts with the curry.
    await h.ok(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: WEDNESDAY, meal: 'dinner', recipeId: ids['Frango ao curry com arroz integral'] });
    const before = mealOf(h, WEDNESDAY, 'dinner')!;
    await h.ok(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: WEDNESDAY, meal: 'dinner', recipeId: ids['Sopa de legumes com frango'] });
    const after = mealOf(h, WEDNESDAY, 'dinner')!;
    expect(after.recipe.name).toBe('Sopa de legumes com frango');
    // Dinner is 30% of 2,400 kcal = 720 kcal: 300 kcal per serving -> 2.5 servings for Guilherme (was 1.25 of 600).
    expect(before.servings.find((s: any) => s.memberId === MEMBERS.guilherme).servings).toBe(1.25);
    expect(after.servings.find((s: any) => s.memberId === MEMBERS.guilherme).servings).toBe(2.5);
    const coverage = menuOf(h)!.coverage.find((c: any) => c.memberId === MEMBERS.guilherme && c.date === WEDNESDAY);
    expect(coverage.percent.kcal).toBe(Math.round(((600 * 1.5 + 300 * 2.5) / 2400) * 100));
    expect(h.eventTypes().at(-1)).toBe('WeeklyMenuUpdated');
    expect(h.store.outbox.at(-1)!.data).toEqual({ menuId, weekStart: WEEK, changed: [{ date: WEDNESDAY, meal: 'dinner' }] });
    // Dependents only view (RN-ALI-CARDAPIO-013).
    expect((await h.send(PEOPLE.lia, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: WEDNESDAY, meal: 'dinner', recipeId: ids['Sopa de legumes com frango'] })).status).toBe(403);
  });

  it('[RF-ALI-CARDAPIO-004] C02 Ajustar porção manualmente', async () => {
    const h = await makeHarness();
    const ids = await seedRecipes(h, [
      { name: 'Frango ao curry com arroz integral', meals: ['lunch', 'dinner'], kcal: 600 },
      { name: 'Sopa de legumes com frango', meals: ['dinner'], kcal: 300 },
    ]);
    await exampleTargets(h);
    const { menuId } = (await generate(h)).body.result;
    await h.ok(PEOPLE.marina, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: WEDNESDAY, meal: 'lunch', servings: [{ memberId: MEMBERS.marina, servings: 1.5 }] });
    const lunch = mealOf(h, WEDNESDAY, 'lunch')!;
    expect(lunch.servings.find((s: any) => s.memberId === MEMBERS.marina)).toEqual({ memberId: MEMBERS.marina, servings: 1.5, manual: true });
    expect(lunch.servings.find((s: any) => s.memberId === MEMBERS.guilherme).manual).toBe(false);
    // The manual serving stays when the recipe changes (RN-ALI-CARDAPIO-009); the automatic ones are recomputed.
    await h.ok(PEOPLE.marina, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: WEDNESDAY, meal: 'lunch', recipeId: ids['Sopa de legumes com frango'] });
    expect(mealOf(h, WEDNESDAY, 'lunch')!.servings.find((s: any) => s.memberId === MEMBERS.marina)).toEqual({ memberId: MEMBERS.marina, servings: 1.5, manual: true });
    // Servings outside 0.5 to 3 or off the 0.25 step are refused by the contract.
    expect((await h.send(PEOPLE.marina, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: WEDNESDAY, meal: 'lunch', servings: [{ memberId: MEMBERS.marina, servings: 3.5 }] })).status).toBe(400);
    // Removing a meal: neither recipe nor servings.
    await h.ok(PEOPLE.marina, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: WEDNESDAY, meal: 'lunch' });
    expect(mealOf(h, WEDNESDAY, 'lunch')).toBeUndefined();
  });

  it('[RF-ALI-CARDAPIO-004] C03 Receita de categoria incompatível', async () => {
    // The client asks for the confirmation; the service accepts a recipe outside the meals it applies to.
    const h = await makeHarness();
    const ids = await seedRecipes(h, [
      { name: 'Frango ao curry com arroz integral', meals: ['lunch', 'dinner'], kcal: 600 },
      { name: 'Iogurte com frutas', meals: ['afternoon_snack'], kcal: 200 },
    ]);
    const { menuId } = (await generate(h)).body.result;
    await h.ok(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: WEDNESDAY, meal: 'dinner', recipeId: ids['Iogurte com frutas'] });
    expect(mealOf(h, WEDNESDAY, 'dinner')!.recipe.name).toBe('Iogurte com frutas');
  });
});
