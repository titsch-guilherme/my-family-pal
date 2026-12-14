import { describe, expect, it } from 'vitest';
import { BOLO, FAMILY, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-ALIMENTO-006 Editar alimento próprio', () => {
  it('[RF-ALI-ALIMENTO-006] C01 Edição propaga para receitas', async () => {
    // Receitas ainda não existem no modelo de escrita: o serviço publica FoodUpdated, que é o gatilho do
    // recálculo das receitas (RN-ALI-RECEITA-*). Registros do diário mantêm os valores congelados (ADR-0047).
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', BOLO);
    await h.ok(PEOPLE.guilherme, 'UpdateFood', { familyId: FAMILY, foodId, name: 'Pão francês', values: { kcal: 300, proteinG: 9, carbsG: 58, fatG: 3.1 } });
    expect(h.food(foodId)).toMatchObject({ name: 'Pão francês', per100: { kcal: 300, carbsG: 58 }, version: 2 });
    expect(h.eventTypes()).toEqual(['FoodCreated', 'FoodUpdated']);
  });

  it('[RF-ALI-ALIMENTO-006] C02 Item do catálogo base', async () => {
    const h = await makeHarness();
    const base = await h.send(PEOPLE.marina, 'UpdateFood', { familyId: FAMILY, foodId: 'alimento-iogurte-natural-integral', name: 'Meu iogurte' });
    expect(base.status).toBe(404);
    expect(base.body.code).toBe('food-not-found');
    // A cópia na família pode ser editada e perde o selo (RN-ALI-ALIMENTO-017).
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: 'alimento-iogurte-natural-integral' });
    await h.ok(PEOPLE.marina, 'UpdateFood', { familyId: FAMILY, foodId, name: 'Meu iogurte' });
    expect(h.food(foodId)).toMatchObject({ name: 'Meu iogurte', verified: false });
  });
});
