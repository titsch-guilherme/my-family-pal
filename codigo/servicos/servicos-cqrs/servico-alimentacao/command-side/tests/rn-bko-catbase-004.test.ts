import { createWorker } from '@mfp/service-kit';
import { describe, expect, it } from 'vitest';
import { createBaseFoodRecipesHandler } from '../src/adapters/inbound/sqs/base-food-recipes-handler.ts';
import { CatalogWithBrands } from '../src/adapters/outbound/dynamodb/dynamo-branded-catalog.ts';
import { DynamoBaseFoodUsage } from '../src/adapters/outbound/dynamodb/dynamo-base-food-usage.ts';
import { MemoryBaseCatalog, MemoryWriteStore } from '../src/adapters/outbound/memory/memory-write-store.ts';
import { recomputeBaseFoodRecipes } from '../src/application/base-food-recipes.ts';
import { newCompositeFood, type CompositeFood } from '../src/domain/composite.ts';
import type { BaseFood } from '../src/domain/food.ts';
import { newRecipe, type IngredientFood, type Recipe } from '../src/domain/recipe.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { ConcurrentUpdateError, type BaseCatalog } from '../src/ports/write-store.ts';
import { FAMILY, NOW, OTHER_FAMILY } from './helpers.ts';

const [yogurt, other] = seedBaseFoods() as [BaseFood, BaseFood];

