import { describe, expect, it } from 'vitest';
import { RECOMPUTED_PER_TRANSACTION } from '../src/application/made-with.ts';
import { TODAY } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, exampleTargets, generate, menuOf, seedRecipes } from './menu-helpers.ts';
import { recipeOf } from './recipe-helpers.ts';

const food = (name: string, state: 'solid' | 'liquid', [kcal, proteinG, carbsG, fatG]: readonly [number, number, number, number], extra: object = {}) => ({
  familyId: FAMILY, name, state, basis: { kind: 'per100' }, values: { kcal, proteinG, carbsG, fatG }, ...extra,
});
const SNACKS = ['afternoon_snack', 'late_snack'];

/** The scenarios' "Café com leite": 150 mL of coffee, 50 mL of whole milk and 10 g of sugar. */
const setup = async (extra: object = {}) => {
  const h = await makeHarness();
  const create = async (name: string, body: object) => (await h.ok<{ foodId: string }>(PEOPLE.marina, name, body)).foodId;
  const coffee = await create('CreateFood', food('Café coado', 'liquid', [2, 0.1, 0.3, 0]));
  const milk = await create('CreateFood', food('Leite integral', 'liquid', [62, 3.2, 4.8, 3.3], { nutrients: { sodium: 44 }, allergens: ['milk'], notForDiets: ['vegan'] }));
  const sugar = await create('CreateFood', food('Açúcar', 'solid', [387, 0, 100, 0]));
  const ingredients = [
    { foodId: coffee, measureId: 'milliliter', quantity: 150 },
    { foodId: milk, measureId: 'milliliter', quantity: 50 },
    { foodId: sugar, measureId: 'gram', quantity: 10 },
  ];
  const composite = (body: object = {}) => create('CreateCompositeFood', { familyId: FAMILY, name: 'Café com leite', servingName: '1 xícara', ingredients, ...body });
  const latte = await composite(extra);
  const view = (id = latte) => h.food(id) as any;
  /** Values of one serving, the default measure. */
  const kcalOf = (id = latte) => Math.round((view(id).per100.kcal * view(id).measures[0].baseAmount) / 100);
  const update = (body: object, foodId = latte) => h.send(PEOPLE.marina, 'UpdateCompositeFood', { familyId: FAMILY, foodId, ...body });
  const fixMilk = (kcal: number) => h.ok(PEOPLE.marina, 'UpdateFood', { familyId: FAMILY, foodId: milk, values: { kcal, proteinG: 3.2, carbsG: 4.8, fatG: 3.3 } });
  return { h, coffee, milk, sugar, ingredients, latte, composite, view, kcalOf, update, fixMilk };
};

