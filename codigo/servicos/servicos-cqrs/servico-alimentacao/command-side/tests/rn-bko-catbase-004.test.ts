import { createWorker } from '@mfp/service-kit';
import { describe, expect, it } from 'vitest';
import { createBaseFoodRecipesHandler } from '../src/adapters/inbound/sqs/base-food-recipes-handler.ts';
import { DynamoRecipeUsage } from '../src/adapters/outbound/dynamodb/dynamo-recipe-usage.ts';
import { MemoryBaseCatalog, MemoryWriteStore } from '../src/adapters/outbound/memory/memory-write-store.ts';
import { recomputeBaseFoodRecipes } from '../src/application/base-food-recipes.ts';
import type { BaseFood } from '../src/domain/food.ts';
import { newRecipe, type Recipe } from '../src/domain/recipe.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { ConcurrentUpdateError } from '../src/ports/write-store.ts';
import { FAMILY, NOW, OTHER_FAMILY } from './helpers.ts';

const [yogurt, other] = seedBaseFoods() as [BaseFood, BaseFood];

const setUp = (corrected: Partial<BaseFood>) => {
  const store = new MemoryWriteStore();
  const add = (familyId: string, recipeId: string, food: BaseFood) => {
    const recipe = newRecipe({
      recipeId, familyId, createdBy: 'M', now: NOW, foods: new Map([[food.foodId, food]]),
      fields: { name: recipeId, servings: 2, meals: ['breakfast'], ingredients: [{ foodId: food.foodId, measureId: food.defaultMeasureId ?? 'gram', quantity: 1 }] },
    });
    store.records.set(`${familyId}#recipe#${recipeId}`, { familyId, kind: 'recipe', id: recipeId, version: 1, data: recipe });
  };
  const recipes = () => [...store.records.values()].filter(({ kind }) => kind === 'recipe') as { id: string; version: number; familyId: string; data: Recipe }[];
  const run = recomputeBaseFoodRecipes({
    store,
    baseCatalog: new MemoryBaseCatalog<BaseFood>([{ ...yogurt, ...corrected }, other]),
    usage: {
      async *recipesWith(ids) {
        for (const { familyId, id, data } of recipes()) if (data.ingredients.some(({ foodId }) => ids.has(foodId))) yield { familyId, recipeId: id };
      },
    },
    clock: { now: () => NOW },
    ids: { next: () => `E${Math.random()}` },
  });
  return { store, add, run, recipe: (id: string) => recipes().find((found) => found.id === id)! };
};
const meta = { correlationId: 'c', traceparent: '00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01', causationId: 'E1' };

describe('RN-BKO-CATBASE-004: receitas que usam um item corrigido', () => {
  it('recalcula em todas as famílias, só as que usam o item, e repetir não muda nada', async () => {
    const { add, run, recipe, store } = setUp({ per100: { ...yogurt.per100, proteinG: yogurt.per100.proteinG + 2 } });
    add(FAMILY, 'r1', yogurt);
    add(OTHER_FAMILY, 'r2', yogurt);
    add(FAMILY, 'r3', other);
    const before = recipe('r1').data.perServing.proteinG;
    expect(await run(new Set([yogurt.foodId]), meta)).toBe(2);
    expect(recipe('r1')).toMatchObject({ version: 2, data: { version: 2 } });
    expect(recipe('r1').data.perServing.proteinG).toBeGreaterThan(before);
    expect(recipe('r2').version).toBe(2);
    expect(recipe('r3').version).toBe(1);
    expect(store.outbox.map(({ type, actortype }) => [type, actortype])).toEqual(Array(2).fill(['mfp.nutrition.RecipeUpdated.v1', 'system']));
    expect(await run(new Set([yogurt.foodId]), meta)).toBe(0);
  });

  it('a ordem em que a tabela devolve os campos não conta como mudança', async () => {
    const { add, run, store, recipe } = setUp({ per100: { ...yogurt.per100, proteinG: yogurt.per100.proteinG + 2 } });
    add(FAMILY, 'r1', yogurt);
    await run(new Set([yogurt.foodId]), meta);
    // DynamoDB keeps the values of a map, not the order of its keys.
    const reversed = (value: unknown): unknown =>
      Array.isArray(value) ? value.map(reversed) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).reverse().map(([key, inner]) => [key, reversed(inner)])) : value;
    for (const [key, record] of store.records) store.records.set(key, { ...record, data: reversed(record.data) });
    expect(await run(new Set([yogurt.foodId]), meta)).toBe(0);
    expect(recipe('r1').version).toBe(2);
  });

  it('uma medida que saiu do item continua valendo em gramas, e um item desativado continua na receita', async () => {
    const { add, run, recipe } = setUp({ measures: [], defaultMeasureId: null, active: false });
    add(FAMILY, 'r1', yogurt);
    const [ingredient] = recipe('r1').data.ingredients;
    expect(await run(new Set([yogurt.foodId]), meta)).toBe(1);
    expect(recipe('r1').data.ingredients).toMatchObject([{ measureId: 'gram', quantity: ingredient?.baseAmount, values: ingredient?.values }]);
  });

  it('se a pessoa edita a receita no mesmo momento, lê de novo', async () => {
    const { add, run, store, recipe } = setUp({ per100: { ...yogurt.per100, proteinG: yogurt.per100.proteinG + 2 }, name: 'Iogurte integral' });
    add(FAMILY, 'r1', yogurt);
    const before = recipe('r1').data.perServing.proteinG;
    const commit = store.commit.bind(store);
    let refused = false;
    store.commit = async (change) => {
      if (refused) return commit(change);
      refused = true;
      throw new ConcurrentUpdateError();
    };
    expect(await run(new Set([yogurt.foodId]), meta)).toBe(1);
    expect(recipe('r1').data.perServing.proteinG).toBeGreaterThan(before);
    // DEC-347: the ingredient keeps the name it was recorded with, in the language of the person who recorded it.
    expect(recipe('r1').data.ingredients[0]?.name).toBe(yogurt.name);
  });

  it('uma entrega da fila é uma leitura só, e uma falha devolve as mensagens', async () => {
    const calls: string[][] = [];
    const worker = createWorker({ service: 'test', side: 'command', env: 'test', stream: { write() {} } });
    const body = (baseFoodId: string) => JSON.stringify({ detail: { id: 'E1', correlationid: 'c', traceparent: meta.traceparent, data: { baseFoodId } } });
    const event = { Records: ['a', 'b', 'a'].map((id, i) => ({ messageId: String(i), body: body(id) })) };
    await createBaseFoodRecipesHandler(async (ids) => calls.push([...ids]), worker)(event);
    expect(calls).toEqual([['a', 'b']]);
    await expect(createBaseFoodRecipesHandler(() => Promise.reject(new Error('x')), worker)(event)).rejects.toThrow('x');
  });

  it('acha as receitas em todas as páginas da tabela', async () => {
    const row = (id: string, foodId: string) => ({ familyId: FAMILY, id, data: { ingredients: [{ foodId }] } });
    const pages = [{ Items: [row('r1', 'a'), row('r2', 'b')], LastEvaluatedKey: { PK: 'x' } }, { Items: [row('r3', 'a')] }];
    const found: string[] = [];
    for await (const { recipeId } of new DynamoRecipeUsage({ send: async () => pages.shift() }, 't').recipesWith(new Set(['a']))) found.push(recipeId);
    expect(found).toEqual(['r1', 'r3']);
  });
});
