import { describe, expect, it } from 'vitest';
import { seedBaseFoods } from '../src/main/local.ts';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';
import { exampleTargets, generate, menuOf } from './menu-helpers.ts';
import { FEIJAO, recipeOf } from './recipe-helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;
type Line = { foodId: string; measureId: string; quantity: number; flexible?: boolean };

const food = async (h: Harness, name: string, values: object) =>
  (await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { familyId: FAMILY, name, state: 'solid', basis: { kind: 'per100' }, values })).foodId;

const grams = (foodId: string, quantity: number, extra: { flexible?: boolean } = {}): Line => ({ foodId, measureId: 'gram', quantity, ...extra });

/** "Frango ao curry com arroz" of the example, in 4 servings. */
const makeCurry = async () => {
  const h = await makeHarness();
  const rice = await food(h, 'Arroz branco cru', { kcal: 362, proteinG: 7, carbsG: 80, fatG: 0.5 });
  const chicken = await food(h, 'Peito de frango', { kcal: 165, proteinG: 31, carbsG: 0, fatG: 3.6 });
  const salt = await food(h, 'Sal', { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 });
  const fields = { familyId: FAMILY, name: 'Frango ao curry com arroz', servings: 4, meals: ['breakfast', 'lunch', 'afternoon_snack', 'dinner'] };
  const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', { ...fields, ingredients: [grams(chicken, 500), grams(rice, 185), grams(salt, 5)] });
  return {
    h,
    rice,
    chicken,
    salt,
    recipeId,
    recipe: () => recipeOf(h, recipeId)!,
    edit: (changes: { ingredients?: Line[]; servings?: number }) => h.ok(PEOPLE.marina, 'UpdateRecipe', { familyId: FAMILY, recipeId, ...changes }),
    flexible: () => (recipeOf(h, recipeId)!.ingredients as Array<{ name: string; flexible?: boolean }>).filter((i) => i.flexible).map((i) => i.name),
  };
};

describe('RF-ALI-RECEITA-012 Marcar um ingrediente como flexível', () => {
  it('[RF-ALI-RECEITA-012] C01 Marcar como flexível', async () => {
    const c = await makeCurry();
    const { perServing } = c.recipe();
    await c.edit({ ingredients: [grams(c.chicken, 500), grams(c.rice, 185, { flexible: true }), grams(c.salt, 5)] });
    expect(c.flexible()).toEqual(['Arroz branco cru']);
    expect(c.recipe().perServing).toEqual(perServing);
  });

  it('[RF-ALI-RECEITA-012] C02 Ingrediente novo vem fixo', async () => {
    const c = await makeCurry();
    expect(c.flexible()).toEqual([]);
    const coconut = await food(c.h, 'Leite de coco', { kcal: 190, proteinG: 2, carbsG: 3, fatG: 19 });
    await c.edit({ ingredients: [grams(c.chicken, 500, { flexible: true }), grams(c.rice, 185), grams(coconut, 200)] });
    expect(c.flexible()).toEqual(['Peito de frango']);
  });

  it('[RF-ALI-RECEITA-012] C03 Desmarcar', async () => {
    const c = await makeCurry();
    await c.edit({ ingredients: [grams(c.chicken, 500), grams(c.rice, 185, { flexible: true })] });
    await c.edit({ ingredients: [grams(c.chicken, 500), grams(c.rice, 185, { flexible: false })] });
    expect(c.flexible()).toEqual([]);
  });

  it('[RF-ALI-RECEITA-012] C04 Ingrediente sem calorias', async () => {
    const c = await makeCurry();
    await c.edit({ ingredients: [grams(c.rice, 185, { flexible: true }), grams(c.salt, 5, { flexible: true })] });
    expect(c.flexible()).toEqual(['Arroz branco cru']);
  });

  it('[RF-ALI-RECEITA-012] C05 Cardápio que já existe', async () => {
    const c = await makeCurry();
    await exampleTargets(c.h);
    await generate(c.h);
    const before = structuredClone(menuOf(c.h));
    await c.edit({ ingredients: [grams(c.chicken, 500), grams(c.rice, 185, { flexible: true })] });
    expect(menuOf(c.h)).toEqual(before);
  });

  it('[RF-ALI-RECEITA-012] C06 Receita trazida do app', async () => {
    const h = await makeHarness(seedBaseFoods());
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.guilherme, 'AddRecipeToFamily', { familyId: FAMILY, baseRecipeId: 'receita-feijao-caseiro', locale: 'pt-BR' });
    const flexible = () => (recipeOf(h, recipeId)!.ingredients as Array<{ flexible?: boolean }>).map((i) => i.flexible ?? false);
    expect(flexible()).toEqual([false]);
    // The copy is the family's, which marks what it wants.
    await h.ok(PEOPLE.marina, 'UpdateRecipe', { familyId: FAMILY, recipeId, ingredients: [grams(FEIJAO, 1400, { flexible: true })] });
    expect(flexible()).toEqual([true]);
  });

  it('[RN-ALI-RECEITA-014] a marca fica quando a edição não fala dela e quando o alimento muda', async () => {
    const c = await makeCurry();
    await c.edit({ ingredients: [grams(c.chicken, 500), grams(c.rice, 185, { flexible: true })] });
    // An app that does not know the mark yet sends the ingredients without it (DEC-1700).
    await c.edit({ ingredients: [grams(c.chicken, 400), grams(c.rice, 200)] });
    await c.edit({ servings: 5 });
    await c.h.ok(PEOPLE.marina, 'UpdateFood', { familyId: FAMILY, foodId: c.rice, values: { kcal: 350, proteinG: 7, carbsG: 78, fatG: 0.5 } });
    expect(c.flexible()).toEqual(['Arroz branco cru']);
  });
});
