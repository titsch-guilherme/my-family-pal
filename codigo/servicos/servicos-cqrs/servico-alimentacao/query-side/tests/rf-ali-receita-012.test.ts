import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

describe('RF-ALI-RECEITA-012 Marcar um ingrediente como flexível', () => {
  it('[RF-ALI-RECEITA-012] C01 Marcar como flexível', async () => {
    const h = await makeHarness();
    const { ingredients } = recipe();
    const r = recipe({ ingredients: ingredients.map((i) => (i.name === 'Arroz branco cozido' ? { ...i, flexible: true } : i)) });
    await seedRecipes(h.views, r);
    const { body } = await h.get<{ ingredients: Array<{ name: string; flexible: boolean }> }>(PEOPLE.marina, 'GetRecipe', { recipeId: r.recipeId });
    expect(body.ingredients.map((i) => [i.name, i.flexible])).toEqual([
      ['Peito de frango grelhado', false],
      ['Arroz branco cozido', true],
      ['Feijão carioca cozido', false],
    ]);
  });
});
