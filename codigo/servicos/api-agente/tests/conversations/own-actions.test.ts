import { describe, expect, it } from 'vitest';
import { cardOf } from '../chat.ts';
import { streamErrors } from '../contract.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const marina = PEOPLE.marina.userId;
const lia = PEOPLE.lia.userId;
const DAY_MS = 24 * 60 * 60_000;
const SEE_ALL = { type: 'device_action', action: 'open_screen', labelKey: 'assistant.card.viewAllActions', link: { destination: 'assistant.actions' } };

type World = Awaited<ReturnType<typeof makeWorld>>;

/** What the model is told about what was done. */
const askedBy = async (world: World, user: string, args: object = {}) => {
  world.model.add(call('list_my_assistant_actions', args), say('Foi isto.'));
  const { events } = await world.send('o que você fez por mim?', user);
  expect(events.flatMap(streamErrors)).toEqual([]);
  const { data } = JSON.parse(world.lastAnswers()[0]?.content ?? '{}') as { data: { actions: Array<Record<string, unknown>>; more?: boolean } };
  return { events, told: data };
};

const rename = async (world: World, displayName: string, user: string = guilherme) => {
  world.model.add(call('update_member_name', { memberId: world.family.liaId, displayName }), say('Pronto.'));
  await world.send('muda o nome da lia', user);
};

describe('"O que você fez por mim hoje?", with the real services', () => {
  it('tells what was done since the day, with the button of the whole list', async () => {
    const world = await makeWorld(new ScriptedModel());
    await rename(world, 'Lia Maria');
    world.wait(DAY_MS);
    await rename(world, 'Lia');

    const all = await askedBy(world, guilherme);
    expect(all.told.actions).toMatchObject([
      { at: expect.stringMatching(/^2026-12-09 \d\d:\d\d$/), outcome: 'done' },
      { at: expect.stringMatching(/^2026-12-08 \d\d:\d\d$/), outcome: 'done' },
    ]);
    expect(all.events.flatMap((event) => (event.type === 'part.added' ? [event.part] : []))).toMatchObject([SEE_ALL]);

    const today = await askedBy(world, guilherme, { since: '2026-12-09' });
    expect(today.told.actions).toHaveLength(1);
    // Looking them up is not an action.
    expect(world.actions.all).toHaveLength(2);
  });

  it('is of the person of the chat, and of the dependents they are responsible for', async () => {
    const world = await makeWorld(new ScriptedModel());
    await rename(world, 'Lia Maria', marina);
    world.model.add(call('update_member_name', { memberId: world.family.marinaId, displayName: 'Mari' }), say('Pronto.'));
    await world.send('meu nome é mari', marina);

    expect((await askedBy(world, guilherme)).told.actions).toMatchObject([{ about: 'Lia Maria', requestedBy: expect.stringContaining('Marina') }]);
    expect((await askedBy(world, marina)).told.actions).toHaveLength(2);
    // A dependent sees only what they asked for.
    expect((await askedBy(world, lia)).told.actions).toEqual([]);
  });

  it('gives neither ids nor values of health to the model', async () => {
    const world = await makeWorld(new ScriptedModel(call('record_progress', { measureId: 'weight', value: 81.4 }), say('Anotado.')));
    await world.send('peso 81,4', guilherme);
    const { told } = await askedBy(world, guilherme);
    expect(told.actions).toHaveLength(1);
    expect(Object.keys(told.actions[0] ?? {}).toSorted()).toEqual(['at', 'outcome', 'what']);
    expect(JSON.stringify(told)).not.toContain('81');
  });
});

describe('training defaults, with the real services', () => {
  const DEFAULTS = { sets: 4, reps: 10, durationSeconds: 45, restSeconds: 75 };
  const change = async (world: World, user: string, args: object = {}) => {
    world.model.add(call('set_training_defaults', { ...DEFAULTS, ...args }), say('Pronto.'));
    const { events } = await world.send('exercício novo com 4 séries de 10', user);
    expect(events.flatMap(streamErrors)).toEqual([]);
    return events;
  };
  const defaultsOf = (world: World, memberId: string) => world.onScreenQuery('health', 'GetTrainingDefaults', { memberId });

  it('are changed right away, for the person and for the dependent they are responsible for', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId, liaId } = world.family;
    expect(cardOf(await change(world, guilherme))).toMatchObject({ type: 'result_card', title: 'Padrões de treino', meta: '4 × 10 · 4 × 45 s por tempo · descanso 1:15', link: { destination: 'family.preferences' } });
    expect(await defaultsOf(world, guilhermeId)).toMatchObject(DEFAULTS);
    // The card does not say it: the model does.
    expect(world.lastAnswers()[0]?.content).toContain('the workouts they already have do not change');

    expect(cardOf(await change(world, guilherme, { memberId: liaId, sets: 2 }))).toMatchObject({ target: { memberId: liaId }, link: { entityId: liaId } });
    expect(await defaultsOf(world, liaId)).toMatchObject({ ...DEFAULTS, sets: 2 });
    expect(world.actions.all).toMatchObject([
      { tool: 'set_training_defaults', summary: 'Padrões de treino', outcome: 'done' },
      { targetMemberId: liaId, outcome: 'done' },
    ]);
  });

  it('of another adult are refused by the service, and nothing changes', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { marinaId } = world.family;
    const before = await defaultsOf(world, marinaId);
    const events = await change(world, guilherme, { memberId: marinaId });
    expect(events.filter(({ type }) => type === 'part.added')).toEqual([]);
    expect(world.lastAnswers()[0]).toMatchObject({ failed: true });
    expect(await defaultsOf(world, marinaId)).toEqual(before);
    expect(world.actions.all).toMatchObject([{ tool: 'set_training_defaults', outcome: 'declined' }]);
  });
});
