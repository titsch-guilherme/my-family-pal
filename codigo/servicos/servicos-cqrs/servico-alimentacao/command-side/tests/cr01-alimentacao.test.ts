// Fixes of the code review cr01 in the nutrition command side (DEC-338).
import { describe, expect, it } from 'vitest';
import type { Commit } from '../src/ports/write-store.ts';
import { updateFamilyFood, type FamilyFood } from '../src/domain/food.ts';
import { RECOMPUTED_PER_TRANSACTION } from '../src/application/made-with.ts';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';
import { ARROZ, CEM_KCAL, recipeOf } from './recipe-helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;

/** Items each commit would send to DynamoDB in one TransactWriteItems. */
const watchCommits = (h: Harness) => {
  const sizes: number[] = [];
  const commit = h.store.commit.bind(h.store);
  h.store.commit = (c: Commit) => {
    sizes.push(c.puts.length + c.deletes.length + c.events.length + (c.idempotency ? 1 : 0));
    return commit(c);
  };
  return sizes;
};

const recipeWith = (foodId: string, n: number, measureId = 'medida-caixinha', quantity = 1) => ({
  familyId: FAMILY,
  name: `Receita ${String(n).padStart(3, '0')}`,
  servings: 1,
  meals: ['lunch'],
  ingredients: [
    { foodId, measureId, quantity },
    { foodId: ARROZ, measureId: 'gram', quantity: 100 },
  ],
});

const creme = async (h: Harness) => {
  const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.guilherme, 'CreateFood', CEM_KCAL);
  const measureId = (h.food(foodId)!.measures as Array<{ measureId: string }>)[0]!.measureId;
  return { foodId, measureId };
};

describe('cr01 ALI-001: a food in many recipes', () => {
  it('editing a food used by more recipes than fit in one transaction recomputes them all, in commits within the limit', async () => {
    const h = await makeHarness();
    const { foodId, measureId } = await creme(h);
    const total = RECOMPUTED_PER_TRANSACTION + 15;
    const ids: string[] = [];
    for (let i = 0; i < total; i += 1) ids.push((await h.ok<{ recipeId: string }>(PEOPLE.guilherme, 'CreateRecipe', recipeWith(foodId, i, measureId))).recipeId);
    const sizes = watchCommits(h);
    await h.ok(PEOPLE.guilherme, 'UpdateFood', { familyId: FAMILY, foodId, values: { kcal: 200, proteinG: 2, carbsG: 4, fatG: 8 } });
    expect(sizes.length).toBe(2);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(100);
    // Every recipe has the same values: the first ones recomputed in the food's transaction, the rest after it.
    const kcal = ids.map((id) => recipeOf(h, id)!.perServing.kcal as number);
    expect(new Set(kcal).size).toBe(1);
    expect(recipeOf(h, ids[0]!)!.ingredients[0].values.kcal).toBe(400);
    expect(ids.every((id) => (recipeOf(h, id)!.version as number) === 2)).toBe(true);
    expect(h.eventTypes().filter((t) => t === 'RecipeUpdated')).toHaveLength(total);
  });
});

describe('cr01 ALI-003: measure ids of a food', () => {
  it('a measure of its own cannot take a universal id nor repeat one', async () => {
    const h = await makeHarness();
    const universal = await h.send(PEOPLE.guilherme, 'CreateFood', { ...CEM_KCAL, measures: [{ measureId: 'gram', kind: 'unit', baseAmount: 50 }] });
    expect(universal.status).toBe(422);
    expect(universal.body).toMatchObject({ code: 'invalid-measure' });
    const repeated = await h.send(PEOPLE.guilherme, 'CreateFood', {
      ...CEM_KCAL,
      measures: [
        { measureId: 'pote', kind: 'custom', name: 'pote', baseAmount: 100 },
        { measureId: 'pote', kind: 'custom', name: 'pote grande', baseAmount: 200 },
      ],
    });
    expect(repeated.status).toBe(422);
  });
});

