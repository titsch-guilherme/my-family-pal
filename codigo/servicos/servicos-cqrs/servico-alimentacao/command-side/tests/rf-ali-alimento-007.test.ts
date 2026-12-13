import { describe, expect, it } from 'vitest';
import { BOLO, FAMILY, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-ALIMENTO-007 Excluir alimento próprio', () => {
  it('[RF-ALI-ALIMENTO-007] C01 Exclusão de alimento sem uso', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', BOLO);
    await h.ok(PEOPLE.marina, 'DeleteFood', { familyId: FAMILY, foodId });
    expect(h.food(foodId)).toBeUndefined();
    expect(h.eventTypes()).toEqual(['FoodCreated', 'FoodDeleted']);
    expect((await h.send(PEOPLE.marina, 'DeleteFood', { familyId: FAMILY, foodId })).status).toBe(404);
  });

  it('[RF-ALI-ALIMENTO-007] C02 Alimento em uso', async () => {
    // Registros do diário e cardápios guardam os valores congelados (ADR-0047): excluir o alimento não os altera.
    // O bloqueio por receita (RN-ALI-ALIMENTO-010) entra com o catálogo de receitas (DEC-070).
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', BOLO);
    expect((await h.send(PEOPLE.lia, 'DeleteFood', { familyId: FAMILY, foodId })).status).toBe(403);
    expect(h.food(foodId)).toBeDefined();
  });
});
