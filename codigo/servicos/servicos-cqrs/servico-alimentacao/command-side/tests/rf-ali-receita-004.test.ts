import { describe, expect, it } from 'vitest';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';
import { CEM_KCAL, FRANGO, recipeOf } from './recipe-helpers.ts';

const strogonoff = (creme: string, quantity: number) => ({
  familyId: FAMILY,
  name: 'Strogonoff leve de carne',
  servings: 2,
  meals: ['lunch', 'dinner'],
  ingredients: [
    { foodId: FRANGO, measureId: 'gram', quantity: 300 },
    { foodId: creme, measureId: 'gram', quantity },
  ],
});

describe('RF-ALI-RECEITA-004 Editar receita', () => {
  it('[RF-ALI-RECEITA-004] C01 Alterar ingrediente', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', CEM_KCAL);
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', strogonoff(foodId, 100));
    // 300 g de frango (495 kcal) + 100 g de creme (100 kcal) em 2 porções.
    expect(recipeOf(h, recipeId)!.perServing.kcal).toBe(297.5);
    await h.ok(PEOPLE.guilherme, 'UpdateRecipe', { familyId: FAMILY, recipeId, ingredients: strogonoff(foodId, 60).ingredients });
    expect(recipeOf(h, recipeId)!.perServing.kcal).toBe(277.5);
    expect(recipeOf(h, recipeId)!.version).toBe(2);
    // Editar o alimento recalcula as receitas que o usam (RN-ALI-RECEITA-005).
    await h.ok(PEOPLE.marina, 'UpdateFood', { familyId: FAMILY, foodId, values: { kcal: 200, proteinG: 2, carbsG: 4, fatG: 8 } });
    expect(recipeOf(h, recipeId)!.perServing.kcal).toBe(307.5);
    expect(h.eventTypes()).toEqual(['FoodCreated', 'RecipeCreated', 'RecipeUpdated', 'FoodUpdated', 'RecipeUpdated']);
    // Dependente não edita (RN-ALI-RECEITA-001).
    expect((await h.send(PEOPLE.lia, 'UpdateRecipe', { familyId: FAMILY, recipeId, servings: 3 })).status).toBe(403);
  });

  it('[RF-ALI-RECEITA-004] C02 Cardápios existentes', async () => {
    // Cardápios guardam cópia do nome e dos macros (RN-ALI-RECEITA-006): a edição muda só o registro da receita.
    // O aviso de regenerar o cardápio é da tela; aqui, só a receita muda de versão.
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', CEM_KCAL);
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', strogonoff(foodId, 100));
    await h.ok(PEOPLE.marina, 'UpdateRecipe', { familyId: FAMILY, recipeId, name: 'Strogonoff de carne' });
    const menus = [...h.store.records.keys()].filter((k) => k.includes('#menu#'));
    expect(menus).toEqual([]);
    expect(recipeOf(h, recipeId)!.name).toBe('Strogonoff de carne');
  });
});
