import { describe, expect, it } from 'vitest';
import type { DiaryEntry } from '../src/domain/diary.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { makeWorld } from './flexible-helpers.ts';
import { menuOf } from './menu-helpers.ts';
import { coffeeWithMilk } from './diary-helpers.ts';

const TODAY = '2026-12-08';
const { guilherme, marina } = MEMBERS;
type Harness = Awaited<ReturnType<typeof makeHarness>>;
type World = Awaited<ReturnType<typeof makeWorld>>;
const lastEntry = (h: Harness) => [...h.store.records.entries()].filter(([key]) => key.includes('#entry#')).at(-1)![1].data as DiaryEntry;
const eaten = (entry: DiaryEntry) => Object.fromEntries(entry.ingredients!.map((i) => [i.name, i.amount]));

/** One serving of the curry: chicken 206.25, rice 167.4 (46.25 g) and coconut milk 285, 658.7 kcal in all. */
const logCurry = (w: World, changes?: ReadonlyArray<readonly [keyof World['foods'], number]>, quantity = 1) =>
  w.h.ok<{ entryIds: string[] }>(PEOPLE.guilherme, 'LogFood', {
    familyId: FAMILY, memberId: guilherme, date: TODAY, meal: 'lunch',
    items: [{ kind: 'recipe', recipeId: w.recipes['Frango ao curry com arroz'], quantity, ...(changes ? { ingredientAmounts: changes.map(([name, amount]) => ({ foodId: w.foods[name], amount })) } : {}) }],
  });
const update = (w: World, entryId: string, body: object) => w.h.ok(PEOPLE.guilherme, 'UpdateDiaryEntry', { familyId: FAMILY, entryId, ...body });

