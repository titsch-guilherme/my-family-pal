// The foods of a family for the operators (RF-BKO-API-005): the family's own commands, with the team as author.
import { describe, expect, it } from 'vitest';
import { MemoryBaseCatalog } from '../src/adapters/outbound/memory/memory-write-store.ts';
import { adminFoodCommands } from '../src/application/admin-food-commands.ts';
import { REASON, makeAdminHarness } from './admin-helpers.ts';
import { BOLO, FAMILY, NOW, PEOPLE } from './helpers.ts';
import { recipeOf } from './recipe-helpers.ts';

const VALUES = { ...BOLO.values, kcal: 300 };

const withFoodInRecipe = async () => {
  const h = await makeAdminHarness();
  const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', BOLO);
  const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', { familyId: FAMILY, name: 'Torrada', servings: 1, meals: ['breakfast'], ingredients: [{ foodId, measureId: 'gram', quantity: 100 }] });
  return { h, foodId, recipeId, fix: { familyId: FAMILY, foodId, values: VALUES } };
};

const useCases = ({ store, directory }: Awaited<ReturnType<typeof makeAdminHarness>>) => {
  let seq = 0;
  return adminFoodCommands({ store, directory, baseCatalog: new MemoryBaseCatalog([]), clock: { now: () => NOW }, ids: { next: () => `UC${++seq}` } });
};
const SESSION = { operator: { operatorId: 'bia' } } as never;

