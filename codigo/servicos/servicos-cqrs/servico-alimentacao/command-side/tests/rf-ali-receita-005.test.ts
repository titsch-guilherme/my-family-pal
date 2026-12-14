import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { RECIPE, recipeOf } from './recipe-helpers.ts';

describe('RF-ALI-RECEITA-005 Excluir receita', () => {
  it('[RF-ALI-RECEITA-005] C01 Exclusão confirmada', async () => {
    const h = await makeHarness();
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', RECIPE);
    expect((await h.send(PEOPLE.lia, 'DeleteRecipe', { familyId: FAMILY, recipeId })).status).toBe(403);
    await h.ok(PEOPLE.guilherme, 'DeleteRecipe', { familyId: FAMILY, recipeId });
    expect(recipeOf(h, recipeId)).toBeUndefined();
    expect(h.eventTypes()).toEqual(['RecipeCreated', 'RecipeDeleted']);
    expect((await h.send(PEOPLE.guilherme, 'DeleteRecipe', { familyId: FAMILY, recipeId })).status).toBe(404);
  });

  it('[RF-ALI-RECEITA-005] C02 Receita em cardápio vigente', async () => {
    // O que já foi planejado ou registrado guarda a cópia da receita (RN-ALI-RECEITA-006, ADR-0047): o registro do
    // diário segue com nome e valores depois da exclusão. O aviso com as semanas é da tela (consulta do cardápio).
    const h = await makeHarness();
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', RECIPE);
    await h.ok(PEOPLE.marina, 'LogFood', { familyId: FAMILY, memberId: MEMBERS.marina, date: '2026-12-08', meal: 'lunch', items: [{ kind: 'recipe', recipeId, quantity: 1 }] });
    await h.ok(PEOPLE.marina, 'DeleteRecipe', { familyId: FAMILY, recipeId });
    const entry = [...h.store.records.entries()].find(([k]) => k.includes('#entry#'))![1].data as Record<string, any>;
    expect(entry).toMatchObject({ kind: 'recipe', name: RECIPE.name, sourceId: recipeId });
    expect(entry.values.kcal).toBeGreaterThan(0);
  });
});
