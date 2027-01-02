// The workout in progress, conducted by the assistant over the real health service (ADR-0065).
import { beforeEach, describe, expect, it } from 'vitest';
import type { WorkoutContext } from '../../src/domain/workout.ts';
import type { StreamEvent } from '../../src/domain/stream-event.ts';
import { contractErrors, streamErrors } from '../contract.ts';
import { conversationOf, cardOf } from '../chat.ts';
import { NOW } from '../helpers.ts';
import { ScriptedModel, call, fail, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const HOUR = 60 * 60_000;

interface Set {
  readonly setIndex: number;
  readonly reps?: number;
  readonly loadKg?: number;
  readonly completedAt?: string;
}
interface Session {
  readonly id: string;
  readonly status: string;
  readonly revision: number;
  readonly workoutName: string | null;
  readonly note?: string;
  readonly exercises: ReadonlyArray<{ readonly exerciseId: string; readonly sets: readonly Set[]; readonly skipped?: boolean }>;
}

let world: Awaited<ReturnType<typeof makeWorld>>;
let model: ScriptedModel;
let workoutId: string;
beforeEach(async () => {
  model = new ScriptedModel();
  world = await makeWorld(model);
  world.healthCommands.clock.current = new Date(NOW);
  workoutId = await createWorkout(world.family.guilhermeId);
});

const createWorkout = async (memberId: string): Promise<string> => {
  const exercises = [
    { exerciseId: 'barbell-bent-over-row', sets: [{ reps: 10, loadKg: 30 }, { reps: 10, loadKg: 30 }] },
    { exerciseId: 'pull-up', sets: [{ reps: 8 }] },
  ];
  await world.onScreen(PEOPLE.guilherme, 'health', 'CreateWorkout', { memberId, name: 'Puxar 1', exercises });
  const [workout] = await world.healthCommands.repo.list(world.family.familyId, 'WORKOUT', memberId);
  return workout?.id as string;
};
const sessions = async (memberId = world.family.guilhermeId) => (await world.healthCommands.repo.list(world.family.familyId, 'SESSION', memberId)) as unknown as Session[];
const session = async (memberId?: string) => (await sessions(memberId))[0] as Session;
const setsOf = async (exercise = 0) => (await session()).exercises[exercise]?.sets.map(({ completedAt, setIndex: _index, ...values }) => ({ ...values, done: completedAt !== undefined }));

const startOnScreen = (memberId = world.family.guilhermeId, workout = workoutId) => world.onScreen(PEOPLE.guilherme, 'health', 'StartWorkoutSession', { memberId, sessionId: `session-of-${memberId}`, workoutId: workout });
const logOnScreen = (values: object, memberId = world.family.guilhermeId) => world.onScreen(PEOPLE.guilherme, 'health', 'LogWorkoutSet', { sessionId: `session-of-${memberId}`, ...values });
const logAll = async () => {
  for (const [exerciseIndex, setIndex, reps, loadKg] of [[0, 0, 10, 30], [0, 1, 10, 30], [1, 0, 8, undefined]] as const) await logOnScreen({ exerciseIndex, setIndex, reps, ...(loadKg ? { loadKg } : {}) });
};

/** What the panel shows, and the app sends with each request. */
const panel = (over: Partial<WorkoutContext> = {}): WorkoutContext => ({
  sessionId: `session-of-${world.family.guilhermeId}`,
  revision: 1,
  workoutName: 'Puxar 1',
  exerciseIndex: 0,
  exerciseCount: 2,
  exerciseName: 'Remada curvada com barra',
  setIndex: 0,
  setCount: 2,
  suggestedWeightKg: 30,
  suggestedReps: 10,
  remainingSets: 3,
  remainingExercises: 2,
  ...over,
});
const say1 = (text: string, sessionContext?: WorkoutContext) => world.send({ text, ...(sessionContext ? { sessionContext } : {}) }, guilherme);
const answered = () => JSON.parse(world.lastAnswers()[0]?.content ?? '{}') as { readonly data?: Record<string, unknown>; readonly message?: string; readonly error?: string };
const partsOf = (events: readonly StreamEvent[]) => events.flatMap((event) => (event.type === 'part.added' ? [event.part] : []));
const sentTo = (command: string) => world.reached.filter(({ query }) => query === command).length;

const expectContract = async (events: readonly StreamEvent[]) => {
  expect(events.flatMap(streamErrors)).toEqual([]);
  expect(contractErrors('GetConversation', await world.read(conversationOf(events), guilherme))).toEqual([]);
};

describe('starting', () => {
  const plan = () => world.onScreen(PEOPLE.guilherme, 'health', 'SetWorkoutPlan', { memberId: world.family.guilhermeId, plan: { name: 'Força', model: 'cycle', cycle: [{ workoutId }, { workoutId: null }] } });

  it('[RF-IA-TREINO-001] C01 Começar por pedido', async () => {
    await plan();
    model.add(call('start_workout_session'), say('Puxar 1 começou.'));
    const { events } = await say1('começa meu treino');
    expect(await sessions()).toMatchObject([{ status: 'in_progress', workoutName: 'Puxar 1' }]);
    // The panel of the app shows it: no card.
    expect(partsOf(events)).toEqual([]);
    expect(answered().data).toEqual({ workout: 'Puxar 1', exercises: 2, first: { name: 'Remada curvada com barra', sets: 2, reps: 10, load: '30 kg' } });
    expect((await world.actionsOf(guilherme)).items).toMatchObject([{ summary: 'Iniciar treino: Puxar 1', outcome: 'done' }]);
  });

  it('asks which one without a plan, and starts nothing', async () => {
    model.add(call('start_workout_session'), say('Qual treino?'));
    await say1('começa meu treino');
    expect(answered().message).toContain('no active plan');
    expect(await sessions()).toEqual([]);
  });

  it('starts the one that was named, or a free one', async () => {
    model.add(call('start_workout_session', { workoutId }), say('Começou.'));
    await say1('começa o puxar 1');
    expect((await session()).workoutName).toBe('Puxar 1');
    model.add(call('start_workout_session', { memberId: world.family.liaId, free: true }), say('Começou.'));
    await say1('começa um treino livre da lia');
    expect((await session(world.family.liaId)).exercises).toEqual([]);
    expect(answered().data).toEqual({ workout: 'Treino livre', of: 'Lia', exercises: 0 });
  });

  it('a workout that started stays in the conversation when the model fails right after, and nobody says that nothing was changed', async () => {
    model.add(call('start_workout_session', { workoutId }), { stop: 'invalid' }, say('Já começou.'));
    const { events } = await say1('começa o puxar 1');
    expect(events.at(-1)).toMatchObject({ type: 'message.failed', notice: { messageKey: 'assistant.attempts.title' } });
    const conversationId = conversationOf(events);
    await world.send({ conversationId, text: 'começa o puxar 1' }, guilherme);
    const { messages } = await world.read(conversationId, guilherme);
    expect(messages).toMatchObject([{ role: 'user' }, { state: 'failed' }, { role: 'user' }, { state: 'complete' }]);
    expect(messages[1]).not.toHaveProperty('changed');
    expect(await sessions()).toHaveLength(1);
  });

  describe('on a phone, where the app starts it', () => {
    const sayOn = (platform: string, text: string) => world.send({ text }, guilherme, { 'x-client-platform': platform });

    it.each(['android', 'ios'])('[RF-IA-TREINO-001] C01 Começar por pedido (%s)', async (platform) => {
      await plan();
      model.add(call('start_workout_session'), say('Abrindo o Puxar 1.'));
      const { events } = await sayOn(platform, 'começa meu treino');
      expect(partsOf(events)).toEqual([{ type: 'session_action', sessionId: expect.any(String), sessionRevision: 0, action: 'start', workoutId, titleKey: 'session.startWorkout', meta: 'Puxar 1', state: 'proposed' }]);
      expect(answered().data).toEqual({ workout: 'Puxar 1', first: { name: 'Remada curvada com barra', sets: 2 }, started: expect.stringContaining('Do not say that it has started') });
      expect(sentTo('StartWorkoutSession')).toBe(0);
      expect(await sessions()).toEqual([]);
      await expectContract(events);
    });

    it('says whose it is, and that it is a free one', async () => {
      model.add(call('start_workout_session', { memberId: world.family.liaId, free: true }), say('Abrindo.'));
      const { events } = await sayOn('android', 'começa um treino livre da lia');
      expect(partsOf(events)).toMatchObject([{ action: 'start', workoutId: null, target: { memberId: world.family.liaId, displayName: 'Lia' }, meta: 'Treino livre' }]);
      await expectContract(events);
    });

    it('does nothing else on it in the same answer', async () => {
      model.add(call('start_workout_session', { workoutId }), call('log_workout_set', { reps: 10 }), say('Diga de novo com o painel aberto.'));
      const { events } = await sayOn('ios', 'começa o puxar 1, já fiz dez');
      expect(partsOf(events)).toMatchObject([{ action: 'start' }]);
      expect(answered().message).toContain('once the panel is open');
      expect(sentTo('LogWorkoutSet')).toBe(0);
    });

    it('starts only one of two asked for together', async () => {
      model.add({ calls: [['start_workout_session', { workoutId }], ['start_workout_session', { memberId: world.family.liaId, free: true }]] }, say('Abrindo.'));
      const { events } = await sayOn('android', 'começa o meu treino e um livre da lia');
      expect(partsOf(events)).toMatchObject([{ action: 'start' }]);
      expect(partsOf(events)).toHaveLength(1);
    });

    it('never asks for a second one', async () => {
      await startOnScreen();
      model.add(call('start_workout_session', { workoutId }), say('Já tem um.'));
      const { events } = await sayOn('android', 'começa meu treino');
      expect(partsOf(events)).toEqual([]);
      expect(answered().message).toContain('already in progress');
    });
  });

  it('never starts a second one', async () => {
    await startOnScreen();
    model.add(call('start_workout_session', { workoutId }), say('Já tem um.'));
    await say1('começa meu treino');
    expect(answered().message).toContain('already in progress: "Puxar 1"');
    expect(await sessions()).toHaveLength(1);
  });
});

describe('logging a set', () => {
  beforeEach(async () => {
    await startOnScreen();
  });

  it('[RF-IA-TREINO-002] C06 Mesma sessão da tela de execução', async () => {
    model.add(call('log_workout_set', { reps: 10, loadKg: 30 }), say('Registrei.'));
    await say1('fiz 10 com 30', panel());
    const shown = await world.onScreen(PEOPLE.guilherme, 'health', 'LogWorkoutSet', { sessionId: panel().sessionId, exerciseIndex: 0, setIndex: 1, reps: 9, loadKg: 30 });
    expect(shown).toMatchObject({ revision: 3 });
    model.add(call('get_active_workout_session'), say('Falta uma.'));
    await say1('quanto falta?', panel({ revision: 3, setIndex: 1 }));
    expect(answered().data).toMatchObject({ session: { exercises: [{ setsDone: 2, setsLeft: 0 }, { setsDone: 0, setsLeft: 1 }] } });
  });

  it('[RF-IA-TREINO-003] C01 Um toque', async () => {
    await logOnScreen({ exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    // What was logged by touch is where the conversation goes on from.
    model.add(call('log_workout_set', {}), say('Registrei.'));
    await say1('fiz mais uma igual', panel({ revision: 2, setIndex: 1 }));
    expect(await setsOf()).toEqual([{ reps: 10, loadKg: 30, done: true }, { reps: 10, loadKg: 30, done: true }]);
  });

  it('[RF-IA-TREINO-003] C02 Ajustar antes de registrar', async () => {
    model.add(call('log_workout_set', { reps: 8 }), say('Usei os 32,5 kg do painel.'));
    const { events } = await say1('fiz 8', panel({ suggestedWeightKg: 32.5 }));
    expect(cardOf(events)).toMatchObject({ title: 'Série 1 registrada', meta: 'Remada curvada com barra · 32,5 kg × 8' });
    expect(answered().data).toMatchObject({ reps: 8, load: '32,5 kg', takenFromPanel: ['load'] });
  });

  it('shows the load in the unit of the person, and keeps it in kg', async () => {
    await world.onScreen(PEOPLE.guilherme, 'family', 'UpdateMyPreferences', { familyId: undefined, units: { value: { bodyWeight: 'lb', bodyMeasures: 'in', trainingLoad: 'lb', food: 'us' }, updatedAt: '2026-12-08T12:00:00.000Z' } });
    model.add(call('log_workout_set', { reps: 10, loadKg: 61.23 }), say('Registrei 135 lb.'));
    const { events } = await say1('fiz 10 com 135', panel());
    expect(JSON.parse(model.requests[0]?.context.split('\n\n')[0] ?? '')).toMatchObject({ units: { trainingLoad: 'lb' } });
    expect(cardOf(events)).toMatchObject({ meta: 'Remada curvada com barra · 135 lb × 10' });
    expect(answered().data).toMatchObject({ load: '135 lb' });
    expect(await setsOf()).toMatchObject([{ reps: 10, loadKg: 61.23, done: true }, {}]);
    model.add(call('finish_workout_session'));
    const { pendingActionId } = cardOf((await say1('terminei', panel({ revision: 2, setIndex: 1 }))).events);
    await world.touch(pendingActionId, 'confirm', guilherme);
    expect(JSON.stringify(await world.read(conversationOf(events), guilherme))).not.toMatch(/\d kg/);
  });

  it('shows the values, and keeps them out of the record of actions', async () => {
    model.add(call('log_workout_set', { reps: 10, loadKg: 30 }), say('Registrei.'));
    const { events } = await say1('fiz 10 com 30', panel());
    expect(cardOf(events)).toMatchObject({ type: 'result_card', domain: 'health', title: 'Série 1 registrada', meta: 'Remada curvada com barra · 30 kg × 10', undo: { state: 'available' } });
    await expectContract(events);
    expect((await world.actionsOf(guilherme)).items).toMatchObject([{ summary: 'Série 1 registrada: Remada curvada com barra' }]);
  });

  it('[RF-IA-TREINO-003] C07 Desfazer', async () => {
    model.add(call('log_workout_set', { reps: 9, loadKg: 30 }), say('Registrei.'));
    const { events } = await say1('fiz 9 com 30', panel());
    // What happens on the screen meanwhile stays.
    await logOnScreen({ exerciseIndex: 1, setIndex: 0, reps: 8 });
    await world.onScreen(PEOPLE.guilherme, 'health', 'UpdateWorkoutSessionDraft', { sessionId: panel().sessionId, revision: 4, note: 'ombro bom', exercises: (await session()).exercises.map(({ exerciseId, sets }) => ({ exerciseId, sets })) });
    expect(await world.undo(cardOf(events).actionId, guilherme)).toBe('ok');
    expect((await setsOf())?.map(({ done }) => done)).toEqual([false, false]);
    expect((await setsOf(1))?.map(({ done }) => done)).toEqual([true]);
    expect((await session()).note).toBe('ombro bom');
    expect((await world.read(conversationOf(events), guilherme)).messages[1].parts.at(-1)).toMatchObject({ undo: { state: 'done' } });
  });

  it('undoing takes out a set that was added, and is refused when the workout is over', async () => {
    await logAll();
    model.add(call('log_workout_set', { exerciseIndex: 1, setIndex: 1, reps: 6 }), say('Registrei.'));
    const added = await say1('fiz mais uma de 6', panel({ revision: 4 }));
    expect(await setsOf(1)).toHaveLength(2);
    expect(await world.undo(cardOf(added.events).actionId, guilherme)).toBe('ok');
    expect(await setsOf(1)).toHaveLength(1);
    model.add(call('log_workout_set', { exerciseIndex: 1, setIndex: 1, reps: 6 }), say('Registrei.'));
    const again = await say1('fiz mais uma de 6', panel({ revision: 6 }));
    await world.onScreen(PEOPLE.guilherme, 'health', 'DiscardWorkoutSession', { sessionId: panel().sessionId });
    expect(await world.undo(cardOf(again.events).actionId, guilherme)).toBe('undo-refused');
  });

  it('corrects a set that was named, without an undo that could not bring the old values back', async () => {
    await logOnScreen({ exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    model.add(call('log_workout_set', { setIndex: 0, reps: 9 }), say('Corrigi.'));
    const { events } = await say1('a primeira foi 9', panel({ revision: 2, setIndex: 1 }));
    expect(await setsOf()).toMatchObject([{ reps: 9, loadKg: 30, done: true }, { done: false }]);
    expect(cardOf(events)).not.toHaveProperty('undo');
  });

  it('a set already done is never replaced by one that the person only said they did (DEC-2952)', async () => {
    await logOnScreen({ exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    model.add(call('log_workout_set', { setIndex: 0, reps: 9 }), say('Quer corrigir a série 1?'));
    const { events } = await say1('fiz 9, bem pesado', panel({ revision: 2, setIndex: 1 }));
    expect(answered().message).toContain('Set 1 of this exercise is already done');
    expect(await setsOf()).toMatchObject([{ reps: 10, loadKg: 30, done: true }, { done: false }]);
    model.add(call('log_workout_set', { setIndex: 0, reps: 9 }), say('Corrigi.'));
    await world.send({ conversationId: conversationOf(events), text: 'sim', sessionContext: panel({ revision: 2, setIndex: 1 }) }, guilherme);
    expect(await setsOf()).toMatchObject([{ reps: 9, done: true }, { done: false }]);
  });

  it('[RF-IA-TREINO-003] C08 O toque não chama o modelo', async () => {
    await logAll();
    expect(model.requests).toEqual([]);
    expect(await world.list(guilherme)).toEqual([]);
    expect((await world.actionsOf(guilherme)).items).toEqual([]);
  });

  it('[RF-IA-TREINO-003] C09 O treino mudou enquanto o assistente respondia', async () => {
    await logOnScreen({ exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    model.add(call('log_workout_set', { reps: 10, loadKg: 30 }), say('O treino mudou.'));
    const { events } = await say1('fiz 10 com 30', panel({ revision: 1 }));
    expect(partsOf(events)).toEqual([{ type: 'notice', kind: 'stale', messageKey: 'assistant.workout.stale' }]);
    expect(events.at(-1)).toMatchObject({ state: 'complete' });
    expect((await setsOf())?.map(({ done }) => done)).toEqual([true, false]);
    await expectContract(events);
  });

  const discardElsewhere = () => world.onScreen(PEOPLE.guilherme, 'health', 'DiscardWorkoutSession', { sessionId: `session-of-${world.family.guilhermeId}` });
  const STALE_NOTICE = { type: 'notice', kind: 'stale', messageKey: 'assistant.workout.stale' };

  it.each([
    ['log_workout_set', { reps: 10, loadKg: 30 }],
    ['finish_workout_session', {}],
    ['discard_workout_session', {}],
  ])('[RF-IA-TREINO-003] C09 O treino mudou enquanto o assistente respondia: on the web, the one of the panel is over, and %s says so (DIV-2812)', async (tool, args) => {
    await discardElsewhere();
    model.add(call(tool, args), say('O treino mudou.'));
    const { events } = await say1('fiz 10 com 30', panel());
    expect(partsOf(events)).toEqual([STALE_NOTICE]);
    expect(answered().message).toContain('nothing was done');
    await expectContract(events);
  });

  it('[RF-IA-TREINO-003] C09 O treino mudou enquanto o assistente respondia: on the web, another workout is open, and nothing is logged on it (DIV-2812)', async () => {
    await discardElsewhere();
    await world.onScreen(PEOPLE.guilherme, 'health', 'StartWorkoutSession', { memberId: world.family.guilhermeId, sessionId: 'another-session', workoutId });
    const before = (await sessions()).find(({ id }) => id === 'another-session');
    model.add(call('log_workout_set', { reps: 10, loadKg: 30 }), say('O treino mudou.'));
    const { events } = await say1('fiz 10 com 30', panel());
    expect(partsOf(events)).toEqual([STALE_NOTICE]);
    expect((await sessions()).find(({ id }) => id === 'another-session')).toEqual(before);
  });

  it('[RF-IA-TREINO-001] on the web, a workout can start after the one of the panel is over (DIV-2812)', async () => {
    await discardElsewhere();
    model.add(call('start_workout_session', { workoutId }), say('Começou.'));
    await say1('começa o puxar 1', panel());
    expect((await sessions()).filter(({ status }) => status === 'in_progress')).toHaveLength(1);
  });

  it('logs one set for each request, whatever the model does', async () => {
    model.add({ calls: [['log_workout_set', { reps: 10 }], ['log_workout_set', { reps: 10, setIndex: 1 }]] }, say('Registrei uma.'));
    await say1('fiz duas de 10', panel());
    expect(sentTo('LogWorkoutSet')).toBe(1);
  });

  it('[RF-SAU-EXECUCAO-005] C01 Ir para outro exercício: o que estava em andamento fica guardado', async () => {
    await logOnScreen({ exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    model.add(call('log_workout_set', { exerciseIndex: 1, reps: 8 }), say('Registrei na barra fixa.'));
    const { events } = await say1('a remada está ocupada, fiz 8 na barra fixa', panel({ revision: 2, setIndex: 1 }));
    expect(cardOf(events)).toMatchObject({ meta: expect.stringContaining('Barra fixa') });
    expect(await setsOf(0)).toEqual([{ reps: 10, loadKg: 30, done: true }, { reps: 10, loadKg: 30, done: false }]);
    expect(await setsOf(1)).toEqual([{ reps: 8, done: true }]);
  });

  it('says the limit in the unit of the person', async () => {
    await world.onScreen(PEOPLE.guilherme, 'family', 'UpdateMyPreferences', { familyId: undefined, units: { value: { bodyWeight: 'lb', bodyMeasures: 'in', trainingLoad: 'lb', food: 'us' }, updatedAt: '2026-12-08T12:00:00.000Z' } });
    model.add(call('log_workout_set', { reps: 10, loadKg: 1088.62 }), say('Confira a carga.'));
    expect(partsOf((await say1('fiz 10 com 2.400', panel())).events)).toEqual([{ type: 'notice', kind: 'error', messageKey: 'assistant.workout.limit', params: { max: '2.202,4 lb' } }]);
  });

  it('says the limit of the app, and logs nothing', async () => {
    model.add(call('log_workout_set', { reps: 10, loadKg: 1200 }), say('Confira a carga.'));
    const { events } = await say1('fiz 10 com 1.200 quilos', panel());
    expect(partsOf(events)).toEqual([{ type: 'notice', kind: 'error', messageKey: 'assistant.workout.limit', params: { max: '999 kg' } }]);
    expect(sentTo('LogWorkoutSet')).toBe(0);
  });

  it('a notice of nothing done does not hide a failure', async () => {
    model.add(call('log_workout_set', { reps: 10, loadKg: 1200 }), { stop: 'filtered' });
    const { events } = await say1('fiz 10 com 1.200 quilos', panel());
    expect(events.at(-1)).toMatchObject({ type: 'message.failed', notice: { messageKey: 'assistant.error.failed' } });
  });

  it('[RF-IA-TREINO-004] C01 Começa sozinho', async () => {
    model.add(call('log_workout_set', { reps: 10 }), say('Registrei.'));
    await say1('fiz 10', panel());
    // The rest is of the panel, which starts it with the set: here, the next one is ready.
    expect(await setsOf()).toMatchObject([{ done: true }, { reps: 10, loadKg: 30, done: false }]);
    expect(model.requests[0]?.context).toContain('rest timer');
  });

  it('[RF-IA-TREINO-004] C03 Fim do descanso', async () => {
    model.add(call('log_workout_set', { reps: 10 }), say('Registrei.'));
    await say1('fiz 10', panel());
    world.wait(90_000);
    model.add(call('log_workout_set', { reps: 9 }), say('Registrei.'));
    await say1('fiz 9', panel({ revision: 2, setIndex: 1 }));
    expect(await setsOf()).toMatchObject([{ reps: 10, done: true }, { reps: 9, done: true }]);
  });

  it('[RF-IA-TREINO-008] C04 No web-app', async () => {
    model.add(call('log_workout_set', { reps: 10 }), say('Registrei.'));
    await say1('fiz 10', panel());
    expect(sentTo('LogWorkoutSet')).toBe(1);
    world.down.add('LogWorkoutSet');
    model.add(call('log_workout_set', { reps: 10 }));
    const { events } = await say1('fiz 10', panel({ revision: 2, setIndex: 1 }));
    expect(events.at(-1)).toMatchObject({ type: 'message.failed', notice: { messageKey: 'assistant.error.failed' } });
    expect((await setsOf())?.map(({ done }) => done)).toEqual([true, false]);
  });

  it('is of the dependent whose workout is on the screen', async () => {
    const { liaId } = world.family;
    await startOnScreen(liaId, await createWorkout(liaId));
    model.add(call('log_workout_set', { reps: 10 }), say('Registrei.'));
    const { events } = await say1('fez 10', panel({ sessionId: `session-of-${liaId}`, target: { memberId: liaId, displayName: 'Lia' } }));
    expect(cardOf(events)).toMatchObject({ target: { memberId: liaId, displayName: 'Lia' } });
    expect((await session(liaId)).exercises[0]?.sets[0]).toHaveProperty('completedAt');
    expect((await setsOf())?.map(({ done }) => done)).toEqual([false, false]);
  });
});

describe('without a workout in progress', () => {
  it('logs nothing and asks', async () => {
    model.add(call('log_workout_set', { reps: 10, loadKg: 30 }), say('Quer começar um treino?'));
    await say1('fiz 10 com 30');
    expect(answered().message).toContain('no workout in progress');
    expect(await sessions()).toEqual([]);
  });
});

describe('questions', () => {
  it('[RF-IA-TREINO-005] C05 Carga sugerida', async () => {
    const history = () => call('get_exercise_history', { exerciseId: 'barbell-bent-over-row' });
    model.add(history(), say('Sem histórico.'));
    await startOnScreen();
    await say1('quanto eu coloco?', panel());
    expect(JSON.stringify(answered())).not.toContain('"loadKg":30');
    await logAll();
    await world.onScreen(PEOPLE.guilherme, 'health', 'FinishWorkoutSession', { memberId: world.family.guilhermeId, sessionId: panel().sessionId, workoutId, startedAt: NOW.toISOString(), finishedAt: NOW.toISOString(), exercises: (await session()).exercises.map(({ exerciseId, sets }) => ({ exerciseId, sets })) });
    model.add(history(), say('Na última vez, 30 kg.'));
    await say1('quanto eu coloco?', panel());
    expect(JSON.stringify(answered())).toContain('"loadKg":30');
    expect(model.requests.at(-1)?.context).toContain('Never recommend a load');
  });

  it('[RF-IA-TREINO-006] C01 Quanto falta', async () => {
    await startOnScreen();
    await logOnScreen({ exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    model.add(call('get_active_workout_session'), say('Faltam 2 séries.'));
    await say1('quanto falta?', panel({ revision: 2, setIndex: 1 }));
    expect(answered().data).toMatchObject({ left: { sets: 2, exercises: 2 }, session: { exercises: [{ exerciseName: 'Remada curvada com barra', setsDone: 1, setsLeft: 1 }, { exerciseName: 'Barra fixa', setsLeft: 1 }] } });
  });
});

describe('finishing and discarding', () => {
  beforeEach(async () => {
    await startOnScreen();
  });

  it('[RF-IA-TREINO-007] C01 Todas as séries feitas', async () => {
    await logOnScreen({ exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    await logOnScreen({ exerciseIndex: 0, setIndex: 1, reps: 10, loadKg: 30 });
    model.add(call('log_workout_set', { reps: 8 }), say('Última série feita.'));
    const { suggestedWeightKg: _none, ...bodyweight } = panel({ revision: 3, exerciseIndex: 1, setIndex: 0, setCount: 1, suggestedReps: 8 });
    await say1('fiz 8', bodyweight);
    expect(answered().data).toMatchObject({ exercise: 'Barra fixa', set: 1, setsLeftInWorkout: 0 });
  });

  it('[RF-IA-TREINO-007] C02 Concluir pelo painel', async () => {
    await logAll();
    world.wait(40 * 60_000);
    world.healthCommands.clock.current = new Date(NOW.getTime() + 40 * 60_000);
    model.add(call('finish_workout_session'), say('Treino salvo.'));
    const { events } = await say1('terminei', panel({ revision: 4 }));
    // Nothing left: it is saved without asking.
    expect(cardOf(events)).toMatchObject({
      type: 'view_card',
      kind: 'workout_summary',
      title: 'Puxar 1',
      subtitle: 'Hoje · 2 exercícios',
      syncState: 'synced',
      stats: [{ labelKey: 'assistant.view.stat.duration', value: '40 min' }, { labelKey: 'assistant.view.stat.volume', value: '600 kg' }, { labelKey: 'assistant.view.stat.sets', value: '3' }],
      link: { destination: 'health.workoutSummary', entityId: panel().sessionId },
    });
    expect((await session()).status).toBe('completed');
    await expectContract(events);
  });

  it('[RF-SAU-EXERCICIO-006] C01 Recorde na sessão: o resumo conta 1 recorde', async () => {
    const before = new Date(NOW.getTime() - 72 * HOUR).toISOString();
    await world.onScreen(PEOPLE.guilherme, 'health', 'FinishWorkoutSession', {
      memberId: world.family.guilhermeId,
      sessionId: 'three-days-ago',
      workoutId,
      startedAt: before,
      finishedAt: before,
      exercises: [{ exerciseId: 'pull-up', sets: [{ setIndex: 0, reps: 7, completedAt: before }] }],
    });
    model.add(call('log_workout_set', { exerciseIndex: 1, reps: 8 }), call('finish_workout_session'));
    const { events } = await say1('fiz 8 na barra fixa, terminei', panel());
    await world.touch(String(partsOf(events).find(({ type }) => type === 'confirmation')?.pendingActionId), 'confirm', guilherme);
    const { messages } = await world.read(conversationOf(events), guilherme);
    expect(messages[1].parts.at(-1)).toMatchObject({ kind: 'workout_summary', stats: expect.arrayContaining([{ labelKey: 'assistant.view.stat.records', value: '1', tone: 'record' }]) });
  });

  it('[RF-SAU-EXECUCAO-007] C04 Volume com halteres: a carga é por halter', async () => {
    await world.onScreen(PEOPLE.guilherme, 'health', 'DiscardWorkoutSession', { sessionId: panel().sessionId });
    await world.onScreen(PEOPLE.guilherme, 'health', 'CreateWorkout', { memberId: world.family.guilhermeId, name: 'Halteres', exercises: [{ exerciseId: 'dumbbell-pullover', sets: Array.from({ length: 3 }, () => ({ reps: 12, loadKg: 14 })) }] });
    const halteres = (await world.healthCommands.repo.list(world.family.familyId, 'WORKOUT', world.family.guilhermeId)).find(({ id }) => id !== workoutId);
    const sessionId = 'with-dumbbells';
    await world.onScreen(PEOPLE.guilherme, 'health', 'StartWorkoutSession', { memberId: world.family.guilhermeId, sessionId, workoutId: halteres?.id });
    for (const setIndex of [0, 1]) await world.onScreen(PEOPLE.guilherme, 'health', 'LogWorkoutSet', { sessionId, exerciseIndex: 0, setIndex, reps: 12, loadKg: 14 });
    model.add(call('log_workout_set', { reps: 12, loadKg: 14 }), call('finish_workout_session'), say('Treino salvo.'));
    const { events } = await say1('fiz 12 com 14, terminei', panel({ sessionId, revision: 3, workoutName: 'Halteres', exerciseName: 'Pullover com halter', exerciseCount: 1, setIndex: 2, setCount: 3, remainingSets: 1, remainingExercises: 1 }));
    // 14 × 12 × 2 × 3
    expect(partsOf(events).at(-1)).toMatchObject({ kind: 'workout_summary', stats: expect.arrayContaining([{ labelKey: 'assistant.view.stat.volume', value: '1.008 kg' }]) });
  });

  it('with sets left, saves only after the touch', async () => {
    await logOnScreen({ exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    model.add(call('finish_workout_session'));
    const { events } = await say1('terminei, salva', panel({ revision: 2 }));
    const card = cardOf(events);
    expect(card).toMatchObject({
      type: 'confirmation',
      titleKey: 'assistant.workout.confirm.finish',
      confirmLabelKey: 'assistant.workout.finish',
      details: [{ labelKey: 'assistant.workout.confirm.done', value: '1 série · 1 exercício' }, { labelKey: 'assistant.workout.confirm.left', value: '2 séries · 2 exercícios' }],
    });
    expect((await session()).status).toBe('in_progress');
    // Logged after the card: it is saved too.
    await logOnScreen({ exerciseIndex: 0, setIndex: 1, reps: 9, loadKg: 30 });
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect((await session()).status).toBe('completed');
    const { messages } = await world.read(conversationOf(events), guilherme);
    expect(messages[1].parts).toMatchObject([{ type: 'confirmation', state: 'confirmed' }, { type: 'view_card', kind: 'workout_summary', stats: [{}, {}, { value: '2' }] }]);
    await expectContract(events);
  });

  it('shows what was saved when it was finished on the screen before the touch', async () => {
    await logOnScreen({ exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    model.add(call('finish_workout_session'));
    const { events } = await say1('terminei, salva', panel({ revision: 2 }));
    await world.onScreen(PEOPLE.guilherme, 'health', 'FinishWorkoutSession', { memberId: world.family.guilhermeId, sessionId: panel().sessionId, workoutId, startedAt: NOW.toISOString(), finishedAt: NOW.toISOString(), exercises: (await session()).exercises.map(({ exerciseId, sets }) => ({ exerciseId, sets })) });
    expect(await world.touch(cardOf(events).pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect((await world.read(conversationOf(events), guilherme)).messages[1].parts[1]).toMatchObject({ kind: 'workout_summary', stats: [{}, {}, { value: '1' }] });
  });

  it.each([
    ['finish_workout_session', 'assistant.workout.confirm.finish'],
    ['discard_workout_session', 'assistant.workout.confirm.discard'],
  ])('the set logged by the same request does not stop %s', async (tool, titleKey) => {
    model.add(call('log_workout_set', { reps: 10 }), call(tool));
    const { events } = await say1('fiz 10 e chega por hoje', panel());
    expect(partsOf(events)).toMatchObject([{ type: 'result_card', title: 'Série 1 registrada' }, { type: 'confirmation', titleKey }]);
  });

  it('is saved right after its last set, in the same request', async () => {
    await logOnScreen({ exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    await logOnScreen({ exerciseIndex: 0, setIndex: 1, reps: 10, loadKg: 30 });
    model.add(call('log_workout_set', { reps: 8 }), call('finish_workout_session'), say('Treino salvo.'));
    const { events } = await say1('fiz 8, terminei', panel({ revision: 3, exerciseIndex: 1, setCount: 1, suggestedReps: 8 }));
    expect(partsOf(events)).toMatchObject([{ type: 'result_card' }, { kind: 'workout_summary', stats: [{}, {}, { value: '3' }] }]);
    expect((await session()).status).toBe('completed');
  });

  it('without any set, only offers to discard', async () => {
    model.add(call('finish_workout_session'), say('Nada foi registrado.'));
    await say1('terminei', panel());
    expect(answered().message).toContain('cannot be saved');
  });

  it('discards only after the touch', async () => {
    await logOnScreen({ exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    model.add(call('discard_workout_session'));
    const { events } = await say1('descarta esse treino', panel({ revision: 2 }));
    const card = cardOf(events);
    expect(card).toMatchObject({ titleKey: 'assistant.workout.confirm.discard', details: [{ value: 'Puxar 1 · 1 série' }, { value: 'Nada desta sessão fica salvo.' }] });
    expect(await sessions()).toHaveLength(1);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await sessions()).toEqual([]);
    await expectContract(events);
  });

  it('[RF-IA-TREINO-008] C03 Seis horas sem atividade', async () => {
    await logOnScreen({ exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    world.wait(7 * HOUR);
    world.health.clock.current = new Date(NOW.getTime() + 7 * HOUR);
    model.add(call('log_workout_set', { reps: 10 }), say('Quer concluir ou descartar?'));
    await say1('fiz 10', panel({ revision: 2, setIndex: 1 }));
    expect(answered().message).toContain('more than 6 hours');
    expect(sentTo('LogWorkoutSet')).toBe(1);
    expect(await sessions()).toHaveLength(1);
  });
});

describe('a session that lives on the phone', () => {
  const ANDROID = { 'x-client-platform': 'android' };
  const sayOnPhone = (text: string, sessionContext: WorkoutContext) => world.send({ text, sessionContext }, guilherme, ANDROID);
  const phone = (over: Partial<WorkoutContext> = {}) => panel({ sessionId: 'only-on-the-phone', revision: 7, setIndex: 1, setCount: 4, exerciseName: 'Puxada na polia', ...over });

  it('[RF-IA-TREINO-008] C01 Sem conexão', async () => {
    // Without a connection only the phone has the sets; back online, the conversation goes on from what it says.
    model.add(call('log_workout_set', { reps: 10 }), say('Registrei.'));
    const { events } = await sayOnPhone('fiz 10', phone());
    expect(partsOf(events)).toEqual([
      { type: 'session_action', sessionId: 'only-on-the-phone', sessionRevision: 7, action: 'log_set', titleKey: 'assistant.workout.setLogged', titleParams: { n: '2' }, meta: 'Puxada na polia · 30 kg × 10', state: 'proposed', set: { exerciseIndex: 0, setIndex: 1, weightKg: 30, reps: 10 } },
    ]);
    expect(sentTo('LogWorkoutSet')).toBe(0);
    await expectContract(events);
  });

  it('[RF-IA-TREINO-003] C09 O treino mudou enquanto o assistente respondia: the set of the request before is closed, never one still to log (DIV-2811)', async () => {
    // Only the phone knows that the workout changed first, and it told the person.
    model.add(call('log_workout_set', { reps: 10 }), say('Registrei.'));
    const first = await sayOnPhone('fiz 10', phone());
    model.add(say('Sua família se chama Silva.'));
    await world.send({ conversationId: conversationOf(first.events), text: 'qual é o nome da minha família?', sessionContext: phone({ revision: 8, setIndex: 2 }) }, guilherme, ANDROID);
    const { messages, context } = model.requests.at(-1) as { messages: unknown; context: string };
    const history = JSON.stringify(messages);
    expect(history).toContain('log_set');
    expect(history).toContain('closed');
    expect(history).not.toContain('proposed');
    expect(context).toContain('Never send it again on your own');
  });

  it('"fiz 10 com 30" again, answered as logged without the tool: it is asked for it, and the phone gets the set (DIV-2813)', async () => {
    model.add(call('log_workout_set', { reps: 10 }), say('Registrei a série 2.'));
    const first = await sayOnPhone('fiz 10', phone());
    model.add(say('Registrei a série 3.'), call('log_workout_set', { reps: 10 }));
    const { events } = await world.send({ conversationId: conversationOf(first.events), text: 'fiz 10', sessionContext: phone({ revision: 8, setIndex: 2 }) }, guilherme, ANDROID);
    expect(partsOf(events)).toMatchObject([{ type: 'session_action', action: 'log_set', sessionRevision: 8, set: { setIndex: 2, reps: 10 } }]);
    expect(events.at(-1)).toMatchObject({ type: 'message.completed' });
    await expectContract(events);
  });

  it('"você registrou?" sends no other set to the phone, and "fiz 10 com 30" again does (DIV-2814)', async () => {
    const set = call('log_workout_set', { reps: 10, loadKg: 30 });
    model.add(set, say('Registrei a série 2.'));
    const first = await sayOnPhone('fiz 10 com 30', phone());
    const next = async (text: string) => {
      model.add(set, say('Pronto.'));
      return partsOf((await world.send({ conversationId: conversationOf(first.events), text, sessionContext: phone({ revision: 8, setIndex: 2 }) }, guilherme, ANDROID)).events);
    };
    for (const text of ['você registrou?', 'obrigado', 'tem certeza?']) expect(await next(text)).toEqual([]);
    for (const text of ['fiz 10 com 30', 'mais uma igual']) expect(await next(text)).toMatchObject([{ type: 'session_action', action: 'log_set', set: { setIndex: 2 } }]);
  });

  it('after "tem certeza?", a set said clearly does not wait for the model to agree: only it starts with the tool (DIV-2818)', async () => {
    const set = call('log_workout_set', { reps: 10, loadKg: 30 });
    model.add(set, say('Registrei a série 2.'));
    const first = await sayOnPhone('fiz 10 com 30', phone());
    const next = async (text: string, ...script: Parameters<typeof model.add>) => {
      const before = model.requests.length;
      model.add(...script);
      const { events } = await world.send({ conversationId: conversationOf(first.events), text, sessionContext: phone({ revision: 8, setIndex: 2 }) }, guilherme, ANDROID);
      return { sent: partsOf(events), mustUse: model.requests.slice(before).map((request) => request.mustUse) };
    };
    expect(await next('tem certeza?', say('Sim, tenho.'))).toEqual({ sent: [], mustUse: [undefined] });
    expect(await next('fiz 10 com 30', set, say('Registrei a série 3.'))).toMatchObject({ sent: [{ type: 'session_action', action: 'log_set', set: { setIndex: 2 } }], mustUse: ['log_workout_set', undefined] });
    expect(await next('mais uma igual', set, say('Registrei.'))).toMatchObject({ sent: [{ action: 'log_set' }], mustUse: ['log_workout_set', undefined] });
    expect((await next('fiz 10 com 30', fail(), set, say('Registrei.'))).mustUse).toEqual(['log_workout_set', 'log_workout_set', undefined]);
  });

  describe('[RF-IA-TREINO-003] C04 Valor que falta: "feito" logs the next set as the panel has it (DEC-2952)', () => {
    /** One set logged, and then [text] with the panel in the next one. */
    const after = async (text: string, over: Partial<WorkoutContext>, ...script: Parameters<typeof model.add>) => {
      model.add(call('log_workout_set', { reps: 10, loadKg: 30 }), say('Registrei a série 2.'));
      const first = await sayOnPhone('fiz 10 com 30', phone());
      const before = model.requests.length;
      model.add(...script);
      const { events } = await world.send({ conversationId: conversationOf(first.events), text, sessionContext: phone({ revision: 8, setIndex: 2, ...over }) }, guilherme, ANDROID);
      return { first, events, sent: partsOf(events), mustUse: model.requests.slice(before).map((request) => request.mustUse) };
    };

    it.each(['feito', 'pronto'])('"%s": the set and its values are the ones of the panel, whatever the model fills in, and it is told them', async (text) => {
      const { events, sent, mustUse } = await after(text, { suggestedWeightKg: 32, suggestedReps: 8 }, call('log_workout_set', { setIndex: 1, reps: 10, loadKg: 30 }), say('Registrei a série 3: 8 repetições com 32 kg.'));
      expect(mustUse).toEqual(['log_workout_set', undefined]);
      expect(sent).toMatchObject([{ type: 'session_action', action: 'log_set', titleParams: { n: '3' }, set: { setIndex: 2, reps: 8, weightKg: 32 }, state: 'proposed' }]);
      expect(answered().data).toMatchObject({ set: 3, reps: 8, load: '32 kg', takenFromPanel: ['reps', 'load'] });
      await expectContract(events);
    });

    it('on the web, the set is in the service and has "Desfazer"', async () => {
      await startOnScreen();
      model.add(call('log_workout_set', { reps: 10, loadKg: 30 }), say('Registrei a série 1.'));
      const first = await say1('fiz 10 com 30', panel());
      model.add(call('log_workout_set', { setIndex: 0 }), say('Registrei a série 2: 10 repetições com 30 kg.'));
      const { events } = await world.send({ conversationId: conversationOf(first.events), text: 'feito', sessionContext: panel({ revision: 2, setIndex: 1 }) }, guilherme);
      expect(partsOf(events)).toMatchObject([{ type: 'result_card', title: 'Série 2 registrada', undo: { state: 'available' } }]);
    });

    it('no value on the panel: nothing is logged, and the model is told to ask, instead of saying that it was logged', async () => {
      const { sent, mustUse } = await after('feito', { suggestedReps: undefined, suggestedWeightKg: undefined } as unknown as Partial<WorkoutContext>, call('log_workout_set', { reps: 10, loadKg: 30 }), say('Quantas repetições você fez?'));
      expect({ sent, mustUse }).toEqual({ sent: [], mustUse: ['log_workout_set', undefined] });
      expect(answered().message).toContain('ask only that');
    });

    it.each([['no set left', { setIndex: 4 }]])('%s: the model is not made to log', async (_name, over) => {
      const { sent, mustUse } = await after('feito', over as Partial<WorkoutContext>, say('O que você quer dizer?'));
      expect({ sent, mustUse }).toEqual({ sent: [], mustUse: [undefined] });
    });

    describe('with every set of the exercise done, the phone stays on the last one, without values', () => {
      const done = { setIndex: 3, setCount: 4, suggestedWeightKg: undefined, suggestedReps: undefined } as unknown as Partial<WorkoutContext>;
      const set = { reps: 10, loadKg: 30 };

      it.each([['mais uma', 0], ['fiz 10 com 30', 0], ['mais uma', 3], ['fiz 10 com 30', 3]])('"%s" never replaces it, with %i sets left in the workout, and "sim" adds one', async (text, remainingSets) => {
        const { first, sent } = await after(text, { ...done, remainingSets }, call('log_workout_set', set), say('As séries acabaram. Foi uma a mais?'));
        expect(sent).toEqual([]);
        expect(answered().message).toContain('setIndex 4');
        model.add(call('log_workout_set', { setIndex: 4, ...set }), say('Registrei a série 5.'));
        const { events } = await world.send({ conversationId: conversationOf(first.events), text: 'sim', sessionContext: phone({ revision: 8, ...done, remainingSets }) }, guilherme, ANDROID);
        expect(partsOf(events)).toMatchObject([{ action: 'log_set', set: { setIndex: 4 } }]);
      });

      it('not even when the model names the set, unless the person corrects it', async () => {
        const named = call('log_workout_set', { setIndex: 3, ...set });
        for (const remainingSets of [0, 3]) expect((await after('fiz 10 com 30, bem pesado', { ...done, remainingSets }, named, say('Foi uma a mais?'))).sent).toEqual([]);
        expect((await after('na verdade a última foi 10 com 30', { ...done, remainingSets: 0 }, named, say('Corrigi.'))).sent).toMatchObject([{ set: { setIndex: 3 } }]);
        expect((await after('corrige a última para 10', { ...done, remainingSets: 3 }, named, say('Corrigi.'))).sent).toMatchObject([{ set: { setIndex: 3 } }]);
      });

      it('nor one before the one on the panel, which is done as well', async () => {
        const earlier = call('log_workout_set', { setIndex: 1, ...set });
        expect((await after('fiz 10 com 30, bem pesado', { setIndex: 2, setCount: 4 }, earlier, say('Qual série?'))).sent).toEqual([]);
        expect((await after('a segunda foi 10 com 30', { setIndex: 2, setCount: 4 }, earlier, say('Corrigi.'))).sent).toMatchObject([{ set: { setIndex: 1 } }]);
      });

      it('"feito" is left to the model, and the last set still to do is logged as always', async () => {
        expect((await after('feito', { ...done, remainingSets: 0 }, say('O treino acabou.'))).mustUse).toEqual([undefined]);
        expect((await after('fiz 10 com 30', { setIndex: 3, setCount: 4, remainingSets: 1 }, call('log_workout_set', set), say('Registrei.'))).sent).toMatchObject([{ set: { setIndex: 3 } }]);
        // By time, the panel never has repetitions.
        expect((await after('fiz 30 segundos', { ...done, remainingSets: 1 }, call('log_workout_set', { durationSeconds: 30 }), say('Registrei.'))).sent).toMatchObject([{ set: { setIndex: 3 } }]);
      });

      it('what the app says of the set wins: one by time is done, and one with its repetitions cleared is not (DEC-2952)', async () => {
        const time = call('log_workout_set', { durationSeconds: 30 });
        expect((await after('fiz 30 segundos', { ...done, remainingSets: 1, setDone: true }, time, say('Foi uma a mais?'))).sent).toEqual([]);
        expect((await after('fiz 10 com 30', { ...done, remainingSets: 1, setDone: false }, call('log_workout_set', set), say('Registrei.'))).sent).toMatchObject([{ set: { setIndex: 3 } }]);
        const { sent, mustUse } = await after('feito', { ...done, remainingSets: 1, setDone: false }, call('log_workout_set', {}), say('Quantas repetições?'));
        expect({ sent, mustUse }).toEqual({ sent: [], mustUse: ['log_workout_set', undefined] });
      });
    });

    describe('without a load on the panel', () => {
      const without = (exerciseId: string | undefined, text = 'feito', input: object = {}) =>
        after(text, { ...(exerciseId ? { exerciseId } : {}), suggestedWeightKg: undefined, suggestedReps: 8 } as unknown as Partial<WorkoutContext>, call('log_workout_set', input), say('Pronto.'));

      it('an exercise of repetitions alone logs only them, and nobody is asked', async () => {
        const { sent, mustUse } = await without('pull-up');
        expect(mustUse[0]).toBe('log_workout_set');
        expect(sent).toMatchObject([{ action: 'log_set', set: { setIndex: 2, reps: 8 } }]);
        expect(sent[0]).not.toHaveProperty('set.weightKg');
      });

      it.each([['one with a load', 'barbell-bent-over-row'], ['one that the library does not have', 'gone'], ['one that the phone does not name', undefined]])('%s logs nothing, and only the load is asked', async (_name, exerciseId) => {
        const { sent } = await without(exerciseId);
        expect(sent).toEqual([]);
        expect(answered().message).toContain('ask only that');
      });

      it('with the repetitions said, it is as before', async () => {
        expect((await without('barbell-bent-over-row', 'fiz 9', { reps: 9 })).sent).toMatchObject([{ set: { reps: 9 } }]);
      });

      it('on the web, by what the service has', async () => {
        await startOnScreen();
        await logAll();
        model.add(call('log_workout_set', { exerciseIndex: 1, setIndex: 1 }), say('Registrei.'));
        await say1('registra mais uma barra fixa como antes', panel({ revision: 4, exerciseIndex: 1, setIndex: 1, setCount: 2, suggestedWeightKg: undefined, suggestedReps: 8 } as unknown as Partial<WorkoutContext>));
        expect((await setsOf(1))?.at(-1)).toEqual({ reps: 8, done: true });
      });
    });

    it('"repeti a mesma série" logs the next one, and never corrects the one before', async () => {
      const { sent } = await after('repeti a mesma série', {}, call('log_workout_set', { exerciseIndex: 0, setIndex: 1, reps: 10, loadKg: 30 }), say('Registrei a série 3.'));
      expect(sent).toMatchObject([{ action: 'log_set', set: { setIndex: 2, reps: 10, weightKg: 30 } }]);
    });

    it.each(['stale', 'failed', 'undone'])('after a set that the phone told as %s, "feito" does not start with the tool, and "você registrou?" never says that it is saved', async (state) => {
      model.add(call('log_workout_set', { reps: 10, loadKg: 30 }), say('Registrei a série 2.'), call('log_workout_set', {}), say('Registrei a série 3.'));
      const first = await sayOnPhone('fiz 10 com 30', phone());
      const conversationId = conversationOf(first.events);
      const feito = await world.send({ conversationId, text: 'feito', sessionContext: phone({ revision: 8, setIndex: 2 }) }, guilherme, ANDROID);
      expect(await world.report(feito.events, 'log_set', state, guilherme)).toBe(200);
      const next = async (text: string, ...script: Parameters<typeof model.add>) => {
        const before = model.requests.length;
        model.add(...script);
        const { events } = await world.send({ conversationId, text, sessionContext: phone({ revision: 8, setIndex: 2 }) }, guilherme, ANDROID);
        return { said: JSON.stringify(events.filter(({ type }) => type === 'text.delta')), sent: partsOf(events), first: model.requests[before]?.mustUse };
      };
      const asked = await next('você registrou?', say('Sim, registrei a série 3.'), say('A série 3 não ficou registrada. Quer que eu registre?'));
      expect(asked.sent).toEqual([]);
      expect(asked.said).not.toContain('Sim, registrei');
      expect(asked.said).toContain('não ficou registrada');
      expect((await next('feito', say('Quer que eu registre a série 3?'))).first).toBeUndefined();
    });
  });

  it('without a workout in progress, the model chooses (DIV-2818)', async () => {
    model.add(say('Qual treino?'));
    await say1('fiz 10 com 30');
    expect(model.requests.at(-1)?.mustUse).toBeUndefined();
  });

  it.each([['stale', 'the workout changed'], ['failed', 'the phone could not do it'], ['undone', 'undone']])('what the phone told as %s is kept, and the assistant does not take it for done nor sends it again on its own (DIV-2816)', async (state, told) => {
    const set = call('log_workout_set', { reps: 10, loadKg: 30 });
    model.add(set, say('Registrei a série 2.'));
    const first = await sayOnPhone('fiz 10 com 30', phone());
    expect(await world.report(first.events, 'log_set', state, guilherme)).toBe(200);
    expect((await world.read(conversationOf(first.events), guilherme)).messages.at(-1).parts.at(-1)).toMatchObject({ type: 'session_action', state });
    await expectContract(first.events);

    const next = async (text: string) => {
      model.add(set, say('Não ficou registrada. Quer que eu registre?'));
      return partsOf((await world.send({ conversationId: conversationOf(first.events), text, sessionContext: phone({ revision: 8, setIndex: 2 }) }, guilherme, ANDROID)).events);
    };
    expect(await next('você registrou?')).toEqual([]);
    const history = JSON.stringify((model.requests.at(-1) as { messages: unknown }).messages);
    expect(history).toContain(told);
    expect(history).toContain('it is not logged');
    expect(history).not.toContain('\\"done\\":true');
    expect(await next('registra de novo')).toMatchObject([{ type: 'session_action', action: 'log_set', state: 'proposed' }]);
  });

  it.each(['você registrou?', 'registrou a série?', 'a série ficou salva?'])('"%s", of a set that the phone could not save: nobody reads that it was saved, not even as told before (DIV-2834)', async (text) => {
    model.add(call('log_workout_set', { reps: 10, loadKg: 30 }), say('Registrei a série 2.'));
    const first = await sayOnPhone('fiz 10 com 30', phone());
    await world.report(first.events, 'log_set', 'failed', guilherme);
    model.add(say('Sim, a série ficou salva: 10 repetições com 30 kg.'), say('NOTHING NEW'));
    const { events } = await world.send({ conversationId: conversationOf(first.events), text, sessionContext: phone() }, guilherme, ANDROID);
    expect(JSON.stringify(events)).not.toContain('ficou salva');
    expect(events.at(-1)).toMatchObject({ type: 'message.failed' });
  });

  it('the phone tells only about a conversation of the person, and only what it may say (DIV-2816)', async () => {
    model.add(call('log_workout_set', { reps: 10 }), say('Registrei a série 2.'));
    const { events } = await sayOnPhone('fiz 10', phone());
    expect(await world.report(events, 'log_set', 'stale', PEOPLE.marina.userId)).toBe(200);
    expect(await world.report(events, 'log_set', 'applied', guilherme)).toBe(400);
    expect((await world.read(conversationOf(events), guilherme)).messages.at(-1).parts.at(-1)).toMatchObject({ state: 'proposed' });
  });

  it('the end of the workout asked before is closed too: the app may have said that the workout changed first (DIV-2811)', async () => {
    model.add(call('finish_workout_session'), say('Pronto.'));
    const first = await sayOnPhone('terminei', phone({ remainingSets: 0 }));
    model.add(say('Sua família se chama Silva.'));
    await world.send({ conversationId: conversationOf(first.events), text: 'qual é o nome da minha família?', sessionContext: phone({ revision: 8, remainingSets: 0 }) }, guilherme, ANDROID);
    const history = JSON.stringify((model.requests.at(-1) as { messages: unknown }).messages);
    expect(history).toContain('finish');
    expect(history).toContain('closed');
    expect(history).not.toContain('proposed');
  });

  it('is finished and discarded by the app, after the touch', async () => {
    model.add(call('finish_workout_session'));
    const finish = await sayOnPhone('terminei, salva', phone());
    expect(cardOf(finish.events)).toMatchObject({ details: [{ labelKey: 'assistant.workout.confirm.left', value: '3 séries · 2 exercícios' }] });
    expect(await world.touch(cardOf(finish.events).pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect((await world.read(conversationOf(finish.events), guilherme)).messages[1].parts[1]).toMatchObject({ type: 'session_action', action: 'finish', state: 'proposed', sessionRevision: 7 });
    await expectContract(finish.events);
    model.add(call('discard_workout_session'));
    const discard = await sayOnPhone('descarta', phone());
    await world.touch(cardOf(discard.events).pendingActionId, 'confirm', guilherme);
    expect((await world.read(conversationOf(discard.events), guilherme)).messages[1].parts[1]).toMatchObject({ type: 'session_action', action: 'discard' });
    expect(sentTo('FinishWorkoutSession') + sentTo('DiscardWorkoutSession')).toBe(0);
  });

  it('is finished without asking when nothing is left', async () => {
    model.add(call('finish_workout_session'), say('Pronto.'));
    expect(partsOf((await sayOnPhone('terminei', phone({ remainingSets: 0 }))).events)).toMatchObject([{ type: 'session_action', action: 'finish' }]);
  });
});

describe('pain', () => {
  const notices = async (text: string, context?: WorkoutContext) => {
    model.add(say('Você pode pular o exercício.'));
    return partsOf((await say1(text, context)).events).map(({ messageKey }) => messageKey);
  };

  it('shows the notice to stop, only during the workout, and an emergency comes first', async () => {
    expect(await notices('senti uma dor forte no ombro', panel())).toEqual(['assistant.workout.pain']);
    expect(await notices('fiquei meio tonto', panel())).toEqual(['assistant.workout.pain']);
    expect(await notices('my shoulder hurts', panel())).toEqual(['assistant.workout.pain']);
    expect(await notices('fiz 10 sem dor nenhuma', panel())).toEqual([]);
    expect(await notices('fiz 2 séries', panel())).toEqual([]);
    expect(await notices('sem dor, nem tontura', panel())).toEqual([]);
    expect(await notices('dor no peito', panel())).toEqual(['assistant.safety.emergency']);
    expect(await notices('o que é bom para dor no ombro?')).toEqual([]);
  });

  it.each(['me sinto mal', 'passei mal', 'não estou bem', 'acho que machucou meu ombro', 'fiz 10 sem peso, dor no ombro', 'no, sharp pain in my knee', "I don't feel well", 'pulled my hamstring'])('reads "%s"', async (text) => {
    expect(await notices(text, panel())).toEqual(['assistant.workout.pain']);
  });
});