const setUp = (corrected: Partial<BaseFood>, withBrands = (base: BaseCatalog<BaseFood>) => base) => {
  const store = new MemoryWriteStore();
  const add = (familyId: string, recipeId: string, food: IngredientFood) => {
    const recipe = newRecipe({
      recipeId, familyId, createdBy: 'M', now: NOW, foods: new Map([[food.foodId, food]]),
      fields: { name: recipeId, servings: 2, meals: ['breakfast'], ingredients: [{ foodId: food.foodId, measureId: food.defaultMeasureId ?? 'gram', quantity: 1 }] },
    });
    store.records.set(`${familyId}#recipe#${recipeId}`, { familyId, kind: 'recipe', id: recipeId, version: 1, data: recipe });
  };
  const addComposite = (foodId: string, made: IngredientFood) => {
    const food = newCompositeFood({ foodId, familyId: FAMILY, name: foodId, servingName: '1 pote', ingredients: [{ foodId: made.foodId, measureId: 'gram', quantity: 100 }], foods: new Map([[made.foodId, made]]), createdBy: 'M', now: NOW, nextId: () => `m-${foodId}` });
    store.records.set(`${FAMILY}#food#${foodId}`, { familyId: FAMILY, kind: 'food', id: foodId, version: 1, data: food });
    return food;
  };
  const composite = (id: string) => store.records.get(`${FAMILY}#food#${id}`) as { version: number; data: CompositeFood };
  const recipes = () => [...store.records.values()].filter(({ kind }) => kind === 'recipe') as { id: string; version: number; familyId: string; data: Recipe }[];
  const run = recomputeBaseFoodRecipes({
    store,
    baseCatalog: withBrands(new MemoryBaseCatalog<BaseFood>([{ ...yogurt, ...corrected }, other])),
    usage: {
      familiesUsing: async (ids) =>
        new Set([...store.records.values()].flatMap(({ familyId, data }) => {
          const { ingredients = [], composition } = data as Partial<Recipe & CompositeFood>;
          return [...ingredients, ...(composition?.ingredients ?? [])].some(({ foodId }) => ids.has(foodId)) ? [familyId] : [];
        })),
    },
    clock: { now: () => NOW },
    ids: { next: () => `E${Math.random()}` },
  });
  return { store, add, addComposite, composite, run, recipe: (id: string) => recipes().find((found) => found.id === id)! };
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

  it('recalcula primeiro os alimentos compostos, um a partir do outro, e as receitas feitas com eles', async () => {
    const { add, addComposite, composite, run, recipe, store } = setUp({ per100: { ...yogurt.per100, proteinG: yogurt.per100.proteinG + 2 } });
    // The outer one comes first in the store: the order is of what each is made with.
    const inner = addComposite('z-dentro', yogurt);
    const outer = addComposite('a-fora', inner);
    add(FAMILY, 'r1', outer);
    const before = recipe('r1').data.perServing.proteinG;
    expect(await run(new Set([yogurt.foodId]), meta)).toBe(3);
    for (const id of ['z-dentro', 'a-fora']) expect(composite(id)).toMatchObject({ version: 2, data: { per100: { proteinG: yogurt.per100.proteinG + 2 } } });
    expect(recipe('r1').data.perServing.proteinG).toBeGreaterThan(before);
    expect(store.outbox.map(({ type }) => type.split('.')[2])).toEqual(['FoodUpdated', 'FoodUpdated', 'RecipeUpdated']);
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

  it('[RF-ALI-ALIMENTO-020] recalcula a receita que junta o item corrigido e um produto de marca', async () => {
    const product: BaseFood = { ...other, foodId: 'off-00078000000016', name: 'Honey oat granola bar' };
    const read: string[] = [];
    const brandedTable = { send: async ({ input }: { input: { TableName: string } }) => { read.push(input.TableName); return { Item: { data: product } }; } };
    const { run, store, recipe } = setUp({ per100: { ...yogurt.per100, proteinG: yogurt.per100.proteinG + 2 } }, (base) => new CatalogWithBrands(base, brandedTable as never, 'branded'));
    const data = newRecipe({
      recipeId: 'r1', familyId: FAMILY, createdBy: 'M', now: NOW, foods: new Map([yogurt, product].map((food) => [food.foodId, food])),
      fields: { name: 'r1', servings: 1, meals: ['breakfast'], ingredients: [yogurt, product].map(({ foodId, state }) => ({ foodId, measureId: state === 'liquid' ? 'milliliter' : 'gram', quantity: 100 })) },
    });
    store.records.set(`${FAMILY}#recipe#r1`, { familyId: FAMILY, kind: 'recipe', id: 'r1', version: 1, data });
    expect(await run(new Set([yogurt.foodId]), meta)).toBe(1);
    expect(recipe('r1').data.perServing.proteinG).toBeCloseTo(data.perServing.proteinG + 2);
    expect(recipe('r1').data.ingredients[1]).toEqual(data.ingredients[1]);
    expect(read).toEqual(['branded']);
  });

  it('uma receita com um ingrediente que não existe mais não impede as outras, e a falha aparece no fim', async () => {
    const { add, run, store, recipe } = setUp({ per100: { ...yogurt.per100, proteinG: yogurt.per100.proteinG + 2 } });
    add(FAMILY, 'r1', yogurt);
    add(OTHER_FAMILY, 'r2', yogurt);
    const { data } = recipe('r1');
    store.records.set(`${FAMILY}#recipe#r1`, { familyId: FAMILY, kind: 'recipe', id: 'r1', version: 1, data: { ...data, ingredients: [...data.ingredients, { ...data.ingredients[0]!, foodId: 'gone' }] } });
    await expect(run(new Set([yogurt.foodId]), meta)).rejects.toMatchObject({ code: 'food-not-found' });
    expect(recipe('r1').version).toBe(1);
    expect(recipe('r2').version).toBe(2);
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

  it('acha as famílias em todas as páginas da tabela, pela receita ou pelo alimento composto', async () => {
    const made = [{ foodId: 'a' }];
    const pages = [
      { Items: [{ familyId: 'f1', data: { ingredients: made } }, { familyId: 'f2', data: { ingredients: [{ foodId: 'b' }] } }], LastEvaluatedKey: { PK: 'x' } },
      { Items: [{ familyId: 'f3', data: { composition: { ingredients: made } } }, { familyId: 'f1', data: { ingredients: made } }] },
    ];
    expect([...(await new DynamoBaseFoodUsage({ send: async () => pages.shift() }, 't').familiesUsing(new Set(['a'])))]).toEqual(['f1', 'f3']);
  });
});
