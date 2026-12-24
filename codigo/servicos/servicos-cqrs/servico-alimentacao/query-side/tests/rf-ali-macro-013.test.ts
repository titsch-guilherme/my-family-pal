import { describe, expect, it } from 'vitest';
import { MemoryBaseCatalog } from '../src/adapters/outbound/memory/memory-read-model.ts';
import type { BaseFoodView, FamilyFoodView } from '../src/domain/food-view.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { grams, kcalTarget, seedTargets } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, familyFood, foodEvent, makeHarness } from './helpers.ts';

const WHEY: FamilyFoodView = { ...familyFood(), foodId: 'F-WHEY', name: 'Whey protein', state: 'solid', per100: { kcal: 393, proteinG: 80, carbsG: 8, fatG: 4 }, measures: [], defaultMeasureId: null };
const LATTE: FamilyFoodView = {
  ...WHEY,
  foodId: 'F-CAFE-COM-LEITE',
  name: 'Café com leite',
  per100: { kcal: 34.62, proteinG: 0.83, carbsG: 6.12, fatG: 0.79 },
  measures: [{ measureId: 'M-XICARA', kind: 'serving', name: 'xícara', baseAmount: 210 }],
  defaultMeasureId: 'M-XICARA',
  composition: { servingName: '1 xícara', servingMeasureId: 'M-XICARA', ingredients: [], partialNutrients: [] },
};
const ITEMS = [
  { foodId: LATTE.foodId, measureId: 'M-XICARA', ownMeasure: true, quantity: 1, baseAmount: 210 },
  { foodId: WHEY.foodId, measureId: 'gram', ownMeasure: false, quantity: 30, baseAmount: 30 },
];
const record = (items: unknown[], version = 1) => ({ familyId: FAMILY, kind: 'dailyfoods' as const, id: MEMBERS.guilherme, version, data: { memberId: MEMBERS.guilherme, items } });

const setup = async (foods: FamilyFoodView[] = [LATTE, WHEY], items: unknown[] = ITEMS) => {
  const h = await makeHarness(foods);
  await seedTargets(h.views, MEMBERS.guilherme, kcalTarget(2200));
  await h.views.putRecordIfNewer(record(items));
  const daily = async () => ((await h.get(PEOPLE.guilherme, 'GetMemberMacroTargets', { memberId: MEMBERS.guilherme })).body as any).dailyFoods;
  return { h, daily };
};

describe('RF-ALI-MACRO-013 Alimentos do dia a dia, descontados da meta no cardápio', () => {
  it('[RF-ALI-MACRO-013] C01 Marcar um alimento do dia a dia', async () => {
    const { h, daily } = await setup();
    const { totals, items } = await daily();
    expect(items).toHaveLength(2);
    expect(Math.round(totals.kcal)).toBe(191);
    expect(items[0]).toMatchObject({ name: 'Café com leite', composite: true, measureName: 'xícara', quantity: 1, baseAmount: 210, baseUnit: 'g' });
    expect(items[1]).toMatchObject({ name: 'Whey protein', composite: false, measureName: 'gram', quantity: 30, baseAmount: 30, values: { kcal: 117.9, proteinG: 24 } });
    // The list waits for the next target: without one it does not come.
    await seedTargets(h.views, MEMBERS.guilherme, null, 2);
    expect(await daily()).toBeUndefined();
    await seedTargets(h.views, MEMBERS.guilherme, grams(100, null, null), 3);
    expect((await daily()).items).toHaveLength(2);
  });

  it('[RF-ALI-MACRO-013] C01 segue o alimento: a medida que saiu vira gramas e o alimento excluído sai', async () => {
    const { daily } = await setup([{ ...LATTE, measures: [], defaultMeasureId: null }]);
    expect((await daily()).items).toEqual([expect.objectContaining({ foodId: LATTE.foodId, measureId: 'gram', measureName: 'gram', quantity: 210, baseAmount: 210 })]);
  });

  it('[RF-ALI-MACRO-013] C01 o alimento do catálogo base vem com o nome no idioma do app (DEC-347)', async () => {
    const egg: BaseFoodView = { ...seedBaseFoods()[0]!, foodId: 'usda-171287', name: 'Egg, whole, raw, fresh', names: { 'pt-BR': 'Ovo, inteiro, cru, fresco' }, active: true };
    const h = await makeHarness([], new MemoryBaseCatalog([egg]));
    await seedTargets(h.views, MEMBERS.guilherme, kcalTarget(2200));
    await h.views.putRecordIfNewer(record([{ foodId: egg.foodId, measureId: 'gram', ownMeasure: false, quantity: 50, baseAmount: 50 }]));
    const nameFor = async (locale: Record<string, string>) => ((await h.get(PEOPLE.guilherme, 'GetMemberMacroTargets', { memberId: MEMBERS.guilherme, ...locale })).body as any).dailyFoods.items[0].name;
    expect(await nameFor({ locale: 'pt-BR' })).toBe('Ovo, inteiro, cru, fresco');
    expect(await nameFor({ locale: 'en-US' })).toBe('Egg, whole, raw, fresh');
    expect(await nameFor({})).toBe('Egg, whole, raw, fresh');
  });

  it('[RF-ALI-MACRO-013] C04 Tirar um alimento', async () => {
    const { h, daily } = await setup();
    h.source.putRecord(record([ITEMS[0]], 2));
    await h.container.project({ ...foodEvent('FoodUpdated', 'x'), type: 'mfp.nutrition.DailyFoodSet.v1', data: { memberId: MEMBERS.guilherme } });
    expect((await daily()).items.map((i: any) => i.name)).toEqual(['Café com leite']);
    h.source.putRecord(record([], 3));
    await h.container.project({ ...foodEvent('FoodUpdated', 'y'), type: 'mfp.nutrition.DailyFoodSet.v1', data: { memberId: MEMBERS.guilherme } });
    expect(await daily()).toBeUndefined();
  });
});
