import { describe, expect, it } from 'vitest';
import { streamErrors } from '../contract.ts';
import { cardOf } from '../chat.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;

type World = Awaited<ReturnType<typeof makeWorld>>;
interface Food {
  readonly foodId: string;
  readonly name: string;
  readonly brand: string | null;
  readonly fromBaseFoodId: string | null;
  readonly nutrientsPer100: Readonly<Record<string, number>>;
  readonly measures: ReadonlyArray<{ readonly measureId: string; readonly name?: string; readonly baseAmount: number }>;
  readonly allergens: readonly string[];
  readonly notForDiets: readonly string[];
}
interface Recipe {
  readonly servings: number;
  readonly ingredients: ReadonlyArray<{ readonly foodId: string; readonly quantity: number }>;
}

const BREAD = { name: 'Pão da casa', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 250, proteinG: 8.5, carbsG: 48, fatG: 3 } };

const stored = async <T>({ nutritionCommands, family }: World, kind: 'food' | 'recipe') => (await nutritionCommands.store.list<T>(family.familyId, kind)).map(({ data }) => data);
const foodOf = async (world: World, name: string) => (await stored<Food>(world, 'food')).find((food) => food.name === name);
const setup = async (food: object = {}) => {
  const world = await makeWorld(new ScriptedModel());
  const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { ...BREAD, ...food });
  return { world, foodId };
};

const ask = async (world: World, tool: string, args: object) => {
  world.wait(1000);
  world.model.add(call(tool, args), say('Pronto.'));
  const { events } = await world.send('pedido', guilherme);
  expect(events.flatMap(streamErrors)).toEqual([]);
  const card = cardOf(events);
  expect(card.type).toBe('result_card');
  return card;
};
const refused = async (world: World, tool: string, args: object) => {
  world.model.add(call(tool, args), say('Não deu.'));
  await world.send('pedido', guilherme);
  return world.lastAnswers()[0]?.content;
};

describe('foods of the family, with the real services', () => {
  it('one of a label is created with its values, in the serving that was read, and what it contains', async () => {
    const world = await makeWorld(new ScriptedModel());
    const label = { name: 'Iogurte', brand: 'Da serra', state: 'solid', category: 'dairy', basis: { kind: 'perServing', servingAmount: 170 }, values: { kcal: 110, proteinG: 6.5, carbsG: 14, fatG: 3 }, nutrients: { fiber: 1.2 }, allergens: ['milk'] };
    const card = await ask(world, 'create_food', label);
    expect(card).toMatchObject({
      domain: 'nutrition',
      title: 'Iogurte',
      meta: 'Da serra · Valores por 170 g: 110 kcal · P 6,5 g · C 14 g · G 3 g · Contém Leite · Fibras 1,2 g',
      link: { destination: 'nutrition.food', entityId: (await foodOf(world, 'Iogurte'))?.foodId },
    });
    expect((await ask(world, 'create_food', BREAD)).meta).toContain('Alérgenos não informados');
    expect((await ask(world, 'create_food', { ...BREAD, notForDiets: ['vegan'] })).meta).toContain('Serve para as dietas: Vegetariana, Pescetariana');
    expect(await refused(world, 'create_food', { ...label, basis: { kind: 'perServing' } })).toContain('serving of the label');
    expect(await refused(world, 'create_food', { ...label, allergens: ['leite'] })).toContain('allowed values');
  });

  it('[RF-ALI-ALIMENTO-018] one made of other foods has its serving and its ingredients on the card, and then what changes in it', async () => {
    const { world, foodId: bread } = await setup();
    const cheese = (await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { ...BREAD, name: 'Queijo', values: { kcal: 300, proteinG: 20, carbsG: 0, fatG: 25 } })).foodId;
    const line = (foodId: string, quantity: number) => ({ foodId, measureId: 'gram', quantity });
    const card = await ask(world, 'create_composite_food', { name: 'Misto', category: 'snacks', servingName: '1 sanduíche', servings: 2, ingredients: [line(bread, 100), line(cheese, 60)], menuMeals: ['breakfast'] });
    const { foodId } = (await foodOf(world, 'Misto')) ?? {};
    expect(card).toMatchObject({
      domain: 'nutrition',
      title: 'Misto',
      meta: '1 sanduíche (80 g): 215 kcal · P 10 g · C 24 g · G 9 g · 2 porções · Pão da casa 100 g · Queijo 60 g · Petiscos · Café da manhã',
      link: { destination: 'nutrition.food', entityId: foodId },
    });
    expect(await ask(world, 'update_composite_food', { foodId, name: 'Misto quente', category: 'prepared-meals', ingredients: [line(bread, 100), line(cheese, 80)] })).toMatchObject({ title: 'Misto quente', meta: expect.stringMatching(/^Misto → Misto quente · .+ → .+ · Queijo 60 g → 80 g$/) });
    expect(await refused(world, 'update_composite_food', { foodId: bread, name: 'Outro' })).toContain('update_food');
  });

  it('one is changed right away: only what changes is on the card, and the other nutrients stay', async () => {
    const { world, foodId } = await setup({ nutrients: { fiber: 2, sodium: 400 } });
    expect(await ask(world, 'update_food', { foodId, name: 'Pão integral', brand: 'Da vila' })).toMatchObject({ title: 'Pão integral', meta: 'Pão da casa → Pão integral · Da vila' });
    expect((await ask(world, 'update_food', { foodId, category: 'bread-and-bakery', nutrients: { fiber: 6 } })).meta).toBe('Pães e panificados · Fibras 6 g');
    expect((await foodOf(world, 'Pão integral'))?.nutrientsPer100).toEqual({ fiber: 6, sodium: 400 });
    expect((await ask(world, 'update_food', { foodId, values: { ...BREAD.values, kcal: 240 } })).meta).toBe('Valores por 100 g: 240 kcal · P 8,5 g · C 48 g · G 3 g');
    expect(await refused(world, 'update_food', { foodId, brand: 'Da vila' })).toContain('Nothing changes');
  });

  it('gets a measure of its own', async () => {
    const { world, foodId } = await setup();
    expect(await ask(world, 'add_food_measure', { foodId, measure: { kind: 'slice', baseAmount: 50 } })).toMatchObject({ title: 'Pão da casa', meta: 'Fatia = 50 g' });
    // The measure without a name is "Porção", as in the apps (DEC-2222).
    expect(await ask(world, 'add_food_measure', { foodId, measure: { kind: 'serving', baseAmount: 40 } })).toMatchObject({ meta: 'Porção = 40 g' });
    expect((await foodOf(world, 'Pão da casa'))?.measures).toMatchObject([{ baseAmount: 50 }, { baseAmount: 40 }]);
    expect(await refused(world, 'add_food_measure', { foodId, measure: { kind: 'custom', baseAmount: 50 } })).toContain('needs a name');
  });

  it('the allergens and the diets of one are changed, saying each one that comes in or goes out', async () => {
    const { world, foodId } = await setup({ allergens: ['egg'] });
    expect((await ask(world, 'set_food_allergens', { foodId, allergens: ['wheat'], notForDiets: ['vegan'] })).meta).toBe('+ Trigo · − Ovo · Serve para as dietas: Vegetariana, Pescetariana');
    expect(await foodOf(world, 'Pão da casa')).toMatchObject({ allergens: ['wheat'], notForDiets: ['vegan'] });
    expect(await refused(world, 'set_food_allergens', { foodId, allergens: ['wheat'] })).toContain('Nothing changes');
  });
});

