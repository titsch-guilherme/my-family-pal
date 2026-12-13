import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

describe('RF-ALI-RECEITA-009 Valores por ingrediente e nutrientes por porção', () => {
  it('[RF-ALI-RECEITA-009] C01 Conteúdo por porção', async () => {
    // Cada ingrediente traz quantidade e valores da receita inteira; a tela divide pelas porções (RN-ALI-RECEITA-010).
    const h = await makeHarness();
    const r = recipe();
    await seedRecipes(h.views, r);
    const body = (await h.get<Record<string, any>>(PEOPLE.marina, 'GetRecipe', { recipeId: r.recipeId })).body;
    const arroz = body.ingredients[1];
    expect(arroz).toMatchObject({ measureId: 'medida-escumadeira', quantity: 4, baseAmount: 360, baseUnit: 'g', values: { kcal: 460.8, proteinG: 9, carbsG: 100.8, fatG: 0.7 } });
    expect(arroz.values.kcal / body.servings).toBeCloseTo(115.2);
  });

  it('[RF-ALI-RECEITA-009] C02 Nutrientes por porção', async () => {
    const h = await makeHarness();
    const r = recipe();
    await seedRecipes(h.views, r);
    const body = (await h.get<Record<string, any>>(PEOPLE.marina, 'GetRecipe', { recipeId: r.recipeId })).body;
    expect(body.nutrientsPerServing).toEqual({ fiber: 4.94, sodium: 0.9 });
    // O frango não informa fibras nem sódio: a soma é parcial.
    expect(body.partialNutrients).toEqual(['fiber', 'sodium']);
  });
});
