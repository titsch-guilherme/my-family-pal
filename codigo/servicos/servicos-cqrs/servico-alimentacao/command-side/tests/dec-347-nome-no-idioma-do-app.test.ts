// DEC-347 (ADR-0075 option D): what is recorded from a base item keeps the name in the app's language: the diary
// entry, the recipe ingredient and the family's copy. pt-BR when the item has one; else, and without `locale`, the
// USDA name. Family foods have one name.
import { describe, expect, it } from 'vitest';
import type { BaseFood } from '../src/domain/food.ts';
import { ARROZ, IOGURTE, TODAY, dayEntries, logBody } from './diary-helpers.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { exampleTargets, generate, seedRecipes } from './menu-helpers.ts';

const ENGLISH: Record<string, string> = { [ARROZ]: 'Rice, white, cooked', [IOGURTE]: 'Yogurt, plain, whole milk' };

/** The synthetic catalog as the load writes it: the USDA name in `name`, the translation in `names`. */
const translated = (): BaseFood[] =>
  seedBaseFoods().map((f) => (ENGLISH[f.foodId] ? { ...f, name: ENGLISH[f.foodId]!, names: { 'pt-BR': f.name } } : f));

const recipe = (extra: object = {}) => ({
  familyId: FAMILY,
  name: 'Arroz com iogurte',
  servings: 2,
  meals: ['lunch'],
  ingredients: [
    { foodId: ARROZ, measureId: 'gram', quantity: 200 },
    { foodId: IOGURTE, measureId: 'gram', quantity: 100 },
  ],
  instructions: 'Misture.',
  ...extra,
});

const recipeOf = (h: Awaited<ReturnType<typeof makeHarness>>, recipeId: string) =>
  h.store.records.get(`${FAMILY}#recipe#${recipeId}`)?.data as { ingredients: { foodId: string; name: string }[] };

