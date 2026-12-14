import { describe, expect, it } from 'vitest';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';
import { ARROZ, IOGURTE, RECIPE, recipeOf } from './recipe-helpers.ts';

const PANQUECA = {
  familyId: FAMILY,
  name: 'Panqueca de banana e aveia',
  servings: 3,
  prepMinutes: 20,
  meals: ['breakfast', 'afternoon_snack', 'late_snack'],
  ingredients: [{ foodId: IOGURTE, measureId: 'gram', quantity: 240 }],
};

describe('RF-ALI-RECEITA-003 Criar receita', () => {
  it('[RF-ALI-RECEITA-003] C01 Receita válida', async () => {
    const h = await makeHarness();
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', PANQUECA);
    const recipe = recipeOf(h, recipeId)!;
    expect(recipe).toMatchObject({ name: 'Panqueca de banana e aveia', servings: 3, prepMinutes: 20, createdBy: 'M-MARINA', allergens: ['milk'] });
    // 240 g de iogurte (61 kcal/100 g) = 146,4 kcal; por porção 48,8 kcal.
    expect(recipe.perServing).toEqual({ kcal: 48.8, proteinG: 2.8, carbsG: 3.8, fatG: 2.3 });
    expect(h.eventTypes()).toEqual(['RecipeCreated']);
  });

  it('[RF-ALI-RECEITA-003] C02 Sem ingredientes', async () => {
    const h = await makeHarness();
    const reply = await h.send(PEOPLE.marina, 'CreateRecipe', { ...PANQUECA, ingredients: [] });
    expect(reply.status).toBe(400);
    expect(h.eventTypes()).toEqual([]);
  });

  it('[RF-ALI-RECEITA-003] C03 Sem refeição marcada', async () => {
    const h = await makeHarness();
    expect((await h.send(PEOPLE.marina, 'CreateRecipe', { ...PANQUECA, meals: [] })).status).toBe(400);
    expect(h.eventTypes()).toEqual([]);
  });

  it('[RF-ALI-RECEITA-003] C04 Receita em mais de uma refeição', async () => {
    // O serviço guarda as refeições em que a receita se aplica; o cardápio só a coloca nelas (RN-ALI-CARDAPIO-003).
    const h = await makeHarness();
    const panqueca = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', PANQUECA);
    const curry = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', RECIPE);
    expect(recipeOf(h, panqueca.recipeId)!.meals).toEqual(['breakfast', 'afternoon_snack', 'late_snack']);
    expect(recipeOf(h, curry.recipeId)!.meals).toEqual(['lunch', 'dinner']);
  });

  it('[RF-ALI-RECEITA-003] C05 Ingrediente inexistente', async () => {
    // Ingrediente que não está nos catálogos é recusado; o app oferece cadastrar o alimento antes (RF-ALI-ALIMENTO-005).
    const h = await makeHarness();
    const reply = await h.send(PEOPLE.marina, 'CreateRecipe', { ...PANQUECA, ingredients: [{ foodId: 'nao-existe', measureId: 'gram', quantity: 10 }] });
    expect(reply.status).toBe(422);
    expect(reply.body.type).toMatch(/food-not-found$/);
    const repeated = await h.send(PEOPLE.marina, 'CreateRecipe', {
      ...PANQUECA,
      ingredients: [
        { foodId: ARROZ, measureId: 'gram', quantity: 10 },
        { foodId: ARROZ, measureId: 'gram', quantity: 20 },
      ],
    });
    expect(repeated.body.type).toMatch(/duplicate-ingredient$/);
  });

  it('[RF-ALI-RECEITA-003] C06 Sem permissão', async () => {
    const h = await makeHarness();
    expect((await h.send(PEOPLE.lia, 'CreateRecipe', PANQUECA)).status).toBe(403);
    expect((await h.send(PEOPLE.outsider, 'CreateRecipe', PANQUECA)).status).toBe(403);
    expect(h.eventTypes()).toEqual([]);
  });
});
