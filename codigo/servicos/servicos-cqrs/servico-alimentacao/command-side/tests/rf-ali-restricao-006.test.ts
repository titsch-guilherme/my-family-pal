import { describe, expect, it } from 'vitest';
import { BOLO, FAMILY, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-RESTRICAO-006 Marcar alérgenos e dietas de um alimento da família', () => {
  it('[RF-ALI-RESTRICAO-006] C01 Marcar depois de cadastrar', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { ...BOLO, allergens: ['gluten-cereals'], notForDiets: ['vegan'] });
    expect(h.food(foodId)).toMatchObject({ allergens: ['gluten-cereals'], notForDiets: ['vegan'] });
    await h.ok(PEOPLE.marina, 'SetFoodAllergens', { familyId: FAMILY, foodId, allergens: ['gluten-cereals', 'milk'] });
    expect(h.food(foodId)).toMatchObject({ allergens: ['gluten-cereals', 'milk'], notForDiets: ['vegan'] });
    expect((await h.send(PEOPLE.marina, 'SetFoodAllergens', { familyId: FAMILY, foodId, allergens: ['kryptonite'] })).status).toBeGreaterThanOrEqual(400);
  });

  it('[RF-ALI-RESTRICAO-006] C02 Alimento do catálogo base', async () => {
    const h = await makeHarness();
    const base = await h.send(PEOPLE.marina, 'SetFoodAllergens', { familyId: FAMILY, foodId: 'alimento-iogurte-natural-integral', allergens: [] });
    expect(base.status).toBe(404);
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: 'alimento-iogurte-natural-integral' });
    expect(h.food(foodId)).toMatchObject({ allergens: ['milk'] });
  });
});
