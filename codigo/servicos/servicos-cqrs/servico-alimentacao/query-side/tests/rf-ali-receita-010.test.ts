import { describe, expect, it } from 'vitest';
import { DynamoBaseRecipes } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { PEOPLE, makeHarness } from './helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

type Page = { items: Array<Record<string, any>>; nextCursor: string | null };
const PT = { locale: 'pt-BR' };
const names = (page: Page) => page.items.map((r) => r.name);

describe('RF-ALI-RECEITA-010 Ver as receitas do app e adicionar à família', () => {
  it('[RF-ALI-RECEITA-010] C01 Ver as receitas do app', async () => {
    const h = await makeHarness();
    const all = await h.get<Page>(PEOPLE.guilherme, 'SearchBaseRecipes', PT);
    expect(all.status).toBe(200);
    // By name, without the one the product team withdrew.
    expect(names(all.body)).toEqual(['Arroz branco soltinho', 'Feijão caseiro', 'Iogurte batido com laranja', 'Peito de frango grelhado']);
    expect(all.body.items[1]).toEqual({
      baseRecipeId: 'receita-feijao-caseiro',
      name: 'Feijão caseiro',
      servings: 7,
      meals: ['lunch', 'dinner'],
      perServing: { kcal: 151.2, proteinG: 9.4, carbsG: 28, fatG: 0 },
      allergens: [],
      familyRecipeId: null,
    });
    const breakfast = await h.get<Page>(PEOPLE.guilherme, 'SearchBaseRecipes', { ...PT, meal: 'breakfast' });
    expect(names(breakfast.body)).toEqual(['Iogurte batido com laranja']);
    expect(breakfast.body.items[0]!.allergens).toEqual(['milk']);
    expect(names((await h.get<Page>(PEOPLE.guilherme, 'SearchBaseRecipes', { ...PT, text: 'feijao' })).body)).toEqual(['Feijão caseiro']);
    expect(names((await h.get<Page>(PEOPLE.guilherme, 'SearchBaseRecipes', { locale: 'en-US', text: 'beans' })).body)).toEqual(['Homemade beans']);
  });

  it('[RF-ALI-RECEITA-010] C01 a dependent sees them, whoever is not of the family does not', async () => {
    const h = await makeHarness();
    expect((await h.get<Page>(PEOPLE.lia, 'SearchBaseRecipes', PT)).body.items).toHaveLength(4);
    expect((await h.get(PEOPLE.outsider, 'SearchBaseRecipes', PT)).status).toBe(403);
    expect((await h.get(PEOPLE.outsider, 'GetBaseRecipe', { baseRecipeId: 'receita-feijao-caseiro' })).status).toBe(403);
    expect((await h.get(PEOPLE.guilherme, 'SearchBaseRecipes', { ...PT, cursor: 'xyz' })).status).toBe(400);
  });

  it('[RF-ALI-RECEITA-010] C02 Ver uma receita do app', async () => {
    const h = await makeHarness();
    const reply = await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetBaseRecipe', { ...PT, baseRecipeId: 'receita-iogurte-batido-com-laranja' });
    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ name: 'Iogurte batido com laranja', servings: 2, meals: ['breakfast', 'afternoon_snack', 'late_snack'], perServing: { kcal: 148.7 }, familyRecipeId: null });
    expect(reply.body.ingredients.map((i: Record<string, unknown>) => [i.quantity, i.baseUnit, i.foodId])).toEqual([
      [340, 'g', 'alimento-iogurte-natural-integral'],
      [200, 'mL', 'alimento-suco-de-laranja'],
    ]);
    // No preparation method and no address of another site (DEC-521).
    const list = await h.get<Page>(PEOPLE.guilherme, 'SearchBaseRecipes', PT);
    expect(JSON.stringify([reply.body, list.body])).not.toMatch(/https?:|sourceUrl|instructions/);
    for (const baseRecipeId of ['nao-existe', 'receita-retirada']) {
      expect((await h.get(PEOPLE.guilherme, 'GetBaseRecipe', { baseRecipeId })).status, baseRecipeId).toBe(404);
    }
  });

  it('[RF-ALI-RECEITA-010] C03 the app recipe says which family recipe is its copy', async () => {
    const h = await makeHarness();
    await seedRecipes(h.views, recipe({ recipeId: 'R-COPIA', name: 'Feijão da casa', fromBaseRecipeId: 'receita-feijao-caseiro' }), recipe());
    const { items } = (await h.get<Page>(PEOPLE.guilherme, 'SearchBaseRecipes', PT)).body;
    expect(items.map((r) => r.familyRecipeId)).toEqual([null, 'R-COPIA', null, null]);
    expect((await h.get<Record<string, unknown>>(PEOPLE.guilherme, 'GetBaseRecipe', { baseRecipeId: 'receita-feijao-caseiro' })).body.familyRecipeId).toBe('R-COPIA');
  });

  it('[RF-ALI-RECEITA-010] C01 reads the partition of the deploy load, every page of it, and keeps it for a few minutes', async () => {
    const sent: Array<Record<string, any>> = [];
    const client = {
      send: async (command: object) => {
        const { input } = command as { input: Record<string, any> };
        sent.push(input);
        return input.ExclusiveStartKey ? { Items: [{ data: { recipeId: 'b' } }] } : { Items: [{ data: { recipeId: 'a' } }], LastEvaluatedKey: { PK: 'x' } };
      },
    };
    const source = new DynamoBaseRecipes(client as never, 'write');
    expect((await source.list()).map((r) => r.recipeId)).toEqual(['a', 'b']);
    await source.list();
    expect(sent).toHaveLength(2);
    expect(sent[0]).toMatchObject({ TableName: 'write', ExpressionAttributeValues: { ':pk': 'CATALOG#recipes-base', ':sk': 'RECIPE#' } });
  });
});
