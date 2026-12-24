import { describe, expect, it } from 'vitest';
import { cardOf, conversationOf } from '../chat.ts';
import { streamErrors } from '../contract.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;

type World = Awaited<ReturnType<typeof makeWorld>>;
interface Recipe {
  readonly recipeId: string;
  readonly name: string;
  readonly instructions: string | null;
  readonly perServing: { readonly kcal: number };
  readonly ingredients: ReadonlyArray<{ readonly name: string; readonly quantity: number }>;
}

const setup = async () => {
  const world = await makeWorld(new ScriptedModel());
  const create = async (food: object) => (await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { state: 'solid', basis: { kind: 'per100' }, ...food })).foodId;
  const pumpkin = await create({ name: 'Abóbora', values: { kcal: 40, proteinG: 1.5, carbsG: 9, fatG: 0.5 } });
  const onion = await create({ name: 'Cebola', values: { kcal: 40, proteinG: 1, carbsG: 9, fatG: 0 }, measures: [{ kind: 'unit', baseAmount: 110 }] });
  const recipes = async () => (await world.nutritionCommands.store.list<Recipe>(world.family.familyId, 'recipe')).map(({ data }) => data);
  const soup = {
    name: 'Creme de abóbora',
    servings: 4,
    prepMinutes: 40,
    meals: ['lunch', 'dinner'],
    ingredients: [
      { name: 'abóbora cabotiá', foodId: pumpkin, measureId: 'gram', quantity: 600 },
      { name: 'cebola', foodId: onion, quantity: 1 },
    ],
    instructions: 'Cozinhe a abóbora com a cebola.\nBata tudo.',
  };
  const before = (await recipes()).length;
  return { world, soup, pumpkin, created: async () => (await recipes()).slice(before) };
};

const propose = async (world: World, args: object, input: string | object = 'cria essa receita') => {
  world.model.add(call('propose_recipe', args));
  const { events } = await world.send(input, guilherme);
  expect(events.flatMap(streamErrors)).toEqual([]);
  return { card: cardOf(events), conversationId: conversationOf(events) };
};
const refused = async (world: World, args: object, user: string = guilherme) => {
  world.model.add(call('propose_recipe', args), say('Não deu.'));
  await world.send('pedido', user);
  return world.lastAnswers()[0]?.content;
};

describe('a recipe from a text, with the real services', () => {
  it('shows everything that is saved, with the values of the catalog', async () => {
    const { world, soup, created } = await setup();
    const { card, conversationId } = await propose(world, soup);
    expect(card).toMatchObject({
      type: 'proposal',
      kind: 'recipe',
      title: 'Creme de abóbora',
      subtitle: '4 porções · 40 min · Almoço e jantar',
      items: [
        { title: 'Abóbora', detail: '600 g' },
        { title: 'Cebola', detail: '1 unidade (110 g)', flag: 'default_measure' },
        { title: 'Modo de preparo', lines: ['Cozinhe a abóbora com a cebola.', 'Bata tudo.'] },
      ],
      total: '71 kcal por porção · P 3 g · C 16 g · G 1 g',
      saveEnabled: true,
    });
    expect(await created()).toEqual([]);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    const [recipe] = await created();
    expect(recipe).toMatchObject({ name: 'Creme de abóbora', perServing: { kcal: 71 }, ingredients: [{ name: 'Abóbora', quantity: 600 }, { name: 'Cebola', quantity: 1 }] });
    expect(recipe?.instructions).toContain('Bata tudo.');
    expect((await world.read(conversationId, guilherme)).messages.at(-1).parts).toMatchObject([{ state: 'saved', link: { destination: 'nutrition.recipe', entityId: recipe?.recipeId } }]);
    expect((await world.actionsOf(guilherme)).items).toMatchObject([{ summary: 'Nova receita: Creme de abóbora', outcome: 'done', confirmation: 'proposal' }]);
  });

  it('with an ingredient that was not found, or without an amount, waits for it to be solved', async () => {
    const { world, soup, created } = await setup();
    const [pumpkin, onion] = soup.ingredients;
    const { card } = await propose(world, { ...soup, ingredients: [pumpkin, { name: 'cebola', foodId: onion?.foodId }, { name: 'Sal a gosto' }] });
    expect(card).toMatchObject({ saveEnabled: false, total: expect.stringContaining('60 kcal'), items: [{}, { title: 'Cebola', flag: 'no_quantity' }, { title: 'Sal a gosto', flag: 'not_found' }, {}] });
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('proposal-incomplete');
    expect(await created()).toEqual([]);
  });

  it('that failed is there for another touch', async () => {
    const { world, soup, created } = await setup();
    const { card, conversationId } = await propose(world, soup);
    world.down.add('CreateRecipe');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('failed');
    expect((await world.read(conversationId, guilherme)).messages.at(-1).parts).toMatchObject([{ state: 'pending' }, { messageKey: 'assistant.error.failed' }]);
    world.down.clear();
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(await created()).toHaveLength(1);
  });

  it('is only of adults, takes each food once, and has instructions that fit in the card', async () => {
    const { world, soup } = await setup();
    const [pumpkin] = soup.ingredients;
    expect(await refused(world, { ...soup, ingredients: [pumpkin, pumpkin] })).toContain('only once');
    expect(await refused(world, { ...soup, instructions: 'Mexa.\n'.repeat(13) })).toContain('do not fit');
    const long = await propose(world, { ...soup, instructions: 'mexa bem devagar '.repeat(20).trim() });
    expect(JSON.stringify(long.card.items)).toContain('mexa bem devagar mexa');
    world.model.add(call('propose_recipe', soup), say('Só adultos criam receitas.'));
    await world.send('cria essa receita', PEOPLE.lia.userId);
    expect(world.model.requests.at(-1)?.tools.map(({ name }) => name)).not.toContain('propose_recipe');
  });
});
