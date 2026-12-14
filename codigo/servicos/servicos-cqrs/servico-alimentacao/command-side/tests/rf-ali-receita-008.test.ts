import { describe, expect, it } from 'vitest';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';
import { ARROZ, MOLHO_INGLES, recipeOf } from './recipe-helpers.ts';

describe('RF-ALI-RECEITA-008 Ingrediente numa medida do alimento', () => {
  it('[RF-ALI-RECEITA-008] C01 Ingrediente em colher de sopa', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', MOLHO_INGLES);
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', {
      familyId: FAMILY,
      name: 'Molho para salada',
      servings: 1,
      meals: ['lunch'],
      ingredients: [{ foodId, measureId: 'tablespoon', quantity: 0.5 }],
    });
    const [ingredient] = recipeOf(h, recipeId)!.ingredients;
    expect(ingredient).toMatchObject({ measureId: 'tablespoon', measureName: 'tablespoon', quantity: 0.5, baseAmount: 7.5, baseUnit: 'mL' });
    // 7,5 mL de 78 kcal/100 mL.
    expect(ingredient.values.kcal).toBe(5.9);
  });

  it('[RF-ALI-RECEITA-008] C02 Medida que o alimento não tem', async () => {
    // Arroz é sólido sem densidade: só gramas e as medidas próprias; colher de sopa universal (mL) é recusada.
    const h = await makeHarness();
    const reply = await h.send(PEOPLE.marina, 'CreateRecipe', {
      familyId: FAMILY,
      name: 'Arroz',
      servings: 1,
      meals: ['lunch'],
      ingredients: [{ foodId: ARROZ, measureId: 'tablespoon', quantity: 1 }],
    });
    expect(reply.status).toBe(422);
    expect(reply.body.type).toMatch(/invalid-measure$/);
  });
});