describe('changes of a recipe, with the real services', () => {
  it('says what comes in, what goes out and what has another amount', async () => {
    const { world, foodId } = await setup();
    const create = (name: string) => world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { ...BREAD, name });
    const [cheese, ham] = [(await create('Queijo')).foodId, (await create('Presunto')).foodId];
    const line = (id: string, quantity: number) => ({ foodId: id, measureId: 'gram', quantity });
    const { recipeId } = await world.onScreen<{ recipeId: string }>(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name: 'Sanduíche', servings: 1, meals: ['breakfast'], ingredients: [line(foodId, 100), line(ham, 40)] });
    const card = await ask(world, 'update_recipe', { recipeId, servings: 2, prepMinutes: 10, meals: ['breakfast', 'late_snack'], ingredients: [line(foodId, 200), line(cheese, 60)] });
    expect(card).toMatchObject({ title: 'Sanduíche', meta: '1 → 2 porções · 10 min · Café da manhã, Lanche da noite · Pão da casa 100 g → 200 g · + Queijo 60 g · − Presunto', link: { destination: 'nutrition.recipe', entityId: recipeId } });
    expect((await stored<Recipe>(world, 'recipe'))[0]).toMatchObject({ servings: 2, ingredients: [{ quantity: 200 }, { foodId: cheese }] });
    expect((await ask(world, 'update_recipe', { recipeId, name: 'Misto', instructions: 'Monte e aqueça.' })).meta).toBe('Sanduíche → Misto · Modo de preparo');
    expect(await refused(world, 'update_recipe', { recipeId, name: 'Misto' })).toContain('Nothing changes');
  });

  it('[RN-ALI-RECEITA-014] an ingredient turns flexible or fixed, and the card says it; not said, it stays as it was', async () => {
    const { world, foodId } = await setup();
    const line = (quantity: number) => ({ foodId, measureId: 'gram', quantity });
    const { recipeId } = await world.onScreen<{ recipeId: string }>(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name: 'Torrada', servings: 1, meals: ['breakfast'], ingredients: [{ ...line(100), flexible: true }] });
    await ask(world, 'update_recipe', { recipeId, ingredients: [line(200)] });
    expect((await stored<Recipe>(world, 'recipe'))[0]).toMatchObject({ ingredients: [{ quantity: 200, flexible: true }] });
    expect((await ask(world, 'update_recipe', { recipeId, ingredients: [{ ...line(200), flexible: false }] })).meta).toBe('Pão da casa: − Flexível');
    expect((await stored<Recipe>(world, 'recipe'))[0]).not.toMatchObject({ ingredients: [{ flexible: true }] });
    expect((await ask(world, 'update_recipe', { recipeId, ingredients: [{ ...line(150), flexible: true }] })).meta).toBe('Pão da casa: + Flexível · Pão da casa 200 g → 150 g');
    expect(await refused(world, 'update_recipe', { recipeId, ingredients: [{ ...line(150), flexible: true }] })).toContain('Nothing changes');
  });

  it('[RN-ALI-RECEITA-014] a new ingredient comes in flexible only when it has calories, as the service keeps it', async () => {
    const { world, foodId } = await setup();
    const create = (name: string, values: object) => world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { ...BREAD, name, values });
    const [cheese, salt] = [(await create('Queijo', BREAD.values)).foodId, (await create('Sal', { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 })).foodId];
    const line = (id: string, extra: object = {}) => ({ foodId: id, measureId: 'gram', quantity: 10, ...extra });
    const { recipeId } = await world.onScreen<{ recipeId: string }>(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name: 'Torrada', servings: 1, meals: ['breakfast'], ingredients: [line(foodId)] });
    const card = await ask(world, 'update_recipe', { recipeId, ingredients: [line(foodId), line(cheese, { flexible: true }), line(salt, { flexible: true })] });
    expect(card.meta).toBe('+ Queijo 10 g (Flexível) · + Sal 10 g');
  });
});
