import { describe, expect, it } from 'vitest';
import { cardOf } from '../chat.ts';
import { streamErrors } from '../contract.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const TODAY = '2026-12-08';
const values = { kcal: 100, proteinG: 5, carbsG: 10, fatG: 2 };
const BREAD = { name: 'Pão', state: 'solid', basis: { kind: 'per100' }, values, measures: [{ kind: 'slice', baseAmount: 50 }] };
const MILK = { name: 'Leite', state: 'liquid', basis: { kind: 'per100' }, values };

/** Guilherme reads foods in oz and fl oz; the services keep g and mL. */
const setup = async () => {
  const world = await makeWorld(new ScriptedModel());
  await world.onScreen(PEOPLE.guilherme, 'family', 'UpdateMyPreferences', { familyId: undefined, units: { value: { bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'kg', food: 'us' }, updatedAt: '2026-12-08T12:00:00.000Z' } });
  const create = async (food: object) => (await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', food)).foodId;
  const [bread, milk] = [await create(BREAD), await create(MILK)];
  const ask = async (tool: string, args: object, user: string = guilherme) => {
    world.wait(1000);
    // The turn ends with a proposal: nothing else is asked from the model.
    world.model.add(call(tool, args), ...(tool.startsWith('propose_') ? [] : [say('Pronto.')]));
    const { events } = await world.send('pedido', user);
    expect(events.flatMap(streamErrors)).toEqual([]);
    return cardOf(events);
  };
  const stored = async <T>(kind: 'entry' | 'recipe') => (await world.nutritionCommands.store.list<T>(world.family.familyId, kind)).map(({ data }) => data);
  return { world, bread, milk, ask, stored };
};

describe('amounts of food for who reads them in ounces, with the real services', () => {
  it('a food says its amounts in oz or fl oz, and its nutrients in g', async () => {
    const { bread, milk, ask } = await setup();
    expect((await ask('create_food', { ...BREAD, name: 'Bolo', nutrients: { fiber: 2 } })).meta).toBe('Valores por 3,5 oz: 100 kcal · P 5 g · C 10 g · G 2 g · Alérgenos não informados · Fibras 2 g · Fatia = 1,8 oz');
    expect((await ask('update_food', { foodId: milk, values: { ...values, kcal: 60 } })).meta).toBe('Valores por 3,4 fl oz: 60 kcal · P 5 g · C 10 g · G 2 g');
    expect((await ask('add_food_measure', { foodId: bread, measure: { kind: 'unit', baseAmount: 28.35 } })).meta).toMatch(/ = 1 oz$/);
  });

  it('a proposed meal shows them converted and saves what the service keeps', async () => {
    const { world, bread, milk, ask, stored } = await setup();
    const items = [{ kind: 'food', foodId: bread, name: BREAD.name, measureId: 'gram', quantity: 141.75 }, { kind: 'food', foodId: milk, name: 'Leite', measureId: 'cup', quantity: 1 }];
    const card = await ask('propose_meal_log', { meal: 'lunch', items });
    expect(card.items).toMatchObject([{ detail: '5 oz · 142 kcal' }, { detail: '1 xícara (8,1 fl oz) · 240 kcal' }]);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(await stored('entry')).toMatchObject([{ measureId: 'gram', quantity: 141.75 }, { measureId: 'cup', quantity: 1 }]);
  });

  it('a recipe and an entry of the diary too, each one in the unit of who reads', async () => {
    const { world, bread, ask, stored } = await setup();
    const line = (quantity: number) => ({ foodId: bread, measureId: 'gram', quantity });
    const recipe = { name: 'Torrada', servings: 1, meals: ['breakfast'], ingredients: [line(100)] };
    expect((await ask('propose_recipe', { ...recipe, ingredients: [{ ...line(100), name: 'pão' }] })).items).toMatchObject([{ detail: '3,5 oz' }]);
    const { recipeId } = await world.onScreen<{ recipeId: string }>(PEOPLE.marina, 'nutrition', 'CreateRecipe', recipe);
    expect((await ask('update_recipe', { recipeId, ingredients: [line(200)] })).meta).toBe('Pão 3,5 oz → 7,1 oz');
    expect((await ask('update_recipe', { recipeId, ingredients: [line(300)] }, PEOPLE.marina.userId)).meta).toBe('Pão 200 g → 300 g');
    const { guilhermeId: memberId } = world.family;
    const { entryIds } = await world.onScreen<{ entryIds: string[] }>(PEOPLE.guilherme, 'nutrition', 'LogFood', { memberId, date: TODAY, meal: 'lunch', items: [{ kind: 'food', ...line(100) }] });
    expect((await ask('update_diary_entry', { memberId, entryId: entryIds[0], entryDate: TODAY, quantity: 85.05 })).meta).toMatch(/^3 oz · Almoço/);
  });
});
