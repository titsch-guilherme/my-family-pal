import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, exampleTargets, generate, menuOf, seedRecipes } from './menu-helpers.ts';

describe('RF-ALI-CARDAPIO-002 Gerar o cardápio da semana', () => {
  it('[RF-ALI-CARDAPIO-002] C01 Geração', async () => {
    const h = await makeHarness();
    const ids = await seedRecipes(h);
    await exampleTargets(h);
    const reply = await generate(h);
    expect(reply.status).toBe(200);
    const menu = menuOf(h)!;
    expect(menu).toMatchObject({ weekStart: WEEK, status: 'draft', menuId: reply.body.result.menuId, includeLateSnack: false });
    // 7 days x 4 meals, only family recipes, each in a meal it applies to (RN-ALI-CARDAPIO-003).
    expect(menu.meals).toHaveLength(28);
    const known = new Set(Object.values(ids));
    for (const m of menu.meals) {
      expect(known.has(m.recipe.recipeId)).toBe(true);
      const meals = m.meal === 'breakfast' ? ['breakfast'] : m.meal === 'afternoon_snack' ? ['afternoon_snack'] : ['lunch', 'dinner'];
      expect(meals).toContain(m.meal);
    }
    // At most twice a week (RN-ALI-CARDAPIO-006).
    const uses = new Map<string, number>();
    for (const m of menu.meals) uses.set(m.recipe.recipeId, (uses.get(m.recipe.recipeId) ?? 0) + 1);
    expect(Math.max(...uses.values())).toBeLessThanOrEqual(2);
    // Servings approach the targets: Guilherme 2,400 kcal, lunch 35% = 840 kcal over 600 per serving -> 1.5.
    const lunch = menu.meals.find((m: any) => m.date === WEEK && m.meal === 'lunch');
    expect(lunch.servings.find((s: any) => s.memberId === MEMBERS.guilherme)).toEqual({ memberId: MEMBERS.guilherme, servings: 1.5, manual: false });
    // Members without a target eat 1 serving (RN-ALI-CARDAPIO-004).
    expect(lunch.servings.find((s: any) => s.memberId === MEMBERS.lia).servings).toBe(1);
    // Coverage of each member with a target, per day (RF-ALI-CARDAPIO-003).
    expect(menu.coverage.filter((c: any) => c.date === WEEK).map((c: any) => c.memberId).sort()).toEqual([MEMBERS.guilherme, MEMBERS.marina]);
    expect(h.eventTypes().at(-1)).toBe('WeeklyMenuGenerated');
    expect(h.store.outbox.at(-1)!.data).toEqual({ menuId: menu.menuId, weekStart: WEEK, replaced: false, mealCount: 28 });
  });

  it('[RF-ALI-CARDAPIO-002] C02 Sem permissão', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    expect((await generate(h, WEEK, {}, PEOPLE.lia)).status).toBe(403);
    expect(menuOf(h)).toBeUndefined();
  });

  it('[RF-ALI-CARDAPIO-002] C03 Sem receitas', async () => {
    const h = await makeHarness();
    const reply = await generate(h);
    expect(reply.status).toBe(422);
    expect(reply.body.code).toBe('no-recipes');
    expect(menuOf(h)).toBeUndefined();
    // A week that does not start on Monday is refused.
    expect((await generate(h, '2026-12-08')).body.code).toBe('invalid-week');
    expect(FAMILY).toBeDefined();
  });
});
