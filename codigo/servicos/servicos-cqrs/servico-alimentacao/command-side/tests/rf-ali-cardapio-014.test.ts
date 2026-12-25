import { describe, expect, it } from 'vitest';
import { makeAdminHarness } from './admin-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { NEXT_WEEK, WEEK, generate, menuOf, setTargets } from './menu-helpers.ts';
import type { FlexibleIngredient } from '../src/domain/diary.ts';
import { dishFor, fitToTargets, type Adjustable } from '../src/domain/flexible.ts';
import { snapshotOf, type Dish } from '../src/domain/menu.ts';
import { needsOf } from '../src/domain/shopping.ts';

const SATURDAY = '2026-12-12';
const TODAY = '2026-12-08';

/** Per 100 g or mL: calories, protein, carbs and fat. */
const FOODS = {
  'Pão francês': [300, 9, 50, 3],
  Ovo: [150, 13, 0, 11],
  'Arroz branco cru': [362, 7, 80, 0.5],
  'Peito de frango': [165, 31, 0, 3.6],
  'Leite de coco': [190, 2, 3, 19],
  'Lanche pronto': [200, 10, 34.9, 2],
  'Jantar pronto': [300, 22.5, 25, 10],
} as const;
type FoodName = keyof typeof FOODS;

const PAO = 'Pão com ovos mexidos';
const CURRY = 'Frango ao curry com arroz';
const BOTH: ReadonlyArray<FoodName> = ['Pão francês', 'Arroz branco cru'];

