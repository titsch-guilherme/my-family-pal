import { describe, expect, it } from 'vitest';
import { TODAY } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, generate, menuOf } from './menu-helpers.ts';
import { recipeOf } from './recipe-helpers.ts';

/** The scenarios' pan: 613.19 g and 865 kcal. Name, amount in g and kcal, protein, carbs and fat per 100 g. */
const PAN = [
  ['Carne moída', 453.59, 176, 20, 0, 10],
  ['Cebola', 143, 38, 0.9, 8.6, 0.1],
  ['Sal', 12, 0, 0, 0, 0],
  ['Pimenta-do-reino', 2.3, 251, 10.4, 64, 3.3],
  ['Páprica', 2.3, 282, 14.1, 54, 12.9],
] as const;

const setup = async (extra: object = {}) => {
  const h = await makeHarness();
  const ingredients: { foodId: string; measureId: string; quantity: number }[] = [];
  for (const [name, quantity, kcal, proteinG, carbsG, fatG] of PAN) {
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { familyId: FAMILY, name, state: 'solid', basis: { kind: 'per100' }, values: { kcal, proteinG, carbsG, fatG } });
    ingredients.push({ foodId, measureId: 'gram', quantity });
  }
  const send = (name: string, body: object) => h.send(PEOPLE.marina, name, { familyId: FAMILY, ...body });
  const create = (body: object) => send('CreateCompositeFood', { name: 'Carne moída refogada', servingName: '1 porção', ingredients, ...body });
  const { foodId: pan } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateCompositeFood', { familyId: FAMILY, name: 'Carne moída refogada', servingName: '1 porção', ingredients, ...extra });
  const view = () => h.food(pan) as any;
  /** Weight and calories of one serving, the default measure. */
  const serving = () => {
    const { measures, defaultMeasureId, per100 } = view();
    const { baseAmount } = measures.find((m: any) => m.measureId === defaultMeasureId);
    return [baseAmount, Math.round((per100.kcal * baseAmount) / 100)];
  };
  const update = (body: object) => send('UpdateCompositeFood', { foodId: pan, ...body });
  const log = () =>
    h.ok(PEOPLE.guilherme, 'LogFood', { familyId: FAMILY, memberId: MEMBERS.guilherme, date: TODAY, meal: 'lunch', items: [{ kind: 'food', foodId: pan, measureId: view().defaultMeasureId, quantity: 1 }] });
  const diary = () => [...h.store.records.entries()].filter(([key]) => key.includes(`#${MEMBERS.guilherme}`)).map(([, r]) => r.data);
  return { h, pan, ingredients, create, view, serving, update, log, diary };
};

describe('RF-ALI-ALIMENTO-021 Dividir o alimento composto em porções', () => {
  it('[RF-ALI-ALIMENTO-021] C01 Panela dividida em porções', async () => {
    const { view, serving } = await setup({ servings: 5 });
    expect(serving()).toEqual([122.64, 173]);
    expect(view().measures).toEqual([{ measureId: view().defaultMeasureId, kind: 'serving', name: 'porção', baseAmount: 122.64 }]);
    expect(view().composition).toMatchObject({ servingName: '1 porção', servings: 5 });
  });

  it('[RF-ALI-ALIMENTO-021] C02 Registrar uma porção no diário', async () => {
    const { log, diary } = await setup({ servings: 5 });
    await log();
    const [entry] = diary() as any[];
    expect(Math.round(entry.values.kcal)).toBe(173);
  });

  it('[RF-ALI-ALIMENTO-021] C03 Uma porção quando nada é informado', async () => {
    const { serving, view, update } = await setup();
    expect(serving()).toEqual([613.19, 865]);
    // The same as before the field existed: saving the form with 1 changes nothing.
    expect((await update({ servings: 1 })).status).toBe(200);
    expect(view().version).toBe(1);
  });

  it('[RF-ALI-ALIMENTO-021] C04 Mudar as porções de um alimento que já existe', async () => {
    const { h, pan, view, serving, update, log, diary } = await setup();
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', {
      familyId: FAMILY, name: 'Taco', servings: 1, meals: ['lunch'], ingredients: [{ foodId: pan, measureId: view().defaultMeasureId, quantity: 1 }],
    });
    await log();
    const before = structuredClone(diary());
    const { per100, defaultMeasureId } = view();
    expect((await update({ servings: 5 })).status).toBe(200);
    expect(serving()).toEqual([122.64, 173]);
    expect(view()).toMatchObject({ per100, defaultMeasureId });
    expect(Math.round(recipeOf(h, recipeId)!.perServing.kcal)).toBe(173);
    expect(diary()).toEqual(before);
    // An edit that does not mention the servings keeps them, and so does an ingredient computed again.
    await update({ servingName: '1 concha' });
    expect(serving()).toEqual([122.64, 173]);
    await h.ok(PEOPLE.marina, 'UpdateFood', { familyId: FAMILY, foodId: view().composition.ingredients[2].foodId, values: { kcal: 100, proteinG: 0, carbsG: 0, fatG: 0 } });
    expect(serving()).toEqual([122.64, 175]);
    await update({ servings: 1 });
    expect(serving()).toEqual([613.19, 877]);
  });

  it('[RF-ALI-ALIMENTO-021] C05 Número de porções inválido', async () => {
    const { create, update, serving } = await setup({ servings: 5 });
    for (const servings of [0, 51, 2.5]) {
      expect((await create({ servings })).status).toBe(400);
      expect((await update({ servings })).status).toBe(400);
    }
    expect(serving()).toEqual([122.64, 173]);
  });

  it('[RF-ALI-ALIMENTO-021] C06 Só a parte da porção na lista de compras', async () => {
    const { h } = await setup({ servings: 5, menuMeals: ['lunch'] });
    expect((await generate(h)).status).toBe(200);
    const menu = menuOf(h)!;
    await h.ok(PEOPLE.guilherme, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId: menu.menuId });
    const list = h.store.records.get(`${FAMILY}#shopping#list`)!.data as any;
    const beef = list.toBuy.find((i: any) => i.name === 'Carne moída').weeks[WEEK];
    const portions = menu.meals.filter((m: any) => m.date >= TODAY).reduce((sum: number, m: any) => sum + m.servings.reduce((a: number, s: any) => a + s.servings, 0), 0);
    expect(portions).toBeGreaterThan(0);
    expect(beef).toBeCloseTo((453.59 / 5) * portions, 0);
  });

  it('[RN-ALI-ALIMENTO-023] o limite de 5 kg vale para uma porção, não para a panela', async () => {
    const { create, ingredients } = await setup();
    const big = [{ ...ingredients[0]!, quantity: 8000 }];
    expect((await create({ name: 'Panelão', ingredients: big, servings: 10 })).status).toBe(200);
    expect((await create({ name: 'Panelão', ingredients: big })).body.code).toBe('serving-too-large');
  });
});
