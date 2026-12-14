import { describe, expect, it } from 'vitest';
import { BOLO, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-ALIMENTO-013 Informação nutricional completa', () => {
  it('[RF-ALI-ALIMENTO-013] C01 Detalhe com nutrientes', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { ...BOLO, nutrients: { fiber: 2.3, sodium: 491 } });
    expect(h.food(foodId)?.nutrientsPer100).toEqual({ fiber: 2.3, sodium: 491 });
  });

  it('[RF-ALI-ALIMENTO-013] C02 Nutriente não informado', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', BOLO);
    expect(h.food(foodId)?.nutrientsPer100).toEqual({});
  });

  it('[RF-ALI-ALIMENTO-013] C03 Cadastrar nutrientes opcionais', async () => {
    const h = await makeHarness();
    const unknown = await h.send(PEOPLE.marina, 'CreateFood', { ...BOLO, nutrients: { caffeine: 10 } });
    expect(unknown.status).toBeGreaterThanOrEqual(400);
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { ...BOLO, nutrients: { 'saturated-fat': 1.2, potassium: 120 } });
    expect(h.food(foodId)?.nutrientsPer100).toEqual({ 'saturated-fat': 1.2, potassium: 120 });
  });
});
