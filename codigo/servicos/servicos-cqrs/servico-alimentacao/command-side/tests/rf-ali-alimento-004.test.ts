import { describe, expect, it } from 'vitest';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';

const IOGURTE = 'alimento-iogurte-natural-integral';

describe('RF-ALI-ALIMENTO-004 Adicionar alimento do catálogo base ao catálogo da família', () => {
  it('[RF-ALI-ALIMENTO-004] C01 Adicionar', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE });
    expect(h.food(foodId)).toMatchObject({ name: 'Iogurte natural integral', fromBaseFoodId: IOGURTE, verified: true, defaultMeasureId: 'medida-pote', per100: { kcal: 61 } });
    expect(h.eventTypes()).toEqual(['FoodCreated']);
  });

  it('[RF-ALI-ALIMENTO-004] C02 Já adicionado', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE });
    const again = await h.send(PEOPLE.guilherme, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE });
    expect(again.status).toBe(409);
    expect(again.body.code).toBe('already-in-family');
  });

  it('[RF-ALI-ALIMENTO-004] C03 Porção inválida', async () => {
    const h = await makeHarness();
    const zero = await h.send(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE, defaultMeasure: { kind: 'serving', baseAmount: 0 } });
    expect([400, 422]).toContain(zero.status);
    expect(h.store.records.size).toBe(0);
    const ok = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE, defaultMeasure: { kind: 'serving', baseAmount: 200 } });
    expect(h.food(ok.foodId)).toMatchObject({ measures: [{ kind: 'serving', baseAmount: 200 }, {}, {}, {}] });
  });

  it('dependente não altera o catálogo; item inexistente responde 404', async () => {
    const h = await makeHarness();
    expect((await h.send(PEOPLE.lia, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: IOGURTE })).status).toBe(403);
    const missing = await h.send(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: 'nada' });
    expect(missing.status).toBe(404);
    expect(missing.body.code).toBe('base-food-not-found');
  });
});
