import { describe, expect, it } from 'vitest';
import { calorieSplit } from '../src/domain/food-view.ts';
import { PEOPLE, familyFood, makeHarness } from './helpers.ts';

describe('RF-ALI-ALIMENTO-014 Distribuição das calorias por macro', () => {
  it('[RF-ALI-ALIMENTO-014] C01 Distribuição no detalhe', async () => {
    const h = await makeHarness();
    const { body } = await h.get<{ split: Record<string, number> }>(PEOPLE.marina, 'GetFood', { foodId: 'alimento-iogurte-natural-integral' });
    // 4,7 g carb (18,8 kcal), 3,5 g prot (14 kcal), 2,9 g gord (26,1 kcal): 32/24/44, somando 100.
    expect(body.split).toEqual({ carbs: 32, protein: 24, fat: 44 });
    expect(calorieSplit({ kcal: 0, proteinG: 1, carbsG: 1, fatG: 0 })).toEqual({ carbs: 50, protein: 50, fat: 0 });
  });

  it('[RF-ALI-ALIMENTO-014] C02 Alimento sem calorias de macros', async () => {
    const h = await makeHarness([familyFood({ per100: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 } })]);
    const { body } = await h.get<{ split: Record<string, number> }>(PEOPLE.marina, 'GetFood', { foodId: familyFood().foodId });
    expect(body.split).toEqual({ carbs: 0, protein: 0, fat: 0 });
  });
});