describe('management of the foods of a family', () => {
  it('[RF-BKO-API-005] C01 Corrigir um alimento da família: recomputes the recipes that use it, as the app does', async () => {
    const { h, foodId, recipeId, fix } = await withFoodInRecipe();
    expect(recipeOf(h, recipeId)?.['perServing'].kcal).toBe(259);
    const { status, body, effect } = await h.confirm('bia', 'AdminUpdateFood', fix);
    expect(status, JSON.stringify(body)).toBe(200);
    expect(h.food(foodId)).toMatchObject({ per100: { kcal: 300 }, version: 2 });
    expect(recipeOf(h, recipeId)?.['perServing'].kcal).toBe(300);
    expect(h.eventTypes().slice(-2)).toEqual(['FoodUpdated', 'RecipeUpdated']);
    expect(h.store.outbox.slice(-2).map((e) => e.actortype)).toEqual(['admin', 'admin']);
    expect(effect).toBe('Receitas recalculadas: 1. O diário e os cardápios já gerados não mudam. No alimento "Pão da padaria da esquina", mudam: calorias por 100 de 259 para 300.');
    expect(h.trail.records.at(-1)).toMatchObject({
      operation: 'AdminUpdateFood',
      familyId: FAMILY,
      reason: REASON,
      result: 'done',
      changes: [{ field: 'food', before: BOLO.name, after: BOLO.name }, { field: 'per100.kcal', before: 259, after: 300 }, { field: 'recipesRecomputed', after: 1 }],
    });
  });

  it('keeps in the trail what changed in a food of more recipes than one transaction holds', async () => {
    const { h, foodId, fix } = await withFoodInRecipe();
    for (let i = 0; i < 45; i += 1) await h.ok(PEOPLE.marina, 'CreateRecipe', { familyId: FAMILY, name: `Torrada ${i}`, servings: 1, meals: ['breakfast'], ingredients: [{ foodId, measureId: 'gram', quantity: 100 }] });
    const { status, effect } = await h.confirm('bia', 'AdminUpdateFood', fix);
    expect(status).toBe(200);
    expect(effect).toContain('Receitas recalculadas: 46.');
    expect(h.trail.records.at(-1)?.changes).toEqual([{ field: 'food', before: BOLO.name, after: BOLO.name }, { field: 'per100.kcal', before: 259, after: 300 }, { field: 'recipesRecomputed', after: 46 }]);
  });

  it('counts what is recomputed through a composite food made with it', async () => {
    const { h, foodId, fix } = await withFoodInRecipe();
    const composite = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateCompositeFood', { familyId: FAMILY, name: 'Torrada pronta', servingName: '1 porção', ingredients: [{ foodId, measureId: 'gram', quantity: 100 }] });
    await h.ok(PEOPLE.marina, 'CreateRecipe', { familyId: FAMILY, name: 'Lanche', servings: 1, meals: ['breakfast'], ingredients: [{ foodId: composite.foodId, measureId: 'gram', quantity: 100 }] });
    const { status, effect } = await h.confirm('bia', 'AdminUpdateFood', fix);
    expect(status).toBe(200);
    expect(h.food(composite.foodId)).toMatchObject({ per100: { kcal: 300 } });
    expect(effect).toContain('Receitas recalculadas: 2. Alimentos compostos recalculados: 1.');
    expect(h.trail.records.at(-1)?.changes).toEqual(expect.arrayContaining([{ field: 'recipesRecomputed', after: 2 }, { field: 'compositesRecomputed', after: 1 }]));
  });

  it('says that only the kind of a named measure changed', async () => {
    const h = await makeAdminHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { ...BOLO, measures: [{ kind: 'slice', name: 'Pedaço', baseAmount: 25 }] });
    const { effect } = await h.confirm('bia', 'AdminUpdateFood', { familyId: FAMILY, foodId, values: BOLO.values, measures: [{ kind: 'unit', name: 'Pedaço', baseAmount: 25 }] });
    expect(effect).toContain('mudam: medidas');
    expect(h.trail.records.at(-1)?.changes).toContainEqual({ field: 'measures', before: expect.arrayContaining(['Pedaço (slice): 25']), after: expect.arrayContaining(['Pedaço (unit): 25']) });
  });

  it('[RF-BKO-API-005] C01 Corrigir um alimento da família: the use case alone says what changes, and its preview writes nothing', async () => {
    const { h, fix } = await withFoodInRecipe();
    const before = structuredClone([...h.store.records]);
    const { updateFood } = useCases(h);
    expect(await updateFood.preview(fix, SESSION)).toMatchObject({ target: { type: 'family', id: FAMILY }, effect: expect.stringContaining('Receitas recalculadas: 1.') });
    expect((await updateFood.preview({ ...fix, values: BOLO.values }, SESSION)).effect).toBe('O alimento "Pão da padaria da esquina" fica como está.');
    expect((await updateFood.preview({ ...fix, values: BOLO.values, name: 'Pão', measures: [{ kind: 'slice', baseAmount: 25 }] }, SESSION)).effect).toContain('mudam: nome para "Pão"; medidas.');
    expect([...h.store.records]).toEqual(before);
  });

  it('creates with the team as the author, and deletes with the rules of the app', async () => {
    const { h, foodId } = await withFoodInRecipe();
    const created = await h.confirm('rafa', 'AdminCreateFood', { ...BOLO, name: 'Granola da casa' });
    expect(created.status, JSON.stringify(created.body)).toBe(200);
    expect(h.food(created.body.result.foodId)).toMatchObject({ name: 'Granola da casa', createdBy: 'mfp-team' });
    expect(await h.preview('rafa', 'AdminDeleteFood', { familyId: FAMILY, foodId })).toMatchObject({ status: 409, body: { code: 'food-in-recipe', errors: [{ detail: 'Torrada' }] } });
    const removed = await h.confirm('rafa', 'AdminDeleteFood', { familyId: FAMILY, foodId: created.body.result.foodId });
    expect(removed.effect).toContain('O alimento "Granola da casa" sai do catálogo');
    expect(h.food(created.body.result.foodId)).toBeUndefined();
    expect(h.trail.records.at(-1)?.changes).toEqual([{ field: 'food', before: 'Granola da casa' }]);
  });

  it('is for the platform administrator and the support only', async () => {
    const { h, fix } = await withFoodInRecipe();
    expect((await h.preview('caio', 'AdminUpdateFood', fix)).status).toBe(403);
  });
});
