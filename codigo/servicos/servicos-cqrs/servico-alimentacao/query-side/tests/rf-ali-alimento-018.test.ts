import { describe, expect, it } from 'vitest';
import type { FamilyFoodView } from '../src/domain/food-view.ts';
import { FAMILY, PEOPLE, familyFood, foodEvent, makeHarness } from './helpers.ts';

const ingredient = (foodId: string, name: string, quantity: number, measureId: 'gram' | 'milliliter', kcal: number, allergens: string[] = []) => ({
  foodId, name, measureId, measureName: measureId === 'gram' ? 'g' : 'mL', quantity, baseAmount: quantity, baseUnit: measureId === 'gram' ? ('g' as const) : ('mL' as const),
  values: { kcal, proteinG: 0, carbsG: 0, fatG: 0 }, nutrients: {}, allergens,
});

/** "Café com leite" as the command side stores it. */
const LATTE: FamilyFoodView = {
  ...familyFood(),
  foodId: 'F-CAFE-COM-LEITE',
  name: 'Café com leite',
  per100: { kcal: 34.62, proteinG: 0.83, carbsG: 6.12, fatG: 0.79 },
  measures: [{ measureId: 'M-XICARA', kind: 'serving', name: 'xícara', baseAmount: 210 }],
  defaultMeasureId: 'M-XICARA',
  composition: {
    servingName: '1 xícara',
    servingMeasureId: 'M-XICARA',
    ingredients: [ingredient('F-CAFE', 'Café coado', 150, 'milliliter', 3), ingredient('F-LEITE', 'Leite integral', 50, 'milliliter', 31, ['milk']), ingredient('F-ACUCAR', 'Açúcar', 10, 'gram', 38.7)],
    partialNutrients: ['sodium'],
  },
};

describe('RF-ALI-ALIMENTO-018 Cadastrar alimento composto', () => {
  it('[RF-ALI-ALIMENTO-018] C02 Aparece na busca do diário', async () => {
    const h = await makeHarness();
    h.source.foods.set(`${FAMILY}#${LATTE.foodId}`, LATTE);
    await h.container.project(foodEvent('FoodCreated', LATTE.foodId));
    const { items } = (await h.get<{ items: any[] }>(PEOPLE.guilherme, 'SearchFoods', { text: 'café' })).body;
    expect(items.find((i) => i.foodId === LATTE.foodId)).toMatchObject({ source: 'family', name: 'Café com leite', defaultMeasure: 'xícara', defaultQuantity: 1, baseAmount: 210, perDefault: { kcal: 72.7 } });
  });

  it('[RF-ALI-ALIMENTO-018] C01 Valores pelos ingredientes', async () => {
    const plain = familyFood();
    const h = await makeHarness([LATTE, plain]);
    const get = async (foodId: string) => (await h.get<Record<string, any>>(PEOPLE.lia, 'GetFood', { foodId })).body;
    const { composition } = await get(LATTE.foodId);
    expect(composition).toMatchObject({ servingName: '1 xícara', servingAmount: 210, partialNutrients: ['sodium'] });
    expect(composition.ingredients.map((i: any) => [i.name, i.quantity, i.measureName, i.values.kcal])).toEqual([['Café coado', 150, 'mL', 3], ['Leite integral', 50, 'mL', 31], ['Açúcar', 10, 'g', 38.7]]);
    expect(await get(plain.foodId)).not.toHaveProperty('composition');
  });
});

describe('RF-ALI-ALIMENTO-021 Dividir o alimento composto em porções', () => {
  it('[RF-ALI-ALIMENTO-021] C01 Panela dividida em porções; sem o número gravado, 1', async () => {
    const pan: FamilyFoodView = { ...LATTE, foodId: 'F-PANELA', measures: [{ ...LATTE.measures[0]!, baseAmount: 42 }], composition: { ...LATTE.composition!, servings: 5 } };
    const h = await makeHarness([LATTE, pan]);
    const composition = async (foodId: string) => (await h.get<Record<string, any>>(PEOPLE.lia, 'GetFood', { foodId })).body.composition;
    expect(await composition(pan.foodId)).toMatchObject({ servings: 5, servingAmount: 42 });
    expect(await composition(LATTE.foodId)).toMatchObject({ servings: 1, servingAmount: 210 });
  });
});
