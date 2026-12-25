import { describe, expect, it } from 'vitest';
import { DynamoBaseRecipes } from '../src/adapters/outbound/dynamodb/dynamo-base-recipes.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { FAMILY, OTHER_FAMILY, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, generate, menuOf, seedRecipes } from './menu-helpers.ts';
import { FEIJAO, recipeOf } from './recipe-helpers.ts';

const FEIJAO_CASEIRO = { familyId: FAMILY, baseRecipeId: 'receita-feijao-caseiro', locale: 'pt-BR' } as const;
type Added = { recipeId: string };

describe('RF-ALI-RECEITA-010 Ver as receitas do app e adicionar à família', () => {
  it('[RF-ALI-RECEITA-010] C03 Adicionar à família', async () => {
    const h = await makeHarness(seedBaseFoods().map((f) => (f.foodId === FEIJAO ? { ...f, name: 'Pinto beans, cooked', names: { 'pt-BR': 'Feijão carioca cozido' } } : f)));
    const { recipeId } = await h.ok<Added>(PEOPLE.guilherme, 'AddRecipeToFamily', FEIJAO_CASEIRO);
    const copy = recipeOf(h, recipeId)!;
    expect(copy).toMatchObject({ familyId: FAMILY, name: 'Feijão caseiro', servings: 7, meals: ['lunch', 'dinner'], fromBaseRecipeId: 'receita-feijao-caseiro', createdBy: 'M-GUILHERME' });
    // The ingredient still points to the base food, with its name in the app language (RN-ALI-RECEITA-012).
    expect(copy.ingredients).toHaveLength(1);
    expect(copy.ingredients[0]).toMatchObject({ foodId: FEIJAO, name: 'Feijão carioca cozido', quantity: 1400 });
    // 1,400 g at 75.6 kcal per 100 g = 1,058.4 kcal, over 7 servings.
    expect(copy.perServing).toEqual({ kcal: 151.2, proteinG: 9.4, carbsG: 28, fatG: 0 });
    // The address of the original recipe is internal (DEC-521): neither the copy nor the event carries it.
    expect(JSON.stringify([copy, h.store.outbox])).not.toContain('example.com');
    expect(h.eventTypes()).toEqual(['RecipeCreated']);

    const english = await makeHarness();
    const added = await english.ok<Added>(PEOPLE.marina, 'AddRecipeToFamily', { ...FEIJAO_CASEIRO, locale: 'en-US' });
    expect(recipeOf(english, added.recipeId)!.name).toBe('Homemade beans');
  });

  it('[RF-ALI-RECEITA-010] C03 one copy at a time; deleting it lets the family add the recipe again', async () => {
    const h = await makeHarness();
    const { recipeId } = await h.ok<Added>(PEOPLE.guilherme, 'AddRecipeToFamily', FEIJAO_CASEIRO);
    const again = await h.send(PEOPLE.marina, 'AddRecipeToFamily', FEIJAO_CASEIRO);
    expect(again.status).toBe(409);
    expect(again.body.type).toMatch(/already-in-family$/);
    await h.ok(PEOPLE.marina, 'DeleteRecipe', { familyId: FAMILY, recipeId });
    expect((await h.ok<Added>(PEOPLE.marina, 'AddRecipeToFamily', FEIJAO_CASEIRO)).recipeId).not.toBe(recipeId);
  });

  it('[RF-ALI-RECEITA-010] C03 two members adding it at once leave a single copy', async () => {
    const h = await makeHarness();
    const replies = await Promise.all([PEOPLE.guilherme, PEOPLE.marina].map((who) => h.send(who, 'AddRecipeToFamily', FEIJAO_CASEIRO)));
    expect(replies.map((r) => r.status).sort()).toEqual([200, 409]);
    expect([...h.store.records.values()].filter((r) => r.kind === 'recipe')).toHaveLength(1);
  });

  it('[RF-ALI-RECEITA-010] C03 only an adult of the family adds, and only a recipe the app still offers', async () => {
    const h = await makeHarness();
    expect((await h.send(PEOPLE.lia, 'AddRecipeToFamily', FEIJAO_CASEIRO)).status).toBe(403);
    expect((await h.send(PEOPLE.outsider, 'AddRecipeToFamily', FEIJAO_CASEIRO)).status).toBe(403);
    expect((await h.send(PEOPLE.guilherme, 'AddRecipeToFamily', { ...FEIJAO_CASEIRO, familyId: OTHER_FAMILY })).status).toBe(403);
    for (const baseRecipeId of ['nao-existe', 'receita-retirada']) {
      const reply = await h.send(PEOPLE.guilherme, 'AddRecipeToFamily', { ...FEIJAO_CASEIRO, baseRecipeId });
      expect(reply.status, baseRecipeId).toBe(404);
      expect(reply.body.type).toMatch(/base-recipe-not-found$/);
    }
    expect(h.eventTypes()).toEqual([]);
  });

  it('[RF-ALI-RECEITA-010] C04 A cópia é da família', async () => {
    const h = await makeHarness();
    const first = await h.ok<Added>(PEOPLE.guilherme, 'AddRecipeToFamily', FEIJAO_CASEIRO);
    await h.ok(PEOPLE.marina, 'UpdateRecipe', { familyId: FAMILY, recipeId: first.recipeId, ingredients: [{ foodId: FEIJAO, measureId: 'gram', quantity: 700 }] });
    // Still the copy of that app recipe, now with half the beans.
    expect(recipeOf(h, first.recipeId)).toMatchObject({ fromBaseRecipeId: 'receita-feijao-caseiro', perServing: { kcal: 75.6 } });
    // The app recipe is as it was: a new copy comes with the original quantity.
    await h.ok(PEOPLE.marina, 'DeleteRecipe', { familyId: FAMILY, recipeId: first.recipeId });
    const second = await h.ok<Added>(PEOPLE.guilherme, 'AddRecipeToFamily', FEIJAO_CASEIRO);
    expect(recipeOf(h, second.recipeId)!.ingredients[0].quantity).toBe(1400);
  });

  it('[RF-ALI-RECEITA-010] C05 Receita do app fora do cardápio', async () => {
    const h = await makeHarness();
    const own = new Set(Object.values(await seedRecipes(h)));
    expect((await generate(h, WEEK)).status).toBe(200);
    const used = menuOf(h)!.meals.map((m: { recipe: { recipeId: string } }) => m.recipe.recipeId);
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((id: string) => !own.has(id))).toEqual([]);
  });

  it('[RF-ALI-RECEITA-010] C03 reads one app recipe by key from the partition the deploy load writes', async () => {
    const sent: Array<Record<string, unknown>> = [];
    const client = { send: async (command: object) => (sent.push((command as { input: Record<string, unknown> }).input), { Item: { data: { recipeId: 'x' } } }) };
    expect(await new DynamoBaseRecipes(client as never, 'write').get('x')).toEqual({ recipeId: 'x' });
    expect(sent).toEqual([{ TableName: 'write', Key: { PK: 'CATALOG#recipes-base', SK: 'RECIPE#x' } }]);
  });
});
