import { describe, expect, it } from 'vitest';
import type { MessagePart, ViewCard } from '../../src/domain/conversation.ts';
import type { StreamEvent } from '../../src/domain/stream-event.ts';
import { contractErrors, streamErrors } from '../contract.ts';
import { conversationOf } from '../chat.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const lia = PEOPLE.lia.userId;
const TODAY = '2026-12-08'; // a Tuesday

type World = Awaited<ReturnType<typeof makeWorld>>;

const cardsOf = (events: readonly StreamEvent[]): MessagePart[] => events.flatMap((event) => (event.type === 'part.added' ? [event.part] : []));

/** What the person sees after one lookup of the model, checked against the contract as a stream and as history. */
const shown = async (world: World, tool: string, args: object = {}, { user = guilherme, locale = 'pt-BR' }: { user?: string; locale?: string } = {}): Promise<ViewCard | undefined> => {
  world.model.add(call(tool, args), say('Aqui está.'));
  const { events } = await world.send({ text: 'mostra', locale }, user);
  expect(events.at(-1)).toMatchObject({ type: 'message.completed', state: 'complete' });
  for (const event of events) expect(streamErrors(event)).toEqual([]);
  const history = await world.read(conversationOf(events), user);
  expect(contractErrors('GetConversation', history)).toEqual([]);
  const cards = cardsOf(events);
  expect(history.messages.at(-1).parts.slice(1)).toEqual(cards);
  expect(cards.length).toBeLessThan(2);
  return cards[0] as ViewCard | undefined;
};

const eat = ({ onScreen }: World, memberId: string, meal: string, name: string, kcal: number, date = TODAY) =>
  onScreen(PEOPLE.guilherme, 'nutrition', 'LogFood', { memberId, date, meal, items: [{ kind: 'quick', quickName: name, quick: { kcal, proteinG: 20, carbsG: 30, fatG: 10 } }] });

const weigh = ({ onScreen }: World, memberId: string, value: number, date: string) => onScreen(PEOPLE.guilherme, 'health', 'RecordProgress', { memberId, measureId: 'body-weight', value, date });

const workout = async ({ onScreen, healthCommands, family }: World, memberId: string, name: string): Promise<string> => {
  await onScreen(PEOPLE.guilherme, 'health', 'CreateWorkout', {
    memberId,
    name,
    estimatedMinutes: 65,
    exercises: [
      { exerciseId: 'pull-up', sets: [{ reps: 8 }, { reps: 8 }] },
      { exerciseId: 'barbell-bent-over-row', sets: [{ reps: 10, loadKg: 60 }, { reps: 8, loadKg: 80 }] },
      { exerciseId: 'barbell-curl', sets: [{ reps: 12, loadKg: 20 }, { reps: 12, loadKg: 20 }] },
      { exerciseId: 'plank', sets: [{ durationSeconds: 45 }] },
    ],
  });
  const created = (await healthCommands.repo.list(family.familyId, 'WORKOUT', memberId)).find((each) => each.name === name);
  if (!created) throw new Error(`${name} was not created.`);
  return created.id;
};

/** A plan has the seven days. */
const week = (workouts: Readonly<Record<string, string>>) => ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((weekday) => ({ weekday, workoutId: workouts[weekday] ?? null }));

