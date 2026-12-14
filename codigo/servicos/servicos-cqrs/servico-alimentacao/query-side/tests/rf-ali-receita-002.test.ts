import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

describe('RF-ALI-RECEITA-002 Ver receita', () => {
  it('[RF-ALI-RECEITA-002] C01 Detalhe', async () => {
    const h = await makeHarness();
    const r = recipe();
    await seedRecipes(h.views, r);
    const reply = await h.get<Record<string, any>>(PEOPLE.marina, 'GetRecipe', { recipeId: r.recipeId });
    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ name: 'Frango grelhado, arroz e feijão', meals: ['lunch', 'dinner'], prepMinutes: 40, servings: 4, instructions: '1. Grelhe o frango. 2. Sirva com o arroz e o feijão.' });
    expect(reply.body.ingredients.map((i: { name: string; quantity: number; measureName: string }) => `${i.quantity} ${i.measureName} ${i.name}`)).toEqual([
      '400 gram Peito de frango grelhado',
      '4 escumadeira Arroz branco cozido',
      '2 concha Feijão carioca cozido',
    ]);
    expect(reply.body.perServing).toEqual({ kcal: 312.7, proteinG: 35.3, carbsG: 31.2, fatG: 4.2 });
    expect((await h.get(PEOPLE.marina, 'GetRecipe', { recipeId: 'nao-existe' })).status).toBe(404);
  });

  it('[RF-ALI-RECEITA-002] C02 Dependente com conta vinculada', async () => {
    // O dependente lê a receita; as ações de editar e excluir são recusadas pelos comandos (RN-ALI-RECEITA-001).
    const h = await makeHarness();
    const r = recipe();
    await seedRecipes(h.views, r);
    const reply = await h.get<Record<string, any>>(PEOPLE.lia, 'GetRecipe', { recipeId: r.recipeId });
    expect(reply.status).toBe(200);
    expect(reply.body.name).toBe(r.name);
  });
});