/** One serving of each recipe a day: 1,968 kcal and 186.4 g of carbs, 60 g of them of the bread and 37 g of the rice. */
const makeWorld = async (flexible: ReadonlyArray<FoodName>, harness?: Awaited<ReturnType<typeof makeHarness>>) => {
  const h = harness ?? (await makeHarness());
  const foods = {} as Record<FoodName, string>;
  for (const [name, [kcal, proteinG, carbsG, fatG]] of Object.entries(FOODS)) {
    const body = { familyId: FAMILY, name, state: 'solid', basis: { kind: 'per100' }, values: { kcal, proteinG, carbsG, fatG } };
    foods[name as FoodName] = (await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', body)).foodId;
  }
  const recipes: Record<string, string> = {};
  const add = async (name: string, servings: number, meals: string[], lines: ReadonlyArray<readonly [FoodName, number]>) => {
    const ingredients = lines.map(([food, quantity]) => ({ foodId: foods[food], measureId: 'gram', quantity, flexible: flexible.includes(food) }));
    recipes[name] = (await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', { familyId: FAMILY, name, servings, meals, ingredients })).recipeId;
  };
  await add(PAO, 1, ['breakfast'], [['Pão francês', 120], ['Ovo', 100]]);
  await add(CURRY, 4, ['lunch'], [['Peito de frango', 500], ['Arroz branco cru', 185], ['Leite de coco', 600]]);
  await add('Lanche', 1, ['afternoon_snack'], [['Lanche pronto', 100]]);
  await add('Jantar', 1, ['dinner'], [['Jantar pronto', 200]]);

  const mealOf = (meal: string, date = SATURDAY) => (menuOf(h)!.meals as Array<Record<string, any>>).find((m) => m.date === date && m.meal === meal)!;
  return {
    h,
    foods,
    recipes,
    targets: (memberId: string, targets: object) => setTargets(h, memberId, { mode: 'grams', kcal: null, proteinG: null, carbsG: null, fatG: null, ...targets }),
    generate: async (extra: object = {}) => {
      const reply = await generate(h, WEEK, extra);
      expect(reply.status).toBeLessThan(300);
      return reply.body.result;
    },
    /** What the menu changed for the member in the meal, by food name. */
    changed: (meal: string, memberId: string, date?: string) => {
      const serving = mealOf(meal, date).servings.find((s: { memberId: string }) => s.memberId === memberId);
      const names = new Map(Object.entries(foods).map(([name, id]) => [id, name]));
      return Object.fromEntries(Object.entries(serving.ingredientAmounts ?? {}).map(([id, amount]) => [names.get(id)!, amount]));
    },
    serving: (meal: string, memberId: string) => mealOf(meal).servings.find((s: { memberId: string }) => s.memberId === memberId),
    carbs: (memberId: string) => menuOf(h)!.coverage.find((c: { memberId: string; date: string }) => c.memberId === memberId && c.date === SATURDAY).percent.carbs as number,
    change: (body: object) => h.ok(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId: menuOf(h)!.menuId, date: SATURDAY, ...body }),
  };
};

/** Guilherme and Marina at 79% of the carbs with the recipes' amounts. */
const LOW = { kcal: 2000, carbsG: 236 };

describe('RF-ALI-CARDAPIO-014 Ajustar os ingredientes flexíveis à meta de cada membro', () => {
  it('[RF-ALI-CARDAPIO-014] C01 Ajuste distribuído no dia', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(MEMBERS.guilherme, LOW);
    await w.generate();
    expect(w.serving('breakfast', MEMBERS.guilherme).servings).toBe(1);
    expect(w.serving('lunch', MEMBERS.guilherme).servings).toBe(1);
    expect(w.changed('breakfast', MEMBERS.guilherme)).toEqual({ 'Pão francês': 150 });
    expect(w.changed('lunch', MEMBERS.guilherme)).toEqual({ 'Arroz branco cru': 60 });
    expect(w.carbs(MEMBERS.guilherme)).toBe(90);
  });

  it('[RF-ALI-CARDAPIO-014] C02 Dia que já atende a meta', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(MEMBERS.guilherme, { kcal: 2000, carbsG: 196 });
    await w.generate();
    expect(w.carbs(MEMBERS.guilherme)).toBe(95);
    expect([w.changed('breakfast', MEMBERS.guilherme), w.changed('lunch', MEMBERS.guilherme)]).toEqual([{}, {}]);
  });

  it('[RF-ALI-CARDAPIO-014] C03 Só o que precisa muda', async () => {
    const w = await makeWorld(['Peito de frango', 'Arroz branco cru']);
    await w.targets(MEMBERS.marina, LOW);
    await w.generate();
    expect(w.changed('lunch', MEMBERS.marina)).toEqual({ 'Arroz branco cru': 80 });
    expect(w.changed('breakfast', MEMBERS.marina)).toEqual({});
    expect(w.carbs(MEMBERS.marina)).toBeGreaterThanOrEqual(90);
  });

  it('[RF-ALI-CARDAPIO-014] C04 Diminuir quando passa da meta', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(MEMBERS.marina, { kcal: 2000, carbsG: 149 });
    await w.generate();
    const bread = w.changed('breakfast', MEMBERS.marina)['Pão francês'] as number;
    const rice = w.changed('lunch', MEMBERS.marina)['Arroz branco cru'] as number;
    expect([bread, rice]).toEqual([90, 35]);
    expect(w.carbs(MEMBERS.marina)).toBeLessThanOrEqual(110);
  });

  it('[RF-ALI-CARDAPIO-014] C05 Limite do ajuste', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(MEMBERS.guilherme, { carbsG: 400 });
    await w.generate();
    expect(w.changed('breakfast', MEMBERS.guilherme)).toEqual({ 'Pão francês': 240 });
    // Twice 46.25 g is 92.5 g: the last whole step of 5 g is 90 g.
    expect(w.changed('lunch', MEMBERS.guilherme)).toEqual({ 'Arroz branco cru': 90 });
    expect(menuOf(w.h)!.warnings).toContain(`coverage:${MEMBERS.guilherme}:${SATURDAY}:carbs:${w.carbs(MEMBERS.guilherme)}`);
  });

  it('[RF-ALI-CARDAPIO-014] C06 Membro sem meta', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(MEMBERS.guilherme, LOW);
    await w.generate();
    expect([w.changed('breakfast', MEMBERS.lia), w.changed('lunch', MEMBERS.lia)]).toEqual([{}, {}]);
  });

  it('[RF-ALI-CARDAPIO-014] C09 Mudar uma quantidade à mão', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(MEMBERS.guilherme, LOW);
    await w.targets(MEMBERS.marina, LOW);
    await w.generate();
    const rice = w.foods['Arroz branco cru'];
    const byHand = { meal: 'lunch', ingredientAmounts: [{ memberId: MEMBERS.marina, foodId: rice, amount: 50 }] };
    await w.change(byHand);
    expect(w.serving('lunch', MEMBERS.marina)).toMatchObject({ manual: false, ingredientAmounts: { [rice]: 50 }, manualIngredients: [rice] });
    expect(w.changed('lunch', MEMBERS.guilherme)).toEqual({ 'Arroz branco cru': 60 });
    // The bread of the same day makes up for it, and the coverage follows.
    expect(w.changed('breakfast', MEMBERS.marina)).toEqual({ 'Pão francês': 165 });
    // Changing the servings of the meal keeps it; the limits of the automatic adjustment do not apply to it.
    await w.change({ ...byHand, ingredientAmounts: [{ memberId: MEMBERS.marina, foodId: rice, amount: 200 }] });
    await w.change({ meal: 'lunch', servings: [{ memberId: MEMBERS.marina, servings: 1.5 }] });
    expect(w.changed('lunch', MEMBERS.marina)).toEqual({ 'Arroz branco cru': 200 });
    await w.generate({ replaceExisting: true });
    expect(w.serving('lunch', MEMBERS.marina)).toEqual({ memberId: MEMBERS.marina, servings: 1, manual: false, ingredientAmounts: { [rice]: 60 } });
  });

  it('[RF-ALI-CARDAPIO-014] C10 Registrar o que estava no cardápio', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(MEMBERS.guilherme, LOW);
    await w.generate();
    await w.h.ok(PEOPLE.guilherme, 'LogPlannedMeal', { familyId: FAMILY, memberId: MEMBERS.guilherme, date: TODAY, meal: 'lunch' });
    const entry = [...w.h.store.records.entries()].find(([key]) => key.includes('#entry#'))![1].data as { quantity: number; values: { kcal: number; carbsG: number } };
    // Chicken 206.25 + coconut milk 285 + 60 g of rice 217.2.
    expect(entry.quantity).toBe(1);
    expect(entry.values.kcal).toBeCloseTo(708.5, 0);
    expect(entry.values.carbsG).toBeCloseTo(52.5, 0);
  });

  it('[RF-ALI-CARDAPIO-014] C11 Receita sem ingrediente flexível', async () => {
    const w = await makeWorld([]);
    await w.targets(MEMBERS.guilherme, LOW);
    await w.generate();
    expect(w.serving('lunch', MEMBERS.guilherme)).toEqual({ memberId: MEMBERS.guilherme, servings: 1, manual: false });
    expect(w.carbs(MEMBERS.guilherme)).toBe(79);
  });

  it('[RN-ALI-CARDAPIO-018] só ingrediente flexível muda à mão, e trocar a receita descarta a mudança', async () => {
    const w = await makeWorld(BOTH);
    await w.generate();
    const { menuId } = menuOf(w.h)!;
    const set = (foodId: string) => w.h.send(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: SATURDAY, meal: 'lunch', ingredientAmounts: [{ memberId: MEMBERS.lia, foodId, amount: 30 }] });
    const refused = await set(w.foods['Peito de frango']);
    expect([refused.status, (refused.body as unknown as { type: string }).type]).toEqual([422, expect.stringMatching(/ingredient-not-flexible$/)]);
    expect((await set(w.foods['Arroz branco cru'])).status).toBeLessThan(300);
    await w.change({ meal: 'lunch', recipeId: w.recipes[PAO] });
    await w.change({ meal: 'lunch', recipeId: w.recipes[CURRY] });
    expect(w.changed('lunch', MEMBERS.lia)).toEqual({});
  });

  it('[RN-ALI-CARDAPIO-018] pelo backoffice, a trilha diz que as quantidades mudaram, sem dizer quanto cada um come', async () => {
    const h = await makeAdminHarness();
    const w = await makeWorld(BOTH, h);
    await w.generate();
    const amounts = [{ memberId: MEMBERS.lia, foodId: w.foods['Arroz branco cru'], amount: 30 }];
    const { effect } = await h.confirm('bia', 'AdminUpdateMenuMeal', { familyId: FAMILY, menuId: menuOf(h)!.menuId, date: SATURDAY, meal: 'lunch', ingredientAmounts: amounts });
    expect(effect).toBe(`No almoço de 12/12/2026, mudam as quantidades dos ingredientes flexíveis de "${CURRY}". O cardápio continua em rascunho.`);
    expect(h.trail.records.at(-1)?.changes).toEqual([{ field: 'meal', after: `almoço de ${SATURDAY}` }, { field: 'ingredientAmounts' }]);
    expect(w.changed('lunch', MEMBERS.lia)).toEqual({ 'Arroz branco cru': 30 });
  });

  it('[RN-ALI-CARDAPIO-017] replicar ajusta o dia de destino, e a semana copiada não traz o que foi mudado à mão', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(MEMBERS.guilherme, LOW);
    const { menuId } = await w.generate();
    const rice = w.foods['Arroz branco cru'];
    await w.change({ meal: 'lunch', ingredientAmounts: [{ memberId: MEMBERS.guilherme, foodId: rice, amount: 100 }] });
    await w.h.ok(PEOPLE.guilherme, 'DuplicateMeal', { familyId: FAMILY, menuId, from: { date: SATURDAY, meal: 'lunch' }, to: [{ date: '2026-12-13', meal: 'lunch' }] });
    expect(w.changed('lunch', MEMBERS.guilherme, '2026-12-13')).toEqual({ 'Arroz branco cru': 100 });
    expect(w.changed('breakfast', MEMBERS.guilherme, '2026-12-13')).toEqual({});
    await w.h.ok(PEOPLE.guilherme, 'DuplicateWeeklyMenu', { familyId: FAMILY, sourceWeekStart: WEEK, targetWeekStart: NEXT_WEEK });
    const copied = (menuOf(w.h, NEXT_WEEK)!.meals as Array<Record<string, any>>).filter((m) => m.meal === 'lunch');
    expect(copied.map((m) => m.servings.find((s: { memberId: string }) => s.memberId === MEMBERS.guilherme).ingredientAmounts)).toEqual(copied.map(() => ({ [rice]: 60 })));
  });
});

