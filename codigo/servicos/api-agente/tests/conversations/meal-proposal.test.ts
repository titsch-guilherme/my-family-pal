import { describe, expect, it } from 'vitest';
import { mealAt } from '../../src/adapters/outbound/tools/meal-proposal.ts';
import { cardOf, conversationOf } from '../chat.ts';
import { streamErrors } from '../contract.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;

type World = Awaited<ReturnType<typeof makeWorld>>;
interface Entry {
  readonly memberId: string;
  readonly date: string;
  readonly meal: string;
  readonly name: string;
  readonly quantity: number | null;
  readonly values: { readonly kcal: number };
}

const RICE = { name: 'Arroz', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 130, proteinG: 2.5, carbsG: 28, fatG: 0.2 } };
const BREAD = { name: 'Pão da casa', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 250, proteinG: 8, carbsG: 48, fatG: 3 }, allergens: ['wheat'], measures: [{ kind: 'slice', baseAmount: 50 }] };

const setup = async () => {
  const world = await makeWorld(new ScriptedModel());
  const create = async (food: object) => (await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', food)).foodId;
  const [rice, bread] = [await create(RICE), await create(BREAD)];
  const diary = async () => (await world.nutritionCommands.store.list<Entry>(world.family.familyId, 'entry')).map(({ data }) => data);
  return { world, rice, bread, diary, lunch: { meal: 'lunch', items: [{ kind: 'food', foodId: rice, name: 'Arroz', measureId: 'gram', quantity: 150 }, { kind: 'food', foodId: bread, name: 'Pão da casa' }] } };
};

const propose = async (world: World, args: object, input: string | object = 'almocei', user: string = guilherme) => {
  world.model.add(call('propose_meal_log', args));
  const { events } = await world.send(input, user);
  expect(events.flatMap(streamErrors)).toEqual([]);
  return { card: cardOf(events), conversationId: conversationOf(events) };
};
const refused = async (world: World, args: object, user: string = guilherme) => {
  world.model.add(call('propose_meal_log', args), say('Não deu.'));
  await world.send('pedido', user);
  return world.lastAnswers()[0]?.content;
};
const answerIn = async (world: World, conversationId: string) => (await world.read(conversationId, guilherme)).messages.at(-1);

describe('a meal told in free words, with the real services', () => {
  it('[RF-IA-REGISTRO-001] C02 Nada registrado sem o toque', async () => {
    const { world, lunch, diary } = await setup();
    const { card } = await propose(world, lunch);
    expect(card).toMatchObject({
      type: 'proposal',
      kind: 'meal_log',
      title: 'Almoço',
      state: 'pending',
      saveEnabled: true,
      items: [
        { title: 'Arroz', detail: '150 g · 195 kcal' },
        { title: 'Pão da casa', detail: '1 fatia (50 g) · 125 kcal', flag: 'default_measure' },
      ],
      total: '320 kcal · P 8 g · C 66 g · G 2 g',
    });
    expect(card.subtitle).toMatch(/^Hoje, \d+ de \w+$/);
    expect(card).not.toHaveProperty('noticeKey');
    expect(await diary()).toEqual([]);
    expect(await world.touch(card.pendingActionId, 'reject', guilherme)).toBe('discarded');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('discarded');
    expect(await diary()).toEqual([]);
    expect((await world.actionsOf(guilherme)).items).toMatchObject([{ tool: 'propose_meal_log', outcome: 'cancelled', confirmation: 'proposal' }]);
  });

  it('[RF-IA-REGISTRO-001] C03 Registrar', async () => {
    const { world, lunch, diary } = await setup();
    const { card, conversationId } = await propose(world, lunch);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(await diary()).toMatchObject([
      { memberId: world.family.guilhermeId, meal: 'lunch', name: 'Arroz', quantity: 150, values: { kcal: 195 } },
      { memberId: world.family.guilhermeId, meal: 'lunch', name: 'Pão da casa', quantity: 1, values: { kcal: 125 } },
    ]);
    expect((await answerIn(world, conversationId)).parts).toMatchObject([{ type: 'proposal', state: 'saved', link: { destination: 'nutrition.diary', entityId: world.family.guilhermeId } }]);
    const [record] = (await world.actionsOf(guilherme)).items;
    expect(record).toMatchObject({ outcome: 'done', confirmation: 'proposal' });
    expect(record?.summary).toMatch(/^Registrar no diário: Almoço · \d+ de \w+$/);
  });

  it('[RF-IA-REGISTRO-001] C13 Tudo ou nada', async () => {
    const { world, rice, lunch, diary } = await setup();
    const { card, conversationId } = await propose(world, lunch);
    const deleted = world.nutritionCommands.store.records;
    const [key, record] = [...deleted].find(([, { id }]) => id === rice) ?? [];
    if (!key || !record) throw new Error('No food.');
    deleted.delete(key);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('failed');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('failed');
    expect(await diary()).toEqual([]);
    // Said once, and the card is there for another touch.
    expect((await answerIn(world, conversationId)).parts).toMatchObject([{ type: 'proposal', state: 'pending' }, { type: 'notice', messageKey: 'assistant.proposal.logFailed' }]);
  });

  it('that failed for a moment is logged by another touch, once', async () => {
    const { world, lunch, diary } = await setup();
    const { card, conversationId } = await propose(world, lunch);
    world.down.add('LogFood');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('failed');
    world.down.clear();
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(await diary()).toHaveLength(2);
    expect((await answerIn(world, conversationId)).parts[0]).toMatchObject({ type: 'proposal', state: 'saved' });
    expect((await world.actionsOf(guilherme)).items).toMatchObject([{ outcome: 'done' }]);
  });

  it('is replaced by the adjusted one, which the model makes from the card, and waits 30 minutes', async () => {
    const { world, rice, lunch, diary } = await setup();
    const first = await propose(world, lunch);
    const second = await propose(world, { meal: 'lunch', items: [{ kind: 'food', foodId: rice, name: 'Arroz', measureId: 'gram', quantity: 200 }] }, { text: 'só o arroz, 200 g', conversationId: first.conversationId });
    expect(JSON.stringify(world.model.requests.at(-1)?.messages)).toContain('150 g · 195 kcal');
    expect(await world.touch(first.card.pendingActionId, 'confirm', guilherme)).toBe('discarded');
    expect((await world.read(first.conversationId, guilherme)).messages[1].parts[0]).toMatchObject({ state: 'superseded' });
    world.wait(29 * 60_000);
    expect((await answerIn(world, first.conversationId)).parts[0]).toMatchObject({ state: 'pending' });
    world.wait(60_000);
    expect((await answerIn(world, first.conversationId)).parts[0]).toMatchObject({ state: 'expired' });
    expect(await world.touch(second.card.pendingActionId, 'confirm', guilherme)).toBe('expired');
    expect(await diary()).toEqual([]);
  });

  it('with an item that was not found cannot be logged; with the calories the person says, it can', async () => {
    const { world, rice, diary } = await setup();
    const found = { kind: 'food', foodId: rice, name: 'Arroz', measureId: 'gram', quantity: 100 };
    const { card } = await propose(world, { meal: 'lunch', items: [found, { kind: 'not_found', name: 'Pastel da feira' }] });
    expect(card).toMatchObject({ saveEnabled: false, items: [{}, { title: 'Pastel da feira', flag: 'not_found' }] });
    expect(card.total).toContain('130 kcal');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('proposal-incomplete');
    const adjusted = await propose(world, { meal: 'lunch', items: [found, { kind: 'quick', name: 'Pastel da feira', quick: { kcal: 300 } }] });
    expect(adjusted.card).toMatchObject({ saveEnabled: true, items: [{}, { title: 'Pastel da feira', detail: '300 kcal' }] });
    expect(await world.touch(adjusted.card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(await diary()).toMatchObject([{ name: 'Arroz' }, { name: 'Pastel da feira', values: { kcal: 300 } }]);
  });

  it('of a dependent says whose it is, and warns about what they cannot eat', async () => {
    const { world, bread, diary } = await setup();
    const { liaId } = world.family;
    await world.onScreen(PEOPLE.marina, 'nutrition', 'SetDietaryRestrictions', { memberId: liaId, diet: null, restrictions: ['gluten-intolerance'] });
    const { card } = await propose(world, { memberId: liaId, meal: 'afternoon_snack', items: [{ kind: 'food', foodId: bread, name: 'Pão da casa', quantity: 0.5 }] });
    expect(card).toMatchObject({ title: 'Lanche da tarde', target: { memberId: liaId, displayName: 'Lia' }, noticeKey: 'assistant.proposal.restrictionNotice', noticeEmphasis: true, items: [{ flag: 'restriction' }] });
    // It informs, and never blocks.
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(await diary()).toMatchObject([{ memberId: liaId }]);
  });

  it('is refused for a day to come, for a day without its meal, and for someone the person cannot log for', async () => {
    const { world, lunch } = await setup();
    expect(await refused(world, { ...lunch, date: '2099-01-01' })).toContain('today and past days');
    expect(await refused(world, { items: lunch.items, date: '2026-01-01' })).toContain('Which meal');
    expect(await refused(world, { ...lunch, memberId: world.family.guilhermeId }, PEOPLE.lia.userId)).toContain('"denied"');
    const own = await propose(world, lunch, 'almocei', PEOPLE.lia.userId);
    expect(own.card).not.toHaveProperty('target');
  });

  it('that does not pass goes back to the model twice, with what is wrong', async () => {
    const { world, rice, lunch } = await setup();
    const wrong = (measureId: string) => call('propose_meal_log', { meal: 'lunch', items: [{ kind: 'food', foodId: rice, name: 'Arroz', measureId, quantity: 1 }] });
    world.model.add(wrong('cup'), wrong('slice'), call('propose_meal_log', lunch));
    expect(cardOf((await world.send('almocei', guilherme)).events).type).toBe('proposal');
    expect(JSON.stringify(world.model.requests.at(-1)?.messages)).toContain('does not have this measure. The ones it has: gram.');
    world.model.add(wrong('cup'), wrong('slice'), call('propose_meal_log', {}));
    expect((await world.send('almocei', guilherme)).events.at(-1)).toMatchObject({ type: 'message.failed', notice: { kind: 'attempts', messageKey: 'assistant.attempts.proposal' } });
  });

  it('says every wrong item at once: an id of another food, one made up, and one without its name', async () => {
    const { world, rice, bread } = await setup();
    const items = [{ kind: 'food', foodId: bread, name: 'Feijão carioca' }, { kind: 'food', foodId: 'invented', name: 'Ovo' }, { kind: 'recipe', recipeId: 'made-up' }, { kind: 'food', foodId: rice }, { kind: 'food', foodId: rice, name: 'arroz' }];
    const answer = await refused(world, { meal: 'lunch', items });
    expect(answer).toContain('is of \\"Pão da casa\\", not of \\"Feijão carioca\\"');
    expect(answer).toContain('No food has the id \\"invented\\"');
    expect(answer).toContain('No recipe has the id \\"made-up\\"');
    expect(answer).toContain('needs its name');
  });

  it('takes a measure without a name by its kind, as the search says it', async () => {
    const { world, bread, diary } = await setup();
    const two = { kind: 'food', foodId: bread, name: 'Pão da casa', quantity: 2 };
    world.model.add(call('search_foods', { text: 'pão da casa' }), call('propose_meal_log', { meal: 'lunch', items: [{ ...two, measureId: 'slice' }] }));
    const card = cardOf((await world.send('comi 2 fatias de pão', guilherme)).events);
    expect(world.lastAnswers()[0]?.content).toContain('"defaultMeasure":"slice"');
    expect(card.items).toMatchObject([{ detail: expect.stringMatching(/^2 fatia.* \(100 g\) · 250 kcal$/) }]);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(await diary()).toMatchObject([{ quantity: 2, values: { kcal: 250 } }]);
    expect(await refused(world, { meal: 'lunch', items: [{ ...two, measureId: 'cup' }] })).toContain('(slice), gram');
  });

  it('takes the measure by the name that the search says', async () => {
    const { world, rice, diary } = await setup();
    const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { ...BREAD, name: 'Feijão', measures: [{ kind: 'custom', name: 'concha', baseAmount: 140 }] });
    const { card } = await propose(world, { meal: 'lunch', items: [{ kind: 'food', foodId, name: 'Feijão', measureId: 'concha', quantity: 2 }] });
    expect(card.items).toMatchObject([{ detail: '2 concha (280 g) · 700 kcal' }]);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(await diary()).toMatchObject([{ quantity: 2, values: { kcal: 700 } }]);
    expect(await refused(world, { meal: 'lunch', items: [{ kind: 'food', foodId, name: 'Feijão', measureId: 'cup', quantity: 1 }, { kind: 'food', foodId: rice, name: 'Arroz' }] })).toContain('(concha), gram');
  });

  it('goes alone: two in the same step become one, and the model knows it', async () => {
    const { world, lunch } = await setup();
    world.model.add({ calls: [['propose_meal_log', lunch], ['propose_meal_log', { ...lunch, meal: 'dinner' }]] }, call('propose_meal_log', lunch));
    const { events } = await world.send('almocei e jantei', guilherme);
    expect(events.filter(({ type }) => type === 'part.added')).toHaveLength(1);
    expect(world.lastAnswers().map(({ content }) => content).join()).toContain('one at a time');
  });

  it('goes to the meal of the hour when the person does not say which', () => {
    expect(['04:00', '04:01', '11:00', '11:01', '14:01', '17:01', '22:00', '22:01'].map(mealAt)).toEqual(['late_snack', 'breakfast', 'breakfast', 'lunch', 'afternoon_snack', 'dinner', 'dinner', 'late_snack']);
  });
});