describe('RF-ALI-DIARIO-019 Ajustar os ingredientes ao registrar', () => {
  it('[RF-ALI-DIARIO-019] C01 Comi o planejado, com ajuste', async () => {
    const w = await makeWorld(['Pão francês', 'Arroz branco cru']);
    await w.targets(guilherme, { kcal: null, carbsG: 236 });
    await w.generate();
    const plan = (extra: object = {}) => w.h.ok(PEOPLE.guilherme, 'LogPlannedMeal', { familyId: FAMILY, memberId: guilherme, date: TODAY, meal: 'lunch', ...extra });
    await plan();
    expect(lastEntry(w.h)).toMatchObject({ kind: 'planned', quantity: 1 });
    expect(eaten(lastEntry(w.h))).toEqual({ 'Arroz branco cru': 60, 'Peito de frango': 125, 'Leite de coco': 150 });
    await plan({ ingredientAmounts: [{ foodId: w.foods['Arroz branco cru'], amount: 45 }] });
    expect(eaten(lastEntry(w.h))['Arroz branco cru']).toBe(45);
    // 206.25 + 285 + 45 g of rice, 162.9.
    expect(lastEntry(w.h).values.kcal).toBeCloseTo(654.2, 0);
  });

  it('[RF-ALI-DIARIO-019] C02 Registrar uma receita com flexíveis', async () => {
    const w = await makeWorld(['Arroz branco cru']);
    await logCurry(w);
    expect(lastEntry(w.h).ingredients!.find((i) => i.flexible)).toMatchObject({ name: 'Arroz branco cru', amount: 46.25, recipeAmount: 46.25 });
    expect(lastEntry(w.h).values.kcal).toBeCloseTo(658.7, 0);
  });

  it('[RF-ALI-DIARIO-019] C03 Mudar a porção depois do ajuste', async () => {
    const w = await makeWorld(['Arroz branco cru']);
    const { entryIds } = await logCurry(w, [['Arroz branco cru', 60], ['Leite de coco', 0]]);
    await update(w, entryIds[0]!, { quantity: 1.5 });
    // What was taken out stays out.
    expect(eaten(lastEntry(w.h))).toEqual({ 'Arroz branco cru': 90, 'Peito de frango': 187.5, 'Leite de coco': 0 });
    expect(lastEntry(w.h).values.kcal).toBeCloseTo(1.5 * (206.25 + 217.2), 0);
  });

  it('[RF-ALI-DIARIO-019] C04 Não comeu o ingrediente', async () => {
    const w = await makeWorld(['Arroz branco cru']);
    await logCurry(w, [['Arroz branco cru', 0]]);
    expect(lastEntry(w.h).values.kcal).toBeCloseTo(491.3, 0);
  });

  it('[RF-ALI-DIARIO-019] C06 Alterar depois de registrar', async () => {
    const w = await makeWorld(['Arroz branco cru']);
    const { entryIds } = await logCurry(w, [['Arroz branco cru', 60]]);
    await update(w, entryIds[0]!, { ingredientAmounts: [{ foodId: w.foods['Arroz branco cru'], amount: 100 }] });
    expect(eaten(lastEntry(w.h))).toMatchObject({ 'Arroz branco cru': 100, 'Peito de frango': 125 });
    // Moving it to another meal keeps the amounts.
    await update(w, entryIds[0]!, { meal: 'dinner' });
    expect(lastEntry(w.h)).toMatchObject({ meal: 'dinner', version: 3 });
    expect(eaten(lastEntry(w.h))['Arroz branco cru']).toBe(100);
  });

  it('[RF-ALI-DIARIO-019] C07 O ajuste é só meu', async () => {
    const w = await makeWorld(['Arroz branco cru']);
    await w.generate();
    const before = structuredClone(menuOf(w.h));
    await w.h.ok(PEOPLE.guilherme, 'LogPlannedMeal', { familyId: FAMILY, memberId: guilherme, date: TODAY, meal: 'lunch', ingredientAmounts: [{ foodId: w.foods['Arroz branco cru'], amount: 60 }] });
    expect(menuOf(w.h)).toEqual(before);
  });

  it('[RF-ALI-DIARIO-019] C09 Tirar um ingrediente que não usei', async () => {
    const w = await makeWorld(['Arroz branco cru']);
    const recipe = () => structuredClone([...w.h.store.records.entries()].filter(([key]) => key.includes('#recipe#')));
    const before = recipe();
    await logCurry(w, [['Leite de coco', 0]]);
    // It stays in the entry at 0, so "Alterar" can put it back.
    expect(eaten(lastEntry(w.h))['Leite de coco']).toBe(0);
    expect(lastEntry(w.h).values.kcal).toBeCloseTo(658.7 - 285, 0);
    expect(recipe()).toEqual(before);
  });

  it('[RF-ALI-DIARIO-019] C10 Mudar a quantidade de um ingrediente não flexível', async () => {
    const w = await makeWorld(['Arroz branco cru']);
    await logCurry(w, [['Leite de coco', 200]]);
    expect(eaten(lastEntry(w.h))).toEqual({ 'Arroz branco cru': 46.25, 'Peito de frango': 125, 'Leite de coco': 200 });
    expect(lastEntry(w.h).values.kcal).toBeCloseTo(658.7 + 95, 0);
  });

  it('[RF-ALI-DIARIO-019] C11 Tirar um ingrediente do alimento composto', async () => {
    const h = await makeHarness();
    const { foodId, sugar } = await coffeeWithMilk(h);
    const log = (item: object) => h.ok(PEOPLE.marina, 'LogFood', { familyId: FAMILY, memberId: marina, date: TODAY, meal: 'breakfast', items: [{ kind: 'food', foodId, ...item }] });
    await log({ ingredientAmounts: [{ foodId: sugar, amount: 0 }] });
    expect(lastEntry(h)).toMatchObject({ name: 'Café com leite', values: { kcal: 34 } });
    await log({});
    expect(lastEntry(h).values.kcal).toBe(73);
  });

  it('[RF-ALI-DIARIO-019] C12 Pôr de volta ao alterar', async () => {
    const w = await makeWorld(['Arroz branco cru']);
    const { entryIds } = await logCurry(w, [['Leite de coco', 0]]);
    const { recipeAmount } = lastEntry(w.h).ingredients!.find((i) => i.amount === 0)!;
    await update(w, entryIds[0]!, { ingredientAmounts: [{ foodId: w.foods['Leite de coco'], amount: recipeAmount }] });
    expect(recipeAmount).toBe(150);
    expect(lastEntry(w.h).values.kcal).toBeCloseTo(658.7, 0);
  });

  it('[RF-ALI-DIARIO-019] C13 Tirar todos os ingredientes', async () => {
    const w = await makeWorld([]);
    const log = (foodId: string) => w.h.send(PEOPLE.guilherme, 'LogFood', { familyId: FAMILY, memberId: guilherme, date: TODAY, meal: 'dinner', items: [{ kind: 'recipe', recipeId: w.recipes['Jantar'], ingredientAmounts: [{ foodId, amount: 0 }] }] });
    const codeOf = async (foodId: string) => ((await log(foodId)).body as unknown as { code: string }).code;
    expect(await codeOf(w.foods['Jantar pronto'])).toBe('ingredient-required');
    expect(await codeOf(w.foods['Ovo'])).toBe('ingredient-not-in-dish');
  });
});

describe('Cardápio de antes da lista de ingredientes (RN-ALI-DIARIO-021)', () => {
  it('[RN-ALI-DIARIO-021] usa a receita de hoje enquanto ela vale o mesmo; senão, registra sem lista', async () => {
    const w = await makeWorld(['Arroz branco cru']);
    await w.generate();
    const key = `${FAMILY}#menu#2026-12-07`;
    const record = w.h.store.records.get(key)!;
    const meals = menuOf(w.h)!.meals.map(({ recipe: { otherIngredients: _others, ...recipe }, ...meal }: { recipe: Record<string, unknown> }) => ({ ...meal, recipe }));
    w.h.store.records.set(key, { ...record, data: { ...(record.data as object), meals } } as typeof record);
    const plan = () => w.h.ok(PEOPLE.guilherme, 'LogPlannedMeal', { familyId: FAMILY, memberId: guilherme, date: TODAY, meal: 'lunch' });
    await plan();
    expect(lastEntry(w.h).ingredients).toHaveLength(3);
    await w.h.ok(PEOPLE.marina, 'UpdateRecipe', { familyId: FAMILY, recipeId: w.recipes['Frango ao curry com arroz'], servings: 2 });
    await plan();
    expect(lastEntry(w.h).ingredients).toBeUndefined();
    expect(lastEntry(w.h).values.kcal).toBeCloseTo(658.7, 0);
  });
});
