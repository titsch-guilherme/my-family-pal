import { describe, expect, it } from 'vitest';
import { BOLO, FAMILY, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-ALIMENTO-010 Medidas do alimento ("Quanto?")', () => {
  it('[RF-ALI-ALIMENTO-010] C01 Escolher a medida', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: 'alimento-iogurte-natural-integral' });
    expect(h.food(foodId)?.measures).toEqual([
      { measureId: 'medida-pote', kind: 'serving', name: 'pote', baseAmount: 170 },
      { measureId: 'medida-colher-de-sopa', kind: 'custom', name: 'colher de sopa', baseAmount: 15 },
      { measureId: 'medida-xicara', kind: 'custom', name: 'xícara', baseAmount: 240 },
    ]);
  });

  it('[RF-ALI-ALIMENTO-010] C02 Medida de volume do catálogo', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: 'alimento-suco-de-laranja' });
    expect(h.food(foodId)).toMatchObject({ state: 'liquid', measures: [{ measureId: 'medida-copo', baseAmount: 250 }, { measureId: 'medida-xicara' }] });
  });

  it('[RF-ALI-ALIMENTO-010] C03 Adicionar uma medida a um alimento da família', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', BOLO);
    await h.ok(PEOPLE.marina, 'AddFoodMeasure', { familyId: FAMILY, foodId, measure: { kind: 'slice', baseAmount: 25 } });
    expect(h.food(foodId)).toMatchObject({ measures: [{ kind: 'serving', baseAmount: 50 }, { kind: 'slice', baseAmount: 25 }], version: 2 });
    const bad = await h.send(PEOPLE.marina, 'AddFoodMeasure', { familyId: FAMILY, foodId, measure: { kind: 'slice', baseAmount: 0 } });
    expect([400, 422]).toContain(bad.status);
  });
});
