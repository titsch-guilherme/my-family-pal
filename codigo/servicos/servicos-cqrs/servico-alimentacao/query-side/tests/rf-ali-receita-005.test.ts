import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';
import { exampleMenu, seedMenu, WEEK } from './menu-helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

describe('RF-ALI-RECEITA-005 Excluir receita (e RF-ALI-RECEITA-004 C02): semanas em que a receita aparece', () => {
  it('[RF-ALI-RECEITA-005] C02 Receita em cardápio vigente: GetRecipe cita as semanas ainda não encerradas cujo cardápio a usa', async () => {
    const h = await makeHarness();
    const r = recipe();
    await seedRecipes(h.views, r);
    const withRecipe = (weekStart: string) => {
      const base = exampleMenu({ weekStart, menuId: `MENU-${weekStart}` });
      return { ...base, meals: [...base.meals, { date: weekStart, meal: 'dinner' as const, recipe: { recipeId: r.recipeId, name: r.name, perServing: { kcal: 312.7, proteinG: 35.3, carbsG: 31.2, fatG: 4.2 } }, servings: [] }] };
    };
    await seedMenu(h.views, withRecipe(WEEK));
    await seedMenu(h.views, withRecipe('2026-11-23'));
    await seedMenu(h.views, exampleMenu({ weekStart: '2026-12-14', menuId: 'MENU-NEXT' }));
    const reply = await h.get<Record<string, any>>(PEOPLE.marina, 'GetRecipe', { recipeId: r.recipeId });
    expect(reply.status).toBe(200);
    expect(reply.body.menuWeeks).toEqual([WEEK]);
    const other = await h.get<Record<string, any>>(PEOPLE.marina, 'GetRecipe', { recipeId: r.recipeId.replace(/.$/, 'x') });
    expect(other.status).toBe(404);
  });
});