describe('RF-ALI-ALIMENTO-018 Cadastrar alimento composto', () => {
  it('[RF-ALI-ALIMENTO-018] C01 Valores pelos ingredientes', async () => {
    const { view, kcalOf, latte } = await setup();
    const { measures, defaultMeasureId, composition } = view();
    expect(kcalOf()).toBe(73);
    expect(measures).toEqual([{ measureId: defaultMeasureId, kind: 'serving', name: 'xícara', baseAmount: 210 }]);
    expect(view()).toMatchObject({ foodId: latte, state: 'solid', allergens: ['milk'], notForDiets: ['vegan'], brand: null, barcode: null, createdBy: MEMBERS.marina });
    // Coffee and sugar do not inform sodium: the sum is partial.
    expect(composition).toMatchObject({ servingName: '1 xícara', partialNutrients: ['sodium'] });
    expect(view().nutrientsPer100.sodium).toBeCloseTo(22 / 2.1, 2);
  });

  it('[RF-ALI-ALIMENTO-018] C03 Entra no cardápio no café da manhã e nos lanches', async () => {
    const { h, latte } = await setup({ menuMeals: ['breakfast', ...SNACKS] });
    expect(h.eventTypes().slice(-2)).toEqual(['FoodCreated', 'FoodMenuMealsSet']);
    await seedRecipes(h);
    await exampleTargets(h);
    expect((await generate(h, WEEK, { options: { includeLateSnack: true } })).status).toBe(200);
    const uses = menuOf(h)!.meals.filter((m: any) => m.recipe.recipeId === latte);
    expect(uses.length).toBeGreaterThan(0);
    for (const { meal } of uses) expect(['breakfast', ...SNACKS]).toContain(meal);
  });

  it('[RF-ALI-ALIMENTO-018] C04 Entra no cardápio como alimento do dia a dia', async () => {
    const { h, latte, view } = await setup();
    await seedRecipes(h);
    await exampleTargets(h);
    await h.ok(PEOPLE.guilherme, 'SetDailyFood', { familyId: FAMILY, memberId: MEMBERS.guilherme, foodId: latte, amount: { measureId: view().defaultMeasureId, quantity: 8 } });
    await generate(h);
    // 8 cups are 582 of the 2,400 kcal: breakfast is 455 / 450 servings instead of 600 / 450, and the day counts the cups.
    const { meals, coverage } = menuOf(h)!;
    const of = (list: any[]) => list.find((s: any) => s.memberId === MEMBERS.guilherme);
    const planned = meals.filter((m: any) => m.date === WEEK);
    expect(of(planned[0].servings).servings).toBe(1);
    const eaten = planned.reduce((sum: number, m: any) => sum + of(m.servings).servings * m.recipe.perServing.kcal, 0);
    expect(of(coverage).percent.kcal).toBe(Math.round(((eaten + 582) / 2400) * 100));
  });

  it('[RF-ALI-ALIMENTO-018] C05 Ingrediente editado', async () => {
    const { h, milk, latte, view, kcalOf, composite, fixMilk } = await setup();
    // A composite of the composite, and a recipe with it: all of them follow the milk.
    const bowl = await composite({ name: 'Café com leite duplo', servingName: '1 tigela', ingredients: [{ foodId: latte, measureId: view().defaultMeasureId, quantity: 2 }] });
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', {
      familyId: FAMILY, name: 'Pudim de café', servings: 1, meals: ['breakfast'], ingredients: [{ foodId: bowl, measureId: view(bowl).defaultMeasureId, quantity: 1 }],
    });
    await h.ok(PEOPLE.guilherme, 'LogFood', { familyId: FAMILY, memberId: MEMBERS.guilherme, date: TODAY, meal: 'breakfast', items: [{ kind: 'food', foodId: latte, measureId: view().defaultMeasureId, quantity: 1 }] });
    const diary = () => [...h.store.records.entries()].filter(([key]) => key.includes(`#${MEMBERS.guilherme}`)).map(([, r]) => r.data);
    const before = structuredClone(diary());
    expect(before).toHaveLength(1);
    await fixMilk(162);
    expect([kcalOf(), kcalOf(bowl), Math.round(recipeOf(h, recipeId)!.perServing.kcal)]).toEqual([123, 245, 245]);
    expect(diary()).toEqual(before);
    expect(h.eventTypes().slice(-4)).toEqual(['FoodUpdated', 'FoodUpdated', 'FoodUpdated', 'RecipeUpdated']);
    expect(view(milk).version).toBe(2);
  });

  it('[RF-ALI-ALIMENTO-018] C06 Sem ingredientes', async () => {
    const { h, update } = await setup();
    // The app keeps "Salvar" disabled; the contract refuses it too, on create and on edit.
    expect((await h.send(PEOPLE.marina, 'CreateCompositeFood', { familyId: FAMILY, name: 'Vazio', servingName: '1 copo', ingredients: [] })).status).toBe(400);
    expect((await update({ ingredients: [] })).status).toBe(400);
  });

  it('[RN-ALI-ALIMENTO-020] muitos compostos são recalculados em mais de uma transação, na ordem', async () => {
    const { latte, view, kcalOf, composite, fixMilk } = await setup();
    let last = latte;
    for (let i = 0; i <= RECOMPUTED_PER_TRANSACTION; i += 1) {
      last = await composite({ name: `Café ${i}`, ingredients: [{ foodId: last, measureId: view(last).defaultMeasureId, quantity: 1 }] });
    }
    await fixMilk(162);
    expect(kcalOf(last)).toBe(123);
  });

  it('[RN-ALI-ALIMENTO-020] editar o composto: ingredientes, nome da porção, e nada muda sem mudança', async () => {
    const { h, view, update, ingredients } = await setup();
    const measure = view().defaultMeasureId;
    expect((await update({ servingName: '1 caneca', ingredients: ingredients.slice(0, 2) })).status).toBe(200);
    expect(view()).toMatchObject({ version: 2, defaultMeasureId: measure, composition: { servingName: '1 caneca' } });
    expect(view().measures).toEqual([{ measureId: measure, kind: 'serving', name: 'caneca', baseAmount: 200 }]);
    const events = h.store.outbox.length;
    expect((await update({ servingName: '1 caneca' })).status).toBe(200);
    expect(h.store.outbox).toHaveLength(events);
  });

  it('[RN-ALI-ALIMENTO-020] sem ciclo, sem valores digitados e porção de até 5 kg', async () => {
    const { h, milk, latte, view, composite, update, ingredients } = await setup();
    const outer = await composite({ name: 'Duplo', ingredients: [{ foodId: latte, measureId: view().defaultMeasureId, quantity: 2 }] });
    const code = async (reply: Promise<{ body: { code?: string } }>) => (await reply).body.code;
    const send = (name: string, body: object) => h.send(PEOPLE.marina, name, { familyId: FAMILY, ...body });
    for (const foodId of [latte, outer]) expect(await code(update({ ingredients: [{ foodId, measureId: 'gram', quantity: 10 }] }))).toBe('composite-cycle');
    expect(await code(send('UpdateFood', { foodId: latte, values: { kcal: 1, proteinG: 0, carbsG: 0, fatG: 0 } }))).toBe('composite-food');
    expect(await code(update({ name: 'Leite' }, milk))).toBe('not-composite-food');
    expect(await code(send('CreateCompositeFood', { name: 'Balde', servingName: '1 balde', ingredients: [{ ...ingredients[0], quantity: 5001 }] }))).toBe('serving-too-large');
    expect((await h.send(PEOPLE.lia, 'CreateCompositeFood', { familyId: FAMILY, name: 'Café', servingName: '1 xícara', ingredients })).status).toBe(403);
  });

  it('[RN-ALI-ALIMENTO-020] ingredientes que somam 0 g são recusados', async () => {
    const { h } = await setup();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', food('Sal', 'solid', [0, 0, 0, 0], { measures: [{ measureId: 'pitada', kind: 'custom', name: 'pitada', baseAmount: 0.3 }] }));
    const body = { familyId: FAMILY, name: 'Nada', servingName: '1 pitada', ingredients: [{ foodId, measureId: 'pitada', quantity: 0.01 }] };
    expect((await h.send(PEOPLE.marina, 'CreateCompositeFood', body)).body.code).toBe('invalid-quantity');
  });

  it('[RN-ALI-ALIMENTO-020] ingrediente de um composto não pode ser excluído', async () => {
    const { h, milk, latte } = await setup();
    const remove = (foodId: string) => h.send(PEOPLE.marina, 'DeleteFood', { familyId: FAMILY, foodId });
    const refused = await remove(milk);
    expect([refused.status, refused.body.code]).toEqual([409, 'food-in-composite']);
    expect(JSON.stringify(refused.body)).toContain('Café com leite');
    expect((await remove(latte)).status).toBe(200);
    expect((await remove(milk)).status).toBe(200);
  });

  it('[RN-ALI-COMPRAS-004] o composto entra na lista de compras pelos ingredientes', async () => {
    const { h, latte, view } = await setup({ menuMeals: ['breakfast'] });
    await h.ok(PEOPLE.marina, 'CreateRecipe', { familyId: FAMILY, name: 'Pudim', servings: 2, meals: ['afternoon_snack'], ingredients: [{ foodId: latte, measureId: view().defaultMeasureId, quantity: 1 }] });
    expect((await generate(h)).status).toBe(200);
    const menu = menuOf(h)!;
    await h.ok(PEOPLE.guilherme, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId: menu.menuId });
    const list = h.store.records.get(`${FAMILY}#shopping#list`)!.data as any;
    const amounts = Object.fromEntries(list.toBuy.map((i: any) => [i.name, i.weeks[WEEK]]));
    expect(Object.keys(amounts).sort()).toEqual(['Açúcar', 'Café coado', 'Leite integral']);
    // One serving of the composite takes 150 mL of coffee; one of the recipe is half of it. Past days are not bought.
    const portions = menu.meals.filter((m: any) => m.date >= TODAY).reduce((sum: number, m: any) => sum + m.servings.reduce((a: number, s: any) => a + s.servings, 0) * (m.meal === 'breakfast' ? 1 : 0.5), 0);
    expect(amounts['Café coado']).toBeCloseTo(150 * portions, 0);
    expect(amounts['Açúcar']).toBeCloseTo(10 * portions, 0);
  });
});
