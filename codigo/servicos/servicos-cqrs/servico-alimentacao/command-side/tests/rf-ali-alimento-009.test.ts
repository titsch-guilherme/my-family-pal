import { describe, expect, it } from 'vitest';
import { seedBaseFoods } from '../src/main/container.ts';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-ALIMENTO-009 Catálogo base somente leitura para a família', () => {
  it('[RF-ALI-ALIMENTO-009] C01 Tentativa de alterar item do base', async () => {
    const h = await makeHarness();
    for (const [name, body] of [
      ['UpdateFood', { familyId: FAMILY, foodId: 'alimento-arroz-branco-cozido', name: 'Arroz' }],
      ['DeleteFood', { familyId: FAMILY, foodId: 'alimento-arroz-branco-cozido' }],
      ['AddFoodMeasure', { familyId: FAMILY, foodId: 'alimento-arroz-branco-cozido', measure: { kind: 'custom', name: 'prato', baseAmount: 200 } }],
    ] as const) {
      expect((await h.send(PEOPLE.guilherme, name, body)).status).toBe(404);
    }
    expect(h.store.records.size).toBe(0);
  });

  it('[RF-ALI-ALIMENTO-009] C02 Item desativado no catálogo base', async () => {
    const foods = seedBaseFoods().map((f) => (f.foodId === 'alimento-suco-de-laranja' ? { ...f, active: false } : f));
    const h = await makeHarness(foods);
    const reply = await h.send(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: 'alimento-suco-de-laranja' });
    expect(reply.status).toBe(422);
    expect(reply.body.code).toBe('base-food-inactive');
  });
});
