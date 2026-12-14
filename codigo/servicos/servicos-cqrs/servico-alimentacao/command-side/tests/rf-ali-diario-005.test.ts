import { describe, expect, it } from 'vitest';
import { TODAY, YESTERDAY, dayEntries, logBody } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { RECIPE, recipeOf } from './recipe-helpers.ts';

describe('RF-ALI-DIARIO-005 Registrar uma receita', () => {
  it('[RF-ALI-DIARIO-005] C01 Registrar porções de uma receita', async () => {
    const h = await makeHarness();
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.guilherme, 'CreateRecipe', RECIPE);
    const perServing = recipeOf(h, recipeId)!.perServing.kcal;
    await h.ok(PEOPLE.guilherme, 'LogFood', logBody([{ kind: 'recipe', recipeId, quantity: 1.5 }], { memberId: MEMBERS.guilherme, meal: 'lunch' }));
    const [entry] = dayEntries(h, MEMBERS.guilherme);
    expect(entry).toMatchObject({ meal: 'lunch', kind: 'recipe', name: RECIPE.name, sourceId: recipeId, quantity: 1.5 });
    expect(entry!.values.kcal).toBeCloseTo(perServing * 1.5, 0);
  });

  it('[RF-ALI-DIARIO-005] C02 Receita na lista de busca, com adição rápida', async () => {
    // The "+" of the search list logs 1 serving: the item without a quantity is 1 serving.
    const h = await makeHarness();
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.guilherme, 'CreateRecipe', RECIPE);
    await h.ok(PEOPLE.guilherme, 'LogFood', logBody([{ kind: 'recipe', recipeId }], { memberId: MEMBERS.guilherme }));
    expect(dayEntries(h, MEMBERS.guilherme)[0]).toMatchObject({ kind: 'recipe', quantity: 1, values: { kcal: recipeOf(h, recipeId)!.perServing.kcal } });
  });

  it('[RF-ALI-DIARIO-005] C03 A receita muda depois', async () => {
    // RN-ALI-DIARIO-001: the entry keeps the values of when it was logged.
    const h = await makeHarness();
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.guilherme, 'CreateRecipe', RECIPE);
    await h.ok(PEOPLE.guilherme, 'LogFood', logBody([{ kind: 'recipe', recipeId, quantity: 1 }], { memberId: MEMBERS.guilherme, date: YESTERDAY }));
    const before = dayEntries(h, MEMBERS.guilherme, YESTERDAY)[0]!;
    await h.ok(PEOPLE.marina, 'UpdateRecipe', { familyId: FAMILY, recipeId, name: 'Frango com arroz', servings: 2 });
    expect(recipeOf(h, recipeId)!.perServing.kcal).not.toBe(before.values.kcal);
    expect(dayEntries(h, MEMBERS.guilherme, YESTERDAY)[0]).toEqual(before);
    expect(dayEntries(h, MEMBERS.guilherme, TODAY)).toEqual([]);
  });
});