describe('DEC-347 nome do item do catálogo base no idioma do app', () => {
  it('diário: pt-BR grava o nome traduzido; en-US e sem locale, o do USDA', async () => {
    const h = await makeHarness(translated());
    await h.ok(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ, measureId: 'gram', quantity: 100 }], { locale: 'pt-BR' }));
    await h.ok(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ, measureId: 'gram', quantity: 100 }], { locale: 'en-US', meal: 'lunch' }));
    await h.ok(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: IOGURTE }], { meal: 'dinner' }));
    const names = Object.fromEntries(dayEntries(h, MEMBERS.marina, TODAY).map((e) => [e.meal, e.name]));
    expect(names).toEqual({ breakfast: 'Arroz branco cozido', lunch: 'Rice, white, cooked', dinner: 'Yogurt, plain, whole milk' });
  });

  it('diário: item sem tradução fica com o nome do USDA mesmo em pt-BR', async () => {
    const h = await makeHarness(translated().map((f) => (f.foodId === ARROZ ? { ...f, names: undefined } : f)));
    await h.ok(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ, measureId: 'gram', quantity: 100 }], { locale: 'pt-BR' }));
    expect(dayEntries(h, MEMBERS.marina)[0]).toMatchObject({ name: 'Rice, white, cooked' });
  });

  it('refeição planejada trocada por um alimento: o nome no idioma do app (RN-ALI-DIARIO-020)', async () => {
    const h = await makeHarness(translated());
    await seedRecipes(h, [{ name: 'Frango ao curry', meals: ['lunch', 'dinner'], kcal: 600 }]);
    await exampleTargets(h);
    await generate(h);
    const swap = (meal: string, extra: object = {}) => ({
      familyId: FAMILY, memberId: MEMBERS.marina, date: TODAY, meal, replacement: { kind: 'food', foodId: ARROZ, measureId: 'gram', quantity: 100 }, ...extra,
    });
    await h.ok(PEOPLE.marina, 'LogPlannedMeal', swap('dinner', { locale: 'pt-BR' }));
    await h.ok(PEOPLE.marina, 'LogPlannedMeal', swap('lunch'));
    const names = Object.fromEntries(dayEntries(h, MEMBERS.marina, TODAY).map((e) => [e.meal, e.name]));
    expect(names).toEqual({ dinner: 'Arroz branco cozido', lunch: 'Rice, white, cooked' });
  });

  it('locale fora da lista é recusado pelo contrato', async () => {
    const h = await makeHarness(translated());
    const bad = await h.send(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ }], { locale: 'fr-FR' }));
    expect([400, 422]).toContain(bad.status);
  });

  it('receita: ingredientes no idioma de quem cria; editar sem locale mantém os nomes gravados', async () => {
    const h = await makeHarness(translated());
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', recipe({ locale: 'pt-BR' }));
    expect(recipeOf(h, recipeId).ingredients.map((i) => i.name)).toEqual(['Arroz branco cozido', 'Iogurte natural integral']);
    await h.ok(PEOPLE.marina, 'UpdateRecipe', { familyId: FAMILY, recipeId, servings: 3 });
    expect(recipeOf(h, recipeId).ingredients.map((i) => i.name)).toEqual(['Arroz branco cozido', 'Iogurte natural integral']);
    await h.ok(PEOPLE.marina, 'UpdateRecipe', { familyId: FAMILY, recipeId, servings: 3, locale: 'en-US' });
    expect(recipeOf(h, recipeId).ingredients.map((i) => i.name)).toEqual(['Rice, white, cooked', 'Yogurt, plain, whole milk']);
  });

  it('receita: recálculo por mudança de outro alimento da família não troca o nome dos itens do catálogo base', async () => {
    const h = await makeHarness(translated());
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', {
      familyId: FAMILY, name: 'Mel da serra', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 300, proteinG: 0, carbsG: 80, fatG: 0 },
    });
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', recipe({ locale: 'pt-BR', ingredients: [{ foodId: ARROZ, measureId: 'gram', quantity: 200 }, { foodId, measureId: 'gram', quantity: 20 }] }));
    await h.ok(PEOPLE.marina, 'UpdateFood', { familyId: FAMILY, foodId, values: { kcal: 310, proteinG: 0, carbsG: 82, fatG: 0 } });
    expect(recipeOf(h, recipeId).ingredients.map((i) => i.name)).toEqual(['Arroz branco cozido', 'Mel da serra']);
  });

  it('catálogo da família: a cópia recebe o nome no idioma do app', async () => {
    const h = await makeHarness(translated());
    const pt = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE, locale: 'pt-BR' });
    expect(h.food(pt.foodId)).toMatchObject({ name: 'Iogurte natural integral', fromBaseFoodId: IOGURTE });
    const en = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: ARROZ });
    expect(h.food(en.foodId)).toMatchObject({ name: 'Rice, white, cooked' });
  });

  it('[RF-ALI-ALIMENTO-018] composto: ingredientes no idioma de quem cadastra; recalcular e editar sem locale mantêm os nomes', async () => {
    const h = await makeHarness(translated());
    const { foodId: milk } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { familyId: FAMILY, name: 'Leite', state: 'liquid', basis: { kind: 'per100' }, values: { kcal: 62, proteinG: 3, carbsG: 5, fatG: 3 } });
    const ingredients = [{ foodId: ARROZ, measureId: 'gram', quantity: 100 }, { foodId: milk, measureId: 'milliliter', quantity: 200 }];
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateCompositeFood', { familyId: FAMILY, name: 'Arroz-doce', servingName: '1 tigela', ingredients, locale: 'pt-BR' });
    const names = () => (h.food(foodId) as { composition: { ingredients: { name: string }[] } }).composition.ingredients.map((i) => i.name);
    expect(names()).toEqual(['Arroz branco cozido', 'Leite']);
    await h.ok(PEOPLE.marina, 'UpdateFood', { familyId: FAMILY, foodId: milk, values: { kcal: 40, proteinG: 3, carbsG: 5, fatG: 1 } });
    await h.ok(PEOPLE.marina, 'UpdateCompositeFood', { familyId: FAMILY, foodId, ingredients: [{ ...ingredients[0], quantity: 120 }, ingredients[1]] });
    expect(names()).toEqual(['Arroz branco cozido', 'Leite']);
    await h.ok(PEOPLE.marina, 'UpdateCompositeFood', { familyId: FAMILY, foodId, ingredients, locale: 'en-US' });
    expect(names()).toEqual(['Rice, white, cooked', 'Leite']);
  });
});
