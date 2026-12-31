import { describe, expect, it } from 'vitest';
import { cardOf } from '../chat.ts';
import { streamErrors } from '../contract.ts';
import { ScriptedModel, call } from '../scripted-model.ts';
import { EGG, PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const LANGUAGES = [
  ['pt-BR', EGG.names['pt-BR']],
  ['en-US', EGG.name],
] as const;
const ITEM = { foodId: EGG.foodId, measureId: 'gram', quantity: 100 };

/** What the card names and what was recorded, for one call of the model. */
const outcomeOf = async (locale: string, tool: string, args: object, kind: 'entry' | 'recipe' | 'food') => {
  const world = await makeWorld(new ScriptedModel());
  const list = async () => (await world.nutritionCommands.store.list<{ name: string; ingredients?: ReadonlyArray<{ name: string }> }>(world.family.familyId, kind)).map(({ data }) => data);
  const before = (await list()).length;
  world.model.add(call(tool, args));
  const { events } = await world.send({ text: 'pedido', locale }, guilherme);
  expect(events.flatMap(streamErrors)).toEqual([]);
  const card = cardOf(events);
  if (card?.pendingActionId) await world.touch(card.pendingActionId, 'confirm', guilherme);
  return { card, recorded: (await list()).slice(before) };
};

describe('foods of the base catalog, with the real services: the name in the language of the app', () => {
  it.each(LANGUAGES)('%s: a proposed meal shows it, and the diary keeps it', async (locale, name) => {
    const { card, recorded } = await outcomeOf(locale, 'propose_meal_log', { meal: 'breakfast', items: [{ kind: 'food', name, ...ITEM }] }, 'entry');
    expect(card).toMatchObject({ type: 'proposal', items: [{ title: name }] });
    expect(recorded).toMatchObject([{ name }]);
  });

  it.each(LANGUAGES)('%s: a proposed recipe shows it, and its ingredient keeps it', async (locale, name) => {
    const { card, recorded } = await outcomeOf(locale, 'propose_recipe', { name: 'Omelete', servings: 1, prepMinutes: 10, meals: ['breakfast'], ingredients: [{ name: 'ovo', ...ITEM }], instructions: 'Bata e frite.' }, 'recipe');
    expect(card).toMatchObject({ type: 'proposal', items: [{ title: name }, {}] });
    expect(recorded).toMatchObject([{ ingredients: [{ name }] }]);
  });

  it.each(LANGUAGES)('%s: the card of a food copied to the family says the name it got', async (locale, name) => {
    const { card, recorded } = await outcomeOf(locale, 'add_food_to_family_catalog', { baseFoodId: EGG.foodId }, 'food');
    expect(JSON.stringify(card)).toContain(name);
    expect(recorded).toMatchObject([{ name }]);
  });
});
