import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

describe('RF-ALI-RECEITA-006 Macros calculados da receita', () => {
  it('[RF-ALI-RECEITA-006] C01 Cálculo', async () => {
    // O cálculo é do comando (RN-ALI-RECEITA-004, teste do command-side); a consulta mostra o valor por porção guardado.
    const h = await makeHarness();
    const r = recipe({
      servings: 4,
      ingredients: [{ foodId: 'F1', measureId: 'gram', quantity: 400, name: 'Alimento de 100 kcal', measureName: 'gram', baseAmount: 400, baseUnit: 'g', values: { kcal: 400, proteinG: 0, carbsG: 100, fatG: 0 }, nutrients: {} }],
      perServing: { kcal: 100, proteinG: 0, carbsG: 25, fatG: 0 },
    });
    await seedRecipes(h.views, r);
    const reply = await h.get<Record<string, any>>(PEOPLE.marina, 'GetRecipe', { recipeId: r.recipeId });
    expect(reply.body.perServing.kcal).toBe(100);
  });

  it('[RF-ALI-RECEITA-006] C02 Sem digitação manual', async () => {
    // O contrato não tem campo de macros na receita: só ingredientes. Aqui, o detalhe traz os valores derivados.
    const h = await makeHarness();
    const r = recipe();
    await seedRecipes(h.views, r);
    const reply = await h.get<Record<string, any>>(PEOPLE.marina, 'GetRecipe', { recipeId: r.recipeId });
    expect(Object.keys(reply.body)).toContain('perServing');
    expect(reply.body.ingredients.every((i: { values: object }) => typeof i.values === 'object')).toBe(true);
  });
});