describe('Lista de compras com as quantidades ajustadas (RN-ALI-COMPRAS-004)', () => {
  it('[RN-ALI-COMPRAS-004] o composto flexível entra pelos ingredientes, na proporção do que foi ajustado', () => {
    const part = (foodId: string, amount: number, partOf?: string) => ({ foodId, name: foodId, unit: 'g' as const, amount, measure: null, ...(partOf ? { partOf } : {}) });
    const values = { kcal: 100, proteinG: 5, carbsG: 10, fatG: 5 };
    const recipe = {
      recipeId: 'R', name: 'R', perServing: values, nutrientsPerServing: {}, allergens: [], notForDiets: [],
      flexibleIngredients: [{ ...part('SAUCE', 100), values, nutrients: {} }],
      ingredientsPerServing: [part('TOMATO', 80, 'SAUCE'), part('OIL', 20, 'SAUCE'), part('CHICKEN', 125)],
    };
    const servings = [
      { memberId: MEMBERS.guilherme, servings: 1, manual: false, ingredientAmounts: { SAUCE: 150 } },
      { memberId: MEMBERS.lia, servings: 1, manual: false },
    ];
    const needs = needsOf({ meals: [{ date: SATURDAY, meal: 'lunch', recipe, servings }] }, SATURDAY);
    expect(Object.fromEntries(needs.map((n) => [n.foodId, n.amount]))).toEqual({ TOMATO: 200, OIL: 50, CHICKEN: 250 });
  });
});

