import { describe, expect, it } from 'vitest';
import type { DiaryEntry } from '../src/domain/diary.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { coffeeWithMilk } from './diary-helpers.ts';
import { makeWorld } from './flexible-helpers.ts';

const YESTERDAY = '2026-12-07';
const TODAY = '2026-12-08';
const { guilherme, marina } = MEMBERS;

type Harness = Awaited<ReturnType<typeof makeHarness>>;
const entriesOf = (h: Harness) => [...h.store.records.entries()].filter(([key]) => key.includes('#entry#')).map(([, r]) => r.data as DiaryEntry);
const eaten = (entry: DiaryEntry) => Object.fromEntries(entry.ingredients!.map((i) => [i.name, i.amount]));

describe('RF-ALI-DIARIO-018 Ver no diário os ingredientes de cada prato', () => {
  it('[RF-ALI-DIARIO-018] C01 Receita registrada mostra os ingredientes', async () => {
    const w = await makeWorld(['Arroz branco cru']);
    const rice = w.foods['Arroz branco cru'];
    await w.h.ok(PEOPLE.guilherme, 'LogFood', { familyId: FAMILY, memberId: guilherme, date: TODAY, meal: 'lunch', items: [{ kind: 'recipe', recipeId: w.recipes['Frango ao curry com arroz'], quantity: 1, ingredientAmounts: [{ foodId: rice, amount: 80 }] }] });
    const [entry] = entriesOf(w.h);
    expect(eaten(entry!)).toEqual({ 'Peito de frango': 125, 'Arroz branco cru': 80, 'Leite de coco': 150 });
    expect(entry!.ingredients!.find((i) => i.foodId === rice)).toMatchObject({ flexible: true, unit: 'g', recipeAmount: 46.25 });
    // The dish is the sum: chicken 206.25, coconut milk 285 and 80 g of rice 289.6.
    expect(entry!.values.kcal).toBeCloseTo(780.9, 0);
  });

  it('[RF-ALI-DIARIO-018] C03 Alimento composto', async () => {
    const h = await makeHarness();
    const { foodId } = await coffeeWithMilk(h);
    const log = (extra: object) => h.ok(PEOPLE.marina, 'LogFood', { familyId: FAMILY, memberId: marina, date: TODAY, meal: 'breakfast', items: [{ kind: 'food', foodId, ...extra }] });
    await log({});
    await log({ measureId: 'gram', quantity: 420 });
    const [cup, twoCups] = entriesOf(h);
    expect(cup).toMatchObject({ name: 'Café com leite', quantity: 1, values: { kcal: 73 } });
    expect(eaten(cup!)).toEqual({ 'Café coado': 150, 'Leite integral': 50, 'Açúcar': 10 });
    expect(eaten(twoCups!)['Açúcar']).toBeCloseTo((10 * twoCups!.baseAmount!) / cup!.baseAmount!, 1);
  });

  it('[RF-ALI-DIARIO-018] C05 A receita muda depois', async () => {
    const w = await makeWorld([]);
    const recipeId = w.recipes['Frango ao curry com arroz'];
    await w.h.ok(PEOPLE.guilherme, 'LogFood', { familyId: FAMILY, memberId: guilherme, date: YESTERDAY, meal: 'lunch', items: [{ kind: 'recipe', recipeId, quantity: 1 }] });
    const before = entriesOf(w.h);
    await w.h.ok(PEOPLE.marina, 'UpdateRecipe', { familyId: FAMILY, recipeId, ingredients: [{ foodId: w.foods['Ovo'], measureId: 'gram', quantity: 100 }] });
    expect(entriesOf(w.h)).toEqual(before);
  });

  it('[RF-ALI-DIARIO-018] C06 Registro de antes da mudança', async () => {
    const w = await makeWorld([]);
    const h = w.h;
    const { entryIds } = await h.ok<{ entryIds: string[] }>(PEOPLE.guilherme, 'LogFood', { familyId: FAMILY, memberId: guilherme, date: TODAY, meal: 'lunch', items: [{ kind: 'recipe', recipeId: w.recipes['Lanche'], quantity: 1 }] });
    const [key, record] = [...h.store.records.entries()].find(([k]) => k.includes('#entry#'))!;
    const { ingredients: _ingredients, ...old } = record.data as DiaryEntry;
    h.store.records.set(key, { ...record, data: old } as typeof record);
    // It still changes its quantity, and has no list to change.
    await h.ok(PEOPLE.guilherme, 'UpdateDiaryEntry', { familyId: FAMILY, entryId: entryIds[0], quantity: 2 });
    expect(entriesOf(h)[0]).toMatchObject({ quantity: 2, values: { kcal: 400 } });
    expect(entriesOf(h)[0]!.ingredients).toBeUndefined();
    const refused = await h.send(PEOPLE.guilherme, 'UpdateDiaryEntry', { familyId: FAMILY, entryId: entryIds[0], ingredientAmounts: [{ foodId: w.foods['Lanche pronto'], amount: 10 }] });
    expect([refused.status, (refused.body as unknown as { code: string }).code]).toEqual([422, 'no-ingredients']);
  });

  it('[RF-ALI-DIARIO-018] C07 Copiar e remover o prato', async () => {
    const w = await makeWorld(['Arroz branco cru']);
    await w.h.ok(PEOPLE.guilherme, 'LogFood', { familyId: FAMILY, memberId: guilherme, date: YESTERDAY, meal: 'lunch', items: [{ kind: 'recipe', recipeId: w.recipes['Frango ao curry com arroz'], ingredientAmounts: [{ foodId: w.foods['Arroz branco cru'], amount: 80 }] }] });
    const { entryIds } = await w.h.ok<{ entryIds: string[] }>(PEOPLE.guilherme, 'CopyDiaryMeal', { familyId: FAMILY, memberId: guilherme, fromDate: YESTERDAY, fromMeal: 'lunch', toDate: TODAY, toMeal: 'lunch' });
    const [source, copy] = entriesOf(w.h);
    expect([copy!.date, copy!.ingredients, copy!.values]).toEqual([TODAY, source!.ingredients, source!.values]);
    await w.h.ok(PEOPLE.guilherme, 'DeleteDiaryEntry', { familyId: FAMILY, entryId: entryIds[0] });
    expect(entriesOf(w.h)).toEqual([source]);
  });
});