describe('cr01 ALI-004: saving a food with no change', () => {
  it('keeps the seal of a base copy and writes no event nor recipe', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.guilherme, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: ARROZ });
    const before = h.food(foodId)!;
    const events = h.eventTypes().length;
    await h.ok(PEOPLE.guilherme, 'UpdateFood', { familyId: FAMILY, foodId });
    await h.ok(PEOPLE.guilherme, 'UpdateFood', { familyId: FAMILY, foodId, name: before.name });
    expect(h.food(foodId)).toEqual(before);
    expect(h.eventTypes()).toHaveLength(events);
    await h.ok(PEOPLE.guilherme, 'UpdateFood', { familyId: FAMILY, foodId, name: 'Arroz da casa' });
    expect(h.food(foodId)).toMatchObject({ verified: false, version: (before.version as number) + 1 });
  });

  it('[RF-ALI-ALIMENTO-015] C02 Alimento da família - salvar os mesmos valores mantém o selo, com as chaves guardadas em outra ordem', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.guilherme, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: ARROZ });
    const stored = h.food(foodId)! as unknown as FamilyFood;
    const reversed = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).reverse()) as T;
    // As DynamoDB may hand it back: the same values, the keys of each map in another order.
    const read: FamilyFood = { ...stored, per100: reversed(stored.per100), measures: stored.measures.map(reversed) };
    const same = { kcal: stored.per100.kcal, proteinG: stored.per100.proteinG, carbsG: stored.per100.carbsG, fatG: stored.per100.fatG };
    expect(updateFamilyFood(read, { name: stored.name, values: same }, new Date('2026-12-24T12:00:00Z'), () => 'm-new')).toBe(read);
    expect(updateFamilyFood(read, { values: { ...same, kcal: same.kcal + 1 } }, new Date('2026-12-24T12:00:00Z'), () => 'm-new')).toMatchObject({ verified: false });
  });

  it('[RF-ALI-ALIMENTO-015] C02 Alimento da família - salvar o formulário sem mudar nada mantém o selo de um item do base com duas casas decimais', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.guilherme, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: ARROZ });
    // "Garlic, raw" of the USDA load; the forms round each macro to one decimal before they send it.
    const read = { ...h.food(foodId)!, per100: { kcal: 143, proteinG: 6.62, carbsG: 28.2, fatG: 0.38 } } as unknown as FamilyFood;
    const sent = { kcal: 143, proteinG: 6.6, carbsG: 28.2, fatG: 0.4 };
    expect(updateFamilyFood(read, { name: read.name, values: sent }, new Date('2026-12-24T12:00:00Z'), () => 'm-new')).toBe(read);
    expect(updateFamilyFood(read, { values: { ...sent, fatG: 0.5 } }, new Date('2026-12-24T12:00:00Z'), () => 'm-new')).toMatchObject({
      verified: false,
      per100: { ...sent, fatG: 0.5 },
    });
  });
});

describe('cr01 ALI-006: a recipe and the deletion of its ingredient at the same time', () => {
  it('the deletion that read before the recipe was created reads again and refuses', async () => {
    const h = await makeHarness();
    const { foodId, measureId } = await creme(h);
    const commit = h.store.commit.bind(h.store);
    let raced = false;
    h.store.commit = async (c: Commit) => {
      if (!raced && c.deletes.some((d) => d.kind === 'food')) {
        raced = true;
        // Another adult creates a recipe with the food between the deletion's read and its commit.
        h.store.commit = commit;
        await h.ok(PEOPLE.marina, 'CreateRecipe', recipeWith(foodId, 1, measureId));
      }
      return commit(c);
    };
    const reply = await h.send(PEOPLE.guilherme, 'DeleteFood', { familyId: FAMILY, foodId });
    expect(raced).toBe(true);
    expect(reply.status).toBe(409);
    expect(reply.body).toMatchObject({ code: 'food-in-recipe' });
    expect(h.food(foodId)).toBeDefined();
  });

  it('the recipe that read the food before it was deleted reads again and refuses', async () => {
    const h = await makeHarness();
    const { foodId, measureId } = await creme(h);
    const commit = h.store.commit.bind(h.store);
    let raced = false;
    h.store.commit = async (c: Commit) => {
      if (!raced && c.puts.some((p) => p.record.kind === 'recipe')) {
        raced = true;
        h.store.commit = commit;
        await h.ok(PEOPLE.marina, 'DeleteFood', { familyId: FAMILY, foodId });
      }
      return commit(c);
    };
    const reply = await h.send(PEOPLE.guilherme, 'CreateRecipe', recipeWith(foodId, 1, measureId));
    expect(raced).toBe(true);
    expect(reply.status).toBe(422);
    expect(reply.body).toMatchObject({ code: 'food-not-found' });
  });
});

describe('cr01 ALI-007: a measure removed from a food', () => {
  it('a recipe whose amount becomes more than the typed limit in grams is still recomputed', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.guilherme, 'CreateFood', { ...CEM_KCAL, measures: [{ kind: 'custom', name: 'pacote', baseAmount: 5000 }] });
    const measureId = (h.food(foodId)!.measures as Array<{ measureId: string }>)[0]!.measureId;
    const { recipeId } = await h.ok<{ recipeId: string }>(PEOPLE.guilherme, 'CreateRecipe', recipeWith(foodId, 1, measureId, 3));
    await h.ok(PEOPLE.guilherme, 'UpdateFood', { familyId: FAMILY, foodId, measures: [] });
    expect(recipeOf(h, recipeId)!.ingredients[0]).toMatchObject({ measureId: 'gram', quantity: 15000 });
  });
});