describe('O cardápio guardado (RN-ALI-CARDAPIO-017)', () => {
  it('[RN-ALI-CARDAPIO-017] guarda os nutrientes do ingrediente flexível com quatro algarismos, para a semana caber num item', () => {
    const measure = { measureId: 'gram', measureName: 'g', quantity: 100, baseAmount: 100, baseUnit: 'g' as const };
    const values = { kcal: 100, proteinG: 5, carbsG: 10, fatG: 5 };
    const rice = { foodId: 'RICE', name: 'Arroz', ...measure, values, nutrients: { fiberG: 1, sodiumMg: 1234.5 }, flexible: true };
    const dish = { recipeId: 'R', name: 'R', servings: 7, meals: ['lunch'], prepMinutes: null, ingredients: [rice], perServing: values, nutrientsPerServing: {}, allergens: [], notForDiets: [] };
    expect(snapshotOf(dish as unknown as Dish).flexibleIngredients![0]!.nutrients).toEqual({ fiberG: 0.1429, sodiumMg: 176.4 });
  });
});

describe('fitToTargets (RN-ALI-CARDAPIO-017)', () => {
  const one = (values: { kcal: number; proteinG: number; carbsG: number; fatG: number }, amount: number, unit?: number): Adjustable => ({
    amount,
    ingredient: { foodId: 'F', name: 'F', unit: 'g', amount, measure: unit ? { measureId: 'm', measureName: 'fatia', baseAmount: unit } : null, values, nutrients: {} } satisfies FlexibleIngredient,
  });
  const bread = { kcal: 100, proteinG: 3, carbsG: 20, fatG: 1 };

  it('[RN-ALI-CARDAPIO-017] anda em um quarto da medida própria', () => {
    // Two slices of 25 g; the day needs 90 g of carbs and has 80.
    const [amount] = fitToTargets([one(bread, 50, 25)], { kcal: 2000, proteinG: 0, carbsG: 80, fatG: 0 }, { kcal: 2000, proteinG: null, carbsG: 100, fatG: null });
    expect(amount! / 25).toBe(3);
  });

  it('[RN-ALI-CARDAPIO-017] não tira da faixa o que já estava nela', () => {
    // Every 10% more of the bread takes the calories closer to the top of their range.
    const eaten = { kcal: 2150, proteinG: 0, carbsG: 60, fatG: 0 };
    const [amount] = fitToTargets([one(bread, 100)], eaten, { kcal: 2000, proteinG: null, carbsG: 100, fatG: null });
    expect(amount).toBeGreaterThan(100);
    expect(((eaten.kcal + (amount! / 100 - 1) * 100) / 2000) * 100).toBeLessThan(110.5);
  });

  it('[RN-ALI-CARDAPIO-017] um ingrediente pequeno demais para um passo fica como está', () => {
    expect(fitToTargets([one(bread, 2)], { kcal: 0, proteinG: 0, carbsG: 10, fatG: 0 }, { kcal: null, proteinG: null, carbsG: 100, fatG: null })).toEqual([2]);
    // Nor does it leave the dish when the day has too much.
    expect(fitToTargets([one({ kcal: 18, proteinG: 0, carbsG: 0, fatG: 2 }, 2)], { kcal: 0, proteinG: 0, carbsG: 0, fatG: 80 }, { kcal: null, proteinG: null, carbsG: null, fatG: 72 })).toEqual([2]);
  });

  it('[RN-ALI-CARDAPIO-018] tirar à mão todo o ingrediente não deixa valor abaixo de zero', () => {
    const { ingredient } = one({ kcal: 134.04, proteinG: 0, carbsG: 37.04, fatG: 0 }, 46);
    const rice = { ...ingredient, nutrients: { fiber: 0.504 } };
    const recipe = { recipeId: 'R', name: 'R', perServing: { kcal: 134, proteinG: 0, carbsG: 37, fatG: 0 }, nutrientsPerServing: { fiber: 0.5 }, allergens: [], notForDiets: [], flexibleIngredients: [rice] };
    const dish = dishFor(recipe, { memberId: 'M', servings: 3, manual: false, ingredientAmounts: { F: 0 }, manualIngredients: ['F'] });
    expect([dish.perServing, dish.nutrientsPerServing]).toEqual([{ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }, { fiber: 0 }]);
  });
});