describe('cards of data, with the real services', () => {
  it('shows the day with its goal, its meals and what is not logged yet', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    await world.onScreen(PEOPLE.guilherme, 'nutrition', 'SetMemberMacroTargets', { memberId: guilhermeId, targets: { mode: 'grams', proteinG: 140, carbsG: 230, fatG: 70 } });
    await eat(world, guilhermeId, 'breakfast', 'Pão integral', 420);
    await eat(world, guilhermeId, 'breakfast', 'Ovo mexido', 700);

    const card = await shown(world, 'get_food_diary', { memberId: guilhermeId, date: TODAY });
    expect(card).toMatchObject({
      kind: 'day_summary',
      title: 'Hoje',
      subtitle: 'terça, 8 de dezembro',
      stats: [
        { labelKey: 'assistant.view.stat.energy', value: '1.120 kcal', goal: '2.110 kcal', ratio: 0.53, tone: 'energy' },
        { labelKey: 'assistant.view.stat.carbs', value: '60 g', goal: '230 g', ratio: 0.26 },
        { labelKey: 'assistant.view.stat.protein', value: '40 g', goal: '140 g', ratio: 0.29 },
        { labelKey: 'assistant.view.stat.fat', value: '20 g', goal: '70 g', ratio: 0.29 },
      ],
      rows: [
        { title: 'Café da manhã', detail: 'Pão integral, Ovo mexido', trailing: '1.120 kcal', state: 'done' },
        { title: 'Almoço', state: 'pending' },
        { title: 'Lanche da tarde', state: 'pending' },
        { title: 'Jantar', state: 'pending' },
      ],
      link: { destination: 'nutrition.diary' },
    });
    expect(card).not.toHaveProperty('target');
    // The model knows what is on the card, and that it should not say it again.
    expect(JSON.parse(world.lastAnswers()[0]?.content ?? '')).toMatchObject({ card: { kind: 'day_summary', title: 'Hoje', message: expect.stringContaining('Do not list it again') } });
  });

  it('has nothing to show when there is no data', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    expect(await shown(world, 'get_food_diary', { memberId: guilhermeId, date: TODAY })).toEqual({
      type: 'view_card',
      kind: 'day_summary',
      title: 'Hoje',
      subtitle: 'terça, 8 de dezembro',
      emptyKey: 'assistant.view.empty.day',
      link: { destination: 'nutrition.diary' },
    });
    // Nothing invented for the others: the text says there is nothing.
    expect(await shown(world, 'get_weekly_menu', { weekStart: '2026-12-07' })).toBeUndefined();
    expect(await shown(world, 'get_workout_plan', { memberId: guilhermeId })).toBeUndefined();
    expect(await shown(world, 'get_progress_history', { memberId: guilhermeId, measureId: 'body-weight' })).toBeUndefined();
    // "Nada registrado hoje." is not true of another day, and tomorrow only has plans.
    expect(await shown(world, 'get_food_diary', { memberId: guilhermeId, date: '2026-12-07' })).toBeUndefined();
    expect(await shown(world, 'get_food_diary', { memberId: guilhermeId, date: '2026-12-09' })).toBeUndefined();
  });

  it('says whose data it is, when it is of someone else, and builds nothing of who cannot be seen', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { liaId, marinaId } = world.family;
    await eat(world, liaId, 'lunch', 'Arroz', 600, '2026-12-07');
    expect(await shown(world, 'get_food_diary', { memberId: liaId, date: '2026-12-07' })).toMatchObject({ title: 'Ontem', subtitle: 'segunda, 7 de dezembro', target: { memberId: liaId, displayName: 'Lia' }, link: { destination: 'nutrition.diary', entityId: liaId } });
    expect(await shown(world, 'get_food_diary', { memberId: liaId, date: '2026-12-07' }, { user: lia })).not.toHaveProperty('target');
    expect(await shown(world, 'get_food_diary', { memberId: marinaId, date: TODAY }, { user: lia })).toBeUndefined();
  });

  it('shows the menu of the week by day, and one day in text', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name: 'Base', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 } });
    for (const [name, meals] of [['Omelete', ['breakfast']], ['Iogurte', ['afternoon_snack']], ['Sopa', ['lunch', 'dinner']], ['Peixe', ['lunch', 'dinner']]] as const) {
      await world.onScreen(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name, servings: 1, meals, ingredients: [{ foodId, measureId: 'gram', quantity: 400 }] });
    }
    await world.onScreen(PEOPLE.marina, 'nutrition', 'GenerateWeeklyMenu', { weekStart: '2026-12-07' });
    const card = await shown(world, 'get_weekly_menu', { weekStart: '2026-12-07' });
    expect(card).toMatchObject({ kind: 'week_menu', title: '7 a 13 de dezembro', subtitle: 'Café da manhã, almoço, lanche da tarde e jantar · 3 pessoas · Rascunho', link: { destination: 'nutrition.menu' } });
    const rows = card?.rows as ReadonlyArray<{ title: string; detail: string }>;
    expect(rows.map(({ title }) => title)).toEqual(['Seg 7', 'Ter 8', 'Qua 9', 'Qui 10', 'Sex 11', 'Sáb 12', 'Dom 13']);
    expect(rows[0]?.detail).toMatch(/^Omelete · (Sopa|Peixe) · Iogurte/);
    expect(await shown(world, 'get_weekly_menu', { date: TODAY })).toBeUndefined();
    // Also when the model says the week of that day.
    expect(await shown(world, 'get_weekly_menu', { weekStart: '2026-12-07', date: TODAY })).toBeUndefined();
  });

  it('shows the workout of today with what each exercise asks for', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    const workoutId = await workout(world, guilhermeId, 'Puxar 1');
    const other = await workout(world, guilhermeId, 'Pernas');
    await world.onScreen(PEOPLE.guilherme, 'health', 'SetWorkoutPlan', { memberId: guilhermeId, plan: { name: 'Força', model: 'weekly', days: week({ tue: workoutId, thu: other }) } });
    expect(await shown(world, 'get_workout_plan', { memberId: guilhermeId })).toMatchObject({
      kind: 'todays_workout',
      title: 'Puxar 1',
      subtitle: 'Força',
      stats: [{ labelKey: 'assistant.view.stat.exercises', value: '4' }, { labelKey: 'assistant.view.stat.estimated', value: '1 h 05' }],
      rows: [{ title: expect.any(String), detail: '2 × 8' }, { detail: '2 × 10, 8 · 60 a 80 kg' }, { detail: '2 × 12 · 20 kg' }, { detail: '1 × 45 s' }],
      link: { destination: 'health.workout', entityId: workoutId },
      action: { kind: 'start_workout', labelKey: 'assistant.view.startWorkout', entityId: workoutId, state: 'available' },
    });
    // The names of the exercises and the loads follow the language of the person.
    const english = await shown(world, 'get_workout_plan', { memberId: guilhermeId }, { locale: 'en-US' });
    expect((english?.rows as object[])[1]).toEqual({ title: 'Barbell bent-over row', detail: '2 × 10, 8 · 132.3–176.4 lb' });
    // Done: there is no workout left to start today.
    await world.onScreen(PEOPLE.guilherme, 'health', 'LogWorkoutSession', { memberId: guilhermeId, sessionId: 'S-1', workoutId, performedAt: '2026-12-08T11:00:00.000Z' });
    expect(await shown(world, 'get_workout_plan', { memberId: guilhermeId })).toBeUndefined();
  });

  it('knows whether a cycle has a workout today, and what a dependent can know', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId, liaId } = world.family;
    const workoutId = await workout(world, guilhermeId, 'Puxar 1');
    const other = await workout(world, guilhermeId, 'Pernas');
    await world.onScreen(PEOPLE.guilherme, 'health', 'SetWorkoutPlan', { memberId: guilhermeId, plan: { name: 'Ciclo', model: 'cycle', cycle: [{ workoutId }, { workoutId: other }] } });
    expect(await shown(world, 'get_workout_plan', { memberId: guilhermeId })).toMatchObject({ title: 'Puxar 1', subtitle: 'Ciclo · Dia 1' });

    const ofLia = await workout(world, liaId, 'Natação seca');
    const plan = (days: readonly string[]) => world.onScreen(PEOPLE.guilherme, 'health', 'SetWorkoutPlan', { memberId: liaId, plan: { name: 'Semana', model: 'weekly', days: week(Object.fromEntries(days.map((day) => [day, ofLia]))) } });
    await plan(['tue', 'thu']);
    expect(await shown(world, 'get_workout_plan', { memberId: liaId })).toMatchObject({ title: 'Natação seca', target: { displayName: 'Lia' } });
    expect(await shown(world, 'get_workout_plan', { memberId: liaId }, { user: lia })).toMatchObject({ title: 'Natação seca' });
    await plan(['wed', 'thu']);
    expect(await shown(world, 'get_workout_plan', { memberId: liaId }, { user: lia })).toBeUndefined();
  });

  it('shows how to do an exercise', async () => {
    const world = await makeWorld(new ScriptedModel());
    const card = await shown(world, 'get_exercise', { exerciseId: 'barbell-bench-press' });
    expect(card).toMatchObject({ kind: 'exercise_guide', subtitle: 'Peito', tags: expect.arrayContaining(['Barra']), link: { destination: 'health.exercise', entityId: 'barbell-bench-press' } });
    expect((card?.steps as string[]).length).toBeGreaterThan(0);
  });

  it('shows how a measure changed in 30 days, in the units of the person', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    await weigh(world, guilhermeId, 90, '2026-10-01');
    await weigh(world, guilhermeId, 84, '2026-11-09');
    const args = { memberId: guilhermeId, measureId: 'body-weight' };
    // One entry in the period is not a trend.
    expect(await shown(world, 'get_progress_history', args)).toMatchObject({ title: 'Peso', subtitle: '9 de novembro', stats: [{ labelKey: 'assistant.view.stat.latest', value: '84 kg' }] });
    await weigh(world, guilhermeId, 82.4, TODAY);
    expect(await shown(world, 'get_progress_history', args)).toMatchObject({
      kind: 'measure_trend',
      title: 'Peso',
      subtitle: 'Últimos 30 dias',
      stats: [{ labelKey: 'assistant.view.stat.latest', value: '82,4 kg' }, { labelKey: 'assistant.view.stat.change', value: '−1,6 kg' }],
      series: [{ date: '2026-11-09', value: 84 }, { date: TODAY, value: 82.4 }],
      link: { destination: 'health.progress', entityId: guilhermeId },
    });
    await world.identity.commands.ok(PEOPLE.guilherme, 'UpdateMyPreferences', { units: { value: { bodyWeight: 'lb', bodyMeasures: 'in', trainingLoad: 'lb', food: 'us' }, updatedAt: '2026-12-08T12:00:00.000Z' } });
    await world.identity.sync();
    expect(await shown(world, 'get_progress_history', args)).toMatchObject({ stats: [{ value: '181,7 lb' }, { value: '−3,5 lb' }] });
    // Another period is not what the card says.
    expect(await shown(world, 'get_progress_history', { ...args, from: '2026-12-01' })).toBeUndefined();
    expect(await shown(world, 'get_progress_history', { ...args, to: '2026-11-30' })).toBeUndefined();
  });

  it('keeps the unit that was written for a performance', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    for (const [performanceName, unit] of [['Supino', 'kg'], ['Bench', 'lb']] as const) {
      for (const [value, date] of [[80, '2026-12-01'], [100, TODAY]] as const) await world.onScreen(PEOPLE.guilherme, 'health', 'RecordProgress', { memberId: guilhermeId, performanceName, unit, value, date });
      const card = await shown(world, 'get_progress_history', { memberId: guilhermeId, performanceName }, { locale: 'en-US' });
      expect(card).toMatchObject({ title: performanceName, stats: [{ value: `100 ${unit}` }, { value: `+20 ${unit}` }] });
    }
    // The same name in two units is not one series.
    await world.onScreen(PEOPLE.guilherme, 'health', 'RecordProgress', { memberId: guilhermeId, performanceName: 'Bench', unit: 'kg', value: 50, date: TODAY });
    expect(await shown(world, 'get_progress_history', { memberId: guilhermeId, performanceName: 'Bench' })).toBeUndefined();
  });

  it('answers in text what has no card, and when the card could not be read', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId, marinaId } = world.family;
    expect(await shown(world, 'get_dietary_restrictions', { memberId: guilhermeId })).toBeUndefined();
    await weigh(world, marinaId, 84, TODAY);
    // Whose data it is, which only the card asks for.
    world.down.add('ListFamilyMembers');
    expect(await shown(world, 'get_progress_history', { memberId: marinaId, measureId: 'body-weight' })).toBeUndefined();
    expect(world.lastAnswers()[0]).toMatchObject({ failed: false, content: expect.not.stringContaining('"card"') });
  });

  it('keeps only the cards that answer the request', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    const days = ['2026-12-05', '2026-12-06', '2026-12-07', TODAY];
    for (const date of days) await eat(world, guilhermeId, 'lunch', 'Arroz', 600, date);
    const diary = (date: string) => ['get_food_diary', { memberId: guilhermeId, date }] as const;

    // Four days are a comparison.
    world.model.add({ calls: days.map(diary) }, say('Foram iguais.'));
    expect(cardsOf((await world.send('compare', guilherme)).events)).toEqual([]);

    world.model.add({ calls: days.slice(2).map(diary) }, say('Foram iguais.'));
    const { events } = await world.send('ontem e hoje', guilherme);
    expect(cardsOf(events)).toMatchObject([{ title: 'Ontem' }, { title: 'Hoje' }]);
    // In the next request, the model knows what was on the screen.
    world.model.add(say('Oi.'));
    await world.send({ conversationId: conversationOf(events), text: 'e amanhã?' }, guilherme);
    expect(JSON.stringify(world.model.requests.at(-1)?.messages)).toContain('day_summary');

    // What was read before a change is no longer how things are.
    world.model.add(call(...diary(TODAY)), call('record_progress', { measureId: 'body-weight', value: 80 }), say('Registrei.'));
    expect(cardsOf((await world.send('pesei 80', guilherme)).events)).toMatchObject([{ type: 'result_card' }]);
  });

  it('asks the service again for what was looked up before a change, for the card and for the model', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    await weigh(world, guilhermeId, 84, '2026-12-01');
    const lookup = call('get_progress_history', { memberId: guilhermeId, measureId: 'body-weight' });
    world.model.add(lookup, call('record_progress', { measureId: 'body-weight', value: 80 }), lookup, say('Registrei.'));
    const { events } = await world.send('pesei 80, como estou?', guilherme);
    expect(cardsOf(events)).toMatchObject([
      { type: 'result_card', meta: '80 kg · Hoje' },
      { type: 'view_card', stats: [{ value: '80 kg' }, { value: '−4 kg' }] },
    ]);
    expect(world.lastAnswers()[0]?.content).toContain('"value":80');
  });

  it('shows only the proposal when a request that looked something up ends in one', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    await eat(world, guilhermeId, 'breakfast', 'Pão', 300);
    const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.guilherme, 'nutrition', 'CreateFood', { name: 'Arroz', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 130, proteinG: 2.5, carbsG: 28, fatG: 0.2 } });
    world.model.add(call('get_food_diary', { memberId: guilhermeId, date: TODAY }), call('propose_meal_log', { meal: 'lunch', items: [{ kind: 'food', foodId, name: 'Arroz', measureId: 'gram', quantity: 150 }] }));
    const { events } = await world.send('almocei arroz', guilherme);
    expect(cardsOf(events)).toMatchObject([{ type: 'proposal', kind: 'meal_log', state: 'pending' }]);
  });

  it('shows only the question when a request that looked something up ends in one', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId, liaId } = world.family;
    await eat(world, guilhermeId, 'breakfast', 'Pão', 300);
    world.model.add(call('get_food_diary', { memberId: guilhermeId, date: TODAY }), { deltas: ['De quem?'], calls: [['ask_to_choose', { of: 'members', options: [{ id: guilhermeId, label: 'Guilherme' }, { id: liaId, label: 'Lia' }] }]] });
    const { events } = await world.send('repete o café de ontem', guilherme);
    expect(cardsOf(events)).toMatchObject([{ type: 'choice', options: [{ optionId: guilhermeId }, { optionId: liaId }] }]);
  });

  it('tells the model about the card when the data is too long for it', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    // The history has no default period: about three months of daily entries go over the limit of a result.
    const day = (index: number): string => new Date(Date.parse(`${TODAY}T00:00:00Z`) - index * 86_400_000).toISOString().slice(0, 10);
    for (let index = 89; index >= 0; index -= 1) await weigh(world, guilhermeId, 80 + index / 10, day(index));
    expect(await shown(world, 'get_progress_history', { memberId: guilhermeId, measureId: 'body-weight' })).toMatchObject({ stats: [{ value: '80 kg' }, { value: '−3 kg' }] });
    expect(JSON.parse(world.lastAnswers()[0]?.content ?? '')).toMatchObject({ truncated: true, data: expect.any(String), card: { kind: 'measure_trend', stats: [{ value: '80 kg' }, {}] } });
  });
});
