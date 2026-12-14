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
    // RN-ALI-ALIMENTO-010: recusado, com as receitas que o usam. Registros do diário e cardápios guardam os valores
    // congelados (ADR-0047) e não impedem a exclusão.
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', BOLO);
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', {
      familyId: FAMILY,
      name: 'Panqueca de banana e aveia',
      servings: 3,
      meals: ['breakfast'],
      ingredients: [{ foodId, measureId: 'gram', quantity: 100 }],
    });
    const reply = await h.send(PEOPLE.marina, 'DeleteFood', { familyId: FAMILY, foodId });
    expect(reply.status).toBe(409);
    expect(reply.body.type).toMatch(/food-in-recipe$/);
    expect(reply.body.errors).toEqual([{ pointer: `/recipes/${recipeId}`, detail: 'Panqueca de banana e aveia' }]);
    expect(h.food(foodId)).toBeDefined();
    expect((await h.send(PEOPLE.lia, 'DeleteFood', { familyId: FAMILY, foodId })).status).toBe(403);
    await h.ok(PEOPLE.marina, 'DeleteRecipe', { familyId: FAMILY, recipeId });
    await h.ok(PEOPLE.marina, 'DeleteFood', { familyId: FAMILY, foodId });
    expect(h.food(foodId)).toBeUndefined();
  });
});
