import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { VARIED, exampleTargets, generate, mealOf, menuOf, seedRecipes } from './menu-helpers.ts';

const restrict = (h: Awaited<ReturnType<typeof makeHarness>>, memberId: string, body: object) =>
  h.ok(PEOPLE.guilherme, 'SetDietaryRestrictions', { familyId: FAMILY, memberId, ...body });

describe('RF-ALI-RESTRICAO-004 Cardápio respeita as restrições de quem come', () => {
  it('[RF-ALI-RESTRICAO-004] C01 Receita com alérgeno fica de fora', async () => {
    const h = await makeHarness();
    await seedRecipes(h, [...VARIED, { name: 'Frango xadrez com amendoim', meals: ['lunch', 'dinner'], kcal: 600, allergens: ['peanut'] }]);
    await restrict(h, MEMBERS.lia, { restrictions: ['allergy-peanut'] });
    await generate(h);
    expect(menuOf(h)!.meals.some((m: any) => m.recipe.name === 'Frango xadrez com amendoim')).toBe(false);
  });

  it('[RF-ALI-RESTRICAO-004] C02 Dieta de um membro', async () => {
    const h = await makeHarness();
    const meat = VARIED.map((r) => (r.meals.includes('lunch') && r.name !== 'Salada de grão-de-bico' ? { ...r, notForDiets: ['vegetarian', 'vegan'] } : r));
    await seedRecipes(h, meat);
    await restrict(h, MEMBERS.marina, { diet: 'vegetarian', restrictions: [] });
    await generate(h);
    const main = menuOf(h)!.meals.filter((m: any) => m.meal === 'lunch' || m.meal === 'dinner');
    expect(main.every((m: any) => !m.recipe.notForDiets.includes('vegetarian'))).toBe(true);
    expect(new Set(main.map((m: any) => m.recipe.name))).toEqual(new Set(['Salada de grão-de-bico']));
  });

  it('[RF-ALI-RESTRICAO-004] C03 Poucas receitas compatíveis', async () => {
    const h = await makeHarness();
    const snacks = VARIED.map((r) => (r.meals.includes('afternoon_snack') ? { ...r, allergens: ['milk'] } : r));
    await seedRecipes(h, snacks);
    await restrict(h, MEMBERS.guilherme, { restrictions: ['lactose-intolerance'] });
    const { result } = (await generate(h)).body;
    expect(result.warnings).toContain('restrictions:allergen:milk');
    expect(menuOf(h)!.meals.some((m: any) => m.meal === 'afternoon_snack')).toBe(false);
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita', async () => {
    // The screen warns and asks for confirmation (RF-ALI-RESTRICAO-004 C04, DEC-117); the service keeps the recipe's
    // allergens for that warning and, once confirmed, takes the swap: the restriction filters the generation, not a
    // swap someone chose.
    const h = await makeHarness();
    const ids = await seedRecipes(h, [...VARIED, { name: 'Frango xadrez com amendoim', meals: ['lunch', 'dinner'], kcal: 600, allergens: ['peanut'] }]);
    await exampleTargets(h);
    await restrict(h, MEMBERS.lia, { restrictions: ['allergy-peanut'] });
    const { menuId } = (await generate(h)).body.result;
    await h.ok(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: '2026-12-10', meal: 'lunch', recipeId: ids['Frango xadrez com amendoim'] });
    const lunch = mealOf(h, '2026-12-10', 'lunch')!;
    expect(lunch.recipe.recipeId).toBe(ids['Frango xadrez com amendoim']);
    expect(lunch.recipe.allergens).toContain('peanut');
  });
});
