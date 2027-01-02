import { describe, expect, it } from 'vitest';
import { instantOf } from '../../src/domain/local-date.ts';
import { streamErrors } from '../contract.ts';
import { cardOf } from '../chat.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const TODAY = '2026-12-08';

type World = Awaited<ReturnType<typeof makeWorld>>;
interface Doc {
  readonly kind: string;
  readonly id: string;
  readonly name?: string;
  readonly memberId?: string | null;
  readonly active?: boolean;
  readonly cycle?: ReadonlyArray<{ readonly workoutId: string | null }>;
  readonly days?: ReadonlyArray<{ readonly weekday: string; readonly workoutId: string | null }>;
  readonly exercises?: ReadonlyArray<{ readonly exerciseId: string; readonly sets: ReadonlyArray<{ readonly loadKg?: number }> }>;
  readonly performedAt?: string;
  readonly durationMinutes?: number;
}

const docsOf = ({ healthCommands }: World, kind: string) => ([...healthCommands.repo.docs.values()] as unknown as Doc[]).filter((doc) => doc.kind === kind);
const activeOf = (world: World, memberId: string) => docsOf(world, 'PLAN').find((plan) => plan.memberId === memberId && plan.active);
const summariesOf = ({ actions }: World) => actions.all.map(({ summary }) => summary);

const makeWorkout = async (world: World, who: keyof typeof PEOPLE, memberId: string, name: string, exerciseIds = ['barbell-bench-press']) => {
  await world.onScreen(PEOPLE[who], 'health', 'CreateWorkout', {
    memberId,
    name,
    estimatedMinutes: 50,
    exercises: exerciseIds.map((exerciseId) => ({ exerciseId, sets: [{ reps: 10, ...(exerciseId === 'push-up' ? {} : { loadKg: 40 }) }], restSeconds: 90 })),
  });
  return docsOf(world, 'WORKOUT').at(-1)?.id ?? '';
};

const makePlan = async (world: World, who: keyof typeof PEOPLE, memberId: string, name: string, model: 'cycle' | 'weekly' = 'cycle') => {
  const [first, second] = [await makeWorkout(world, who, memberId, 'Peito'), await makeWorkout(world, who, memberId, 'Pernas')];
  const plan =
    model === 'cycle'
      ? { name, model, cycle: [first, null, second].map((workoutId) => ({ workoutId })) }
      : { name, model, days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((weekday) => ({ weekday, workoutId: weekday === 'mon' ? first : weekday === 'thu' ? second : null })) };
  await world.onScreen(PEOPLE[who], 'health', 'SetWorkoutPlan', { memberId, plan });
  return { planId: activeOf(world, memberId)?.id ?? '', first, second };
};

const ask = async (world: World, tool: string, args: object, isDirect: boolean) => {
  world.wait(1000);
  world.model.add(call(tool, args), ...(isDirect ? [say('Pronto.')] : []));
  const { events } = await world.send('pedido', guilherme);
  expect(events.flatMap(streamErrors)).toEqual([]);
  const card = cardOf(events);
  expect(card.type).toBe(isDirect ? 'result_card' : 'confirmation');
  return card;
};
const confirm = async (world: World, tool: string, args: object) => {
  const card = await ask(world, tool, args, false);
  expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
  return card;
};
const refused = async (world: World, tool: string, args: object) => {
  world.model.add(call(tool, args), say('Não deu.'));
  await world.send('pedido', guilherme);
  return world.lastAnswers()[0]?.content;
};
const setup = () => makeWorld(new ScriptedModel());

describe('exercises of the family, with the real services', () => {
  const PRESS = { name: 'Supino da garagem', primaryMuscles: ['chest'], secondaryMuscles: ['triceps'], equipment: 'barbell', logType: 'weight_reps' };

  it('are created and changed right away, with what they became', async () => {
    const world = await setup();
    const created = await ask(world, 'create_custom_exercise', PRESS, true);
    const exerciseId = docsOf(world, 'EXERCISE')[0]?.id;
    expect(created).toMatchObject({ domain: 'health', title: 'Supino da garagem', meta: 'Peito · Barra · Carga e repetições', link: { destination: 'health.exercise', entityId: exerciseId } });
    expect(await ask(world, 'update_custom_exercise', { exerciseId, name: 'Supino', equipment: 'machine' }, true)).toMatchObject({ title: 'Supino', meta: 'Peito · Máquina · Carga e repetições' });
    expect(summariesOf(world).at(-1)).toBe('Editar exercício: Supino da garagem → Supino · Peito · Máquina · Carga e repetições');
    expect(await refused(world, 'update_custom_exercise', { exerciseId: 'barbell-bench-press', name: 'Outro' })).toContain('exercise of the library');
    expect(await refused(world, 'update_custom_exercise', { exerciseId })).toContain('Nothing to change');
  });

  it('[RF-SAU-EXERCICIO-003] C01 Criar: fica na biblioteca da família', async () => {
    const world = await setup();
    const name = 'Subida no caixote com mochila';
    const card = await ask(world, 'create_custom_exercise', { name, primaryMuscles: ['quadriceps'], secondaryMuscles: [], equipment: 'other', logType: 'weight_reps' }, true);
    const exerciseId = docsOf(world, 'EXERCISE')[0]?.id ?? '';
    expect(card).toMatchObject({ title: name, link: { destination: 'health.exercise', entityId: exerciseId } });
    expect(await world.onScreenQuery('health', 'GetExercise', { exerciseId })).toMatchObject({ name, origin: 'family', equipment: 'other', logType: 'weight_reps' });
    // Of the whole family: someone else already has it in a workout.
    expect(await makeWorkout(world, 'marina', world.family.marinaId, 'Pernas', [exerciseId])).not.toBe('');
  });

  it('[RF-SAU-EXERCICIO-003] C05 Exercício por tempo: conta para baixo, ou com cronômetro', async () => {
    const world = await setup();
    const create = async (name: string, timerMode: string) => {
      await ask(world, 'create_custom_exercise', { name, primaryMuscles: ['quadriceps'], secondaryMuscles: [], equipment: 'bodyweight', logType: 'duration', timerMode }, true);
      return world.onScreenQuery('health', 'GetExercise', { exerciseId: docsOf(world, 'EXERCISE').find((doc) => doc.name === name)?.id ?? '' });
    };
    expect(await create('Cadeirinha na parede', 'countdown')).toMatchObject({ logType: 'duration', timerMode: 'countdown' });
    expect(await create('Corda no quintal', 'stopwatch')).toMatchObject({ logType: 'duration', timerMode: 'stopwatch' });
  });

  it('[RF-SAU-EXERCICIO-007] C01 Adicionar o vídeo, trocar e tirar, em qualquer exercício e só com um link do YouTube', async () => {
    const world = await setup();
    const exerciseId = 'barbell-bench-press';
    const added = await ask(world, 'set_exercise_video', { exerciseId, url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&si=quem-mandou' }, true);
    expect(added).toMatchObject({ domain: 'health', meta: 'Vídeo da família · https://youtu.be/dQw4w9WgXcQ', link: { destination: 'health.exercise', entityId: exerciseId } });
    expect(docsOf(world, 'VIDEO')).toMatchObject([{ video: { url: 'https://youtu.be/dQw4w9WgXcQ' } }]);
    expect(await refused(world, 'set_exercise_video', { exerciseId, url: 'https://youtu.be/dQw4w9WgXcQ' })).toContain('already the video');
    expect(await refused(world, 'set_exercise_video', { exerciseId, url: 'https://vimeo.com/123' })).toContain('Only a link of a YouTube video');
    await ask(world, 'set_exercise_video', { exerciseId, url: 'https://youtu.be/aaaaaaaaaaa' }, true);
    expect(await ask(world, 'set_exercise_video', { exerciseId, url: null }, true)).toMatchObject({ meta: 'Tirar vídeo' });
    expect(docsOf(world, 'VIDEO')).toMatchObject([{ video: null }]);
    expect(await refused(world, 'set_exercise_video', { exerciseId, url: null })).toContain('no video of the family');
    // The record of actions says what was done and to which exercise, without the link.
    expect(summariesOf(world).flatMap((line) => line?.split(':')[0] ?? [])).toEqual(['Adicionar vídeo', 'Trocar vídeo', 'Tirar vídeo']);
    expect(summariesOf(world).join()).not.toContain('youtu');
  });

  it('[RF-SAU-EXERCICIO-002] C02 Atalho para o histórico: o último registro, o 1RM estimado e o exercício a abrir', async () => {
    const world = await setup();
    const exerciseId = 'barbell-bench-press';
    const memberId = world.family.guilhermeId;
    const lastTime = async (): Promise<unknown> => {
      world.model.add(call('get_exercise', { exerciseId }), call('get_exercise_history', { exerciseId, limit: 1 }), say('Aqui está.'));
      const { events } = await world.send('como foi meu último supino?', guilherme);
      expect(events.flatMap(streamErrors)).toEqual([]);
      expect(events).toContainEqual(expect.objectContaining({ type: 'part.added', part: expect.objectContaining({ kind: 'exercise_guide', link: { destination: 'health.exercise', entityId: exerciseId } }) }));
      return JSON.parse(world.lastAnswers()[0]?.content ?? '').data;
    };
    // Never done: there is no last time to show, and none is made up.
    expect(await lastTime()).toMatchObject({ items: [] });

    const workoutId = await makeWorkout(world, 'guilherme', memberId, 'Peito');
    const finish = (sessionId: string, day: string, loadKg: number) =>
      world.onScreen(PEOPLE.guilherme, 'health', 'FinishWorkoutSession', {
        memberId,
        sessionId,
        workoutId,
        startedAt: `${day}T10:00:00.000Z`,
        finishedAt: `${day}T11:00:00.000Z`,
        exercises: [{ exerciseId, sets: [{ setIndex: 0, reps: 10, loadKg, completedAt: `${day}T10:10:00.000Z` }] }],
      });
    await finish('01JEHNN0000000000000000001', '2026-12-01', 50);
    await finish('01JEHNN0000000000000000002', '2026-12-05', 60);
    // 60 × (1 + 10/30)
    expect(await lastTime()).toMatchObject({ items: [{ sessionId: '01JEHNN0000000000000000002', estimatedOneRepMaxKg: 80, sets: [{ reps: 10, loadKg: 60 }] }] });
  });

  it('are deleted after a touch, saying from how many workouts, of anyone', async () => {
    const world = await setup();
    await world.onScreen(PEOPLE.guilherme, 'health', 'CreateCustomExercise', PRESS);
    const exerciseId = docsOf(world, 'EXERCISE')[0]?.id ?? '';
    expect((await ask(world, 'delete_custom_exercise', { exerciseId }, false)).details).toMatchObject([{ value: 'Ele não está em nenhum treino.' }]);
    await makeWorkout(world, 'marina', world.family.marinaId, 'Peito', [exerciseId, 'push-up']);
    const alone = await makeWorkout(world, 'guilherme', world.family.guilhermeId, 'Só ele', [exerciseId]);
    expect(await refused(world, 'delete_custom_exercise', { exerciseId })).toContain('Só ele');
    await world.onScreen(PEOPLE.guilherme, 'health', 'DeleteWorkout', { workoutId: alone });
    const card = await confirm(world, 'delete_custom_exercise', { exerciseId });
    expect(card).toMatchObject({ titleKey: 'exercises.deleteTitle', titleParams: { name: 'Supino da garagem' }, consequenceKey: 'assistant.confirm.irreversible', details: [{ value: 'Ele sai de 1 treino. As sessões já registradas ficam.' }] });
    expect(docsOf(world, 'EXERCISE')).toEqual([]);
  });
});

describe('the workout plan, with the real services', () => {
  it('loses a day of the cycle after a touch', async () => {
    const world = await setup();
    const { planId } = await makePlan(world, 'guilherme', world.family.guilhermeId, 'ABC');
    expect(await refused(world, 'remove_workout_from_plan', { planId, position: 1 })).toContain('no workout in that day');
    const card = await confirm(world, 'remove_workout_from_plan', { planId, position: 2 });
    expect(card).toMatchObject({ titleKey: 'workouts.removeFromPlanTitle', titleParams: { name: 'Pernas' }, details: [{ value: 'ABC · Dia 3' }, { value: expect.stringContaining('O ciclo fica com 2 dias') }] });
    expect(activeOf(world, world.family.guilhermeId)?.cycle).toHaveLength(2);
    expect(await refused(world, 'remove_workout_from_plan', { planId, position: 0 })).toContain('only workout of the plan');
  });

  it('with one day left says "1 dia" (DIV-224)', async () => {
    const world = await setup();
    const { guilhermeId } = world.family;
    const [first, second] = [await makeWorkout(world, 'guilherme', guilhermeId, 'Peito'), await makeWorkout(world, 'guilherme', guilhermeId, 'Pernas')];
    await world.onScreen(PEOPLE.guilherme, 'health', 'SetWorkoutPlan', { memberId: guilhermeId, plan: { name: 'AB', model: 'cycle', cycle: [{ workoutId: first }, { workoutId: second }] } });
    const planId = activeOf(world, guilhermeId)?.id ?? '';
    expect(await confirm(world, 'remove_workout_from_plan', { planId, position: 1 })).toMatchObject({ details: [{ value: 'AB · Dia 2' }, { value: expect.stringContaining('O ciclo fica com 1 dia e') }] });
    await confirm(world, 'archive_workout_plan', { planId });
    expect(await confirm(world, 'choose_workout_plan', { planId })).toMatchObject({ details: [{ value: 'AB · Ciclo de 1 dia · 1 treino, 0 folgas' }, {}] });
  });

  it('of the week, of someone else, says whose it is', async () => {
    const world = await setup();
    const { marinaId } = world.family;
    const { planId } = await makePlan(world, 'marina', marinaId, 'Semana', 'weekly');
    expect(await refused(world, 'remove_workout_from_plan', { planId, weekday: 'thu' })).toContain('not the active workout plan');
    const card = await confirm(world, 'remove_workout_from_plan', { planId, memberId: marinaId, weekday: 'thu' });
    expect(card).toMatchObject({ target: { memberId: marinaId }, details: [{ value: 'Marina' }, { value: 'Semana · quinta-feira' }, { value: expect.stringContaining('passa a ser folga') }] });
    expect(activeOf(world, marinaId)?.days?.find(({ weekday }) => weekday === 'thu')?.workoutId).toBeNull();
  });

  it('is archived, chosen again and deleted, each after a touch', async () => {
    const world = await setup();
    const { guilhermeId } = world.family;
    const { planId } = await makePlan(world, 'guilherme', guilhermeId, 'ABC');
    expect(await refused(world, 'delete_workout_plan', { planId })).toContain('archived first');
    expect(await confirm(world, 'archive_workout_plan', { planId })).toMatchObject({ titleParams: { name: 'ABC' }, confirmLabelKey: 'workouts.archive', details: [{ value: expect.stringContaining('Os 2 treinos continuam') }] });
    expect(activeOf(world, guilhermeId)).toBeUndefined();
    expect(await confirm(world, 'choose_workout_plan', { planId })).toMatchObject({ titleKey: 'workouts.useThisPlan', details: [{ value: 'ABC · Ciclo de 3 dias · 2 treinos, 1 folga' }, { value: expect.stringContaining('com o histórico') }] });
    expect(activeOf(world, guilhermeId)?.id).toBe(planId);
    expect(await refused(world, 'choose_workout_plan', { planId })).toContain('already follows');
    await confirm(world, 'archive_workout_plan', { planId });
    expect(await confirm(world, 'delete_workout_plan', { planId })).toMatchObject({ titleKey: 'workouts.deleteTitle', consequenceKey: 'assistant.confirm.irreversible' });
    expect(docsOf(world, 'PLAN')).toEqual([]);
    expect(docsOf(world, 'WORKOUT')).toHaveLength(2);
  });

  it('of someone else becomes a copy', async () => {
    const world = await setup();
    const { marinaId, guilhermeId } = world.family;
    const { planId } = await makePlan(world, 'marina', marinaId, 'Semana', 'weekly');
    await world.onScreen(PEOPLE.marina, 'health', 'ArchiveWorkoutPlan', { planId });
    const card = await confirm(world, 'choose_workout_plan', { planId });
    expect((card.details as unknown[])[1]).toMatchObject({ value: expect.stringContaining('sem o histórico de Marina') });
    expect(activeOf(world, guilhermeId)).toMatchObject({ name: 'Semana' });
    expect(activeOf(world, guilhermeId)?.id).not.toBe(planId);
  });
});

describe('workouts, with the real services', () => {
  it('a plan or a workout is copied after a touch, saying what the other person loses', async () => {
    const world = await setup();
    const { marinaId, guilhermeId } = world.family;
    const { planId, first } = await makePlan(world, 'guilherme', guilhermeId, 'ABC');
    const copy = { scope: 'plan', sourceId: planId, sourceMemberId: guilhermeId, targetMemberId: marinaId };
    expect((await confirm(world, 'copy_workout', copy)).details).toMatchObject([{ value: 'Marina' }, { value: expect.stringContaining('A cópia é independente') }]);
    expect(activeOf(world, marinaId)?.name).toBe('ABC');
    const again = await ask(world, 'copy_workout', copy, false);
    expect(again).toMatchObject({ titleParams: { plan: 'ABC' }, confirmLabelKey: 'workouts.copy', target: { memberId: marinaId } });
    expect((again.details as unknown[])[0]).toMatchObject({ value: 'Marina · substitui o plano ativo, que fica guardado' });
    const one = await confirm(world, 'copy_workout', { ...copy, scope: 'workout', sourceId: first });
    expect((one.details as unknown[])[0]).toMatchObject({ value: 'Marina' });
    expect(docsOf(world, 'WORKOUT').filter(({ memberId }) => memberId === marinaId)).toHaveLength(3);
    expect(await refused(world, 'copy_workout', { ...copy, sourceMemberId: marinaId })).toContain('no such workout plan');
  });

  it('one that was done is logged right away, now or at the time that was said', async () => {
    const world = await setup();
    const { guilhermeId, marinaId } = world.family;
    const { first, second } = await makePlan(world, 'guilherme', guilhermeId, 'ABC');
    const card = await ask(world, 'log_workout_session', { workoutId: first, date: TODAY }, true);
    expect(card).toMatchObject({ domain: 'health', title: 'Peito', meta: 'Hoje · 10:30 · 50 min', link: { destination: 'health.workout', entityId: first } });
    expect(card).not.toHaveProperty('undoUntil');
    expect(await ask(world, 'log_workout_session', { workoutId: second, date: '2026-12-07', time: '07:05', durationMinutes: 35 }, true)).toMatchObject({ meta: 'Ontem · 07:05 · 35 min' });
    expect(docsOf(world, 'SESSION').map(({ performedAt, durationMinutes }) => [performedAt?.slice(0, 16), durationMinutes])).toEqual([
      ['2026-12-08T13:30', 50],
      ['2026-12-07T10:05', 35],
    ]);
    expect(summariesOf(world).at(-1)).toBe('Registrar treino feito: Pernas · 7 de dezembro');
    expect(await refused(world, 'log_workout_session', { workoutId: first, date: TODAY, time: '23:00' })).toContain('not happened yet');
    expect(await refused(world, 'log_workout_session', { workoutId: first, date: TODAY, memberId: marinaId })).toContain('someone else');
  });

  it('the time of the day is of where the person is, also around a change of clock', () => {
    expect(instantOf('2026-12-07', '07:05', 'America/Sao_Paulo').toISOString()).toBe('2026-12-07T10:05:00.000Z');
    expect(instantOf('2026-11-01', '00:30', 'America/New_York').toISOString()).toBe('2026-11-01T04:30:00.000Z');
    expect(instantOf('2026-11-01', '03:30', 'America/New_York').toISOString()).toBe('2026-11-01T08:30:00.000Z');
    expect(instantOf('2026-03-08', '03:30', 'America/New_York').toISOString()).toBe('2026-03-08T07:30:00.000Z');
  });
});

describe('a workout told by the person, with the real services', () => {
  const PRESS = { exerciseId: 'barbell-bench-press', sets: [{ reps: 8, loadKg: 80 }, { reps: 8, loadKg: 80 }] };
  const DIPS = { exerciseId: 'push-up', sets: [{ reps: 12 }], restSeconds: 60 };

  it('is created right away, with its exercises on the card and no load in the record', async () => {
    const world = await setup();
    const card = await ask(world, 'create_workout', { name: 'Treino B', exercises: [PRESS, DIPS] }, true);
    expect(card).toMatchObject({ title: 'Treino B', meta: 'Supino reto com barra · 2 × 8 · 80 kg · 90 s; Flexão de braços · 1 × 12 · 60 s', link: { destination: 'health.workout', entityId: docsOf(world, 'WORKOUT')[0]?.id } });
    expect(summariesOf(world).at(-1)).toBe('Novo treino: Treino B');
    expect(await refused(world, 'create_workout', { name: 'C', exercises: [{ ...PRESS, sets: [{ loadKg: 80 }] }] })).toContain('needs reps');
    expect(await refused(world, 'create_workout', { name: 'C', exercises: [PRESS], placement: { cycle: 'end' } })).toContain('no active workout plan');
  });

  it('says how many sets there are, also when they differ', async () => {
    const world = await setup();
    const exercise = { ...PRESS, sets: [13, 9, 11, 11].map((reps) => ({ reps, loadKg: 40 })) };
    expect(await ask(world, 'create_workout', { name: 'Treino B', exercises: [exercise] }, true)).toMatchObject({ meta: 'Supino reto com barra · 4 × 13, 9, 11, 11 · 40 kg · 90 s' });
  });

  it('shows the load in the unit of the person, and keeps it in kg', async () => {
    const world = await setup();
    await world.onScreen(PEOPLE.guilherme, 'family', 'UpdateMyPreferences', { familyId: undefined, units: { value: { bodyWeight: 'lb', bodyMeasures: 'in', trainingLoad: 'lb', food: 'us' }, updatedAt: '2026-12-08T12:00:00.000Z' } });
    const exercise = { ...PRESS, sets: [{ reps: 8, loadKg: 61.23 }] };
    expect(await ask(world, 'create_workout', { name: 'Treino B', exercises: [exercise] }, true)).toMatchObject({ meta: 'Supino reto com barra · 1 × 8 · 135 lb · 90 s' });
    const [workout] = docsOf(world, 'WORKOUT');
    expect(workout?.exercises?.[0]?.sets).toEqual([{ reps: 8, loadKg: 61.23 }]);
    const heavier = { ...exercise, sets: [{ reps: 8, loadKg: 63.5 }] };
    expect(await ask(world, 'update_workout', { workoutId: workout?.id, name: 'Treino B', exercises: [heavier] }, true)).toMatchObject({ meta: '− Supino reto com barra · 1 × 8 · 135 lb · 90 s; + Supino reto com barra · 1 × 8 · 140 lb · 90 s' });
  });

  it('takes its place in the active plan, saying which workout leaves that day', async () => {
    const world = await setup();
    const { guilhermeId } = world.family;
    await makePlan(world, 'guilherme', guilhermeId, 'Semana', 'weekly');
    expect(await refused(world, 'create_workout', { name: 'C', exercises: [PRESS], placement: { cycle: 'end' } })).toContain('say which one');
    const card = await ask(world, 'create_workout', { name: 'Ombros', exercises: [DIPS], placement: { weekday: 'mon' } }, true);
    expect(card.meta).toMatch(/^Semana: segunda-feira \(Peito →\) · Flexão/);
    expect(activeOf(world, guilhermeId)?.days?.[0]?.workoutId).toBe(docsOf(world, 'WORKOUT').find(({ name }) => name === 'Ombros')?.id);
  });

  it('is changed right away, with what comes in and what goes out', async () => {
    const world = await setup();
    const { marinaId } = world.family;
    const workoutId = await makeWorkout(world, 'marina', marinaId, 'Peito', ['barbell-bench-press', 'push-up']);
    const kept = { exerciseId: 'push-up', sets: [{ reps: 10 }], restSeconds: 90 };
    const card = await ask(world, 'update_workout', { workoutId, name: 'Peito', exercises: [PRESS, kept] }, true);
    expect(card).toMatchObject({ title: 'Peito', target: { memberId: marinaId }, meta: '− Supino reto com barra · 1 × 10 · 40 kg · 90 s; + Supino reto com barra · 2 × 8 · 80 kg · 90 s' });
    expect(await refused(world, 'update_workout', { workoutId, name: 'Peito', exercises: [PRESS, kept] })).toContain('Nothing changes');
    expect((await ask(world, 'update_workout', { workoutId, name: 'Força', exercises: [kept, PRESS] }, true)).meta).toBe('Peito → Força · Flexão de braços, Supino reto com barra');
    expect(docsOf(world, 'WORKOUT')[0]?.exercises?.map(({ exerciseId }) => exerciseId)).toEqual(['push-up', 'barbell-bench-press']);
    // One of two equal ones that leaves is a change too.
    expect((await ask(world, 'update_workout', { workoutId, name: 'Força', exercises: [kept, PRESS, kept] }, true)).meta).toMatch(/^\+ Flexão de braços[^+−]*$/);
    expect((await ask(world, 'update_workout', { workoutId, name: 'Força', exercises: [kept, PRESS] }, true)).meta).toMatch(/^− Flexão de braços[^+−]*$/);
  });

  it('[RF-SAU-TREINO-004] is renamed by its name alone: the exercises, the sets, the notes and the time stay (DIV-2872)', async () => {
    const world = await setup();
    const grouped = { supersetGroup: 1, restSeconds: 45, note: 'Devagar' };
    const exercises = [{ ...PRESS, ...grouped }, { exerciseId: 'push-up', sets: [{ reps: 10 }, { reps: 8 }], ...grouped }];
    await ask(world, 'create_workout', { name: 'Treino B', estimatedMinutes: 52, exercises }, true);
    const before = docsOf(world, 'WORKOUT')[0];
    const card = await ask(world, 'update_workout', { workoutId: before?.id, name: 'Treino de costas' }, true);
    expect(card).toMatchObject({ title: 'Treino de costas', meta: 'Treino B → Treino de costas' });
    const after = docsOf(world, 'WORKOUT')[0];
    expect(after).toMatchObject({ name: 'Treino de costas', estimatedMinutes: 52 });
    expect(after?.exercises).toEqual(before?.exercises);
    expect(await refused(world, 'update_workout', { workoutId: before?.id, name: 'Treino de costas' })).toContain('Nothing changes');
  });

  it('[RF-SAU-TREINO-004] is renamed with the right id after one that is not of a workout, and not at a third try (DIV-2955)', async () => {
    const world = await setup();
    await ask(world, 'create_workout', { name: 'Treino B', exercises: [PRESS] }, true);
    const workoutId = docsOf(world, 'WORKOUT')[0]?.id;
    const rename = (id: unknown) => call('update_workout', { workoutId: id, name: 'Treino de costas' });
    world.model.add(rename('wed'), rename('plan'), rename(workoutId), say('Não consegui renomear.'));
    await world.send('renomeia o treino B para Treino de costas', guilherme);
    expect(world.lastAnswers()[0]?.content).toContain('refused');
    expect(docsOf(world, 'WORKOUT')[0]?.name).toBe('Treino B');
    world.wait(1000);
    world.model.add(rename('wed'), rename(workoutId), say('O treino B agora se chama Treino de costas.'));
    await world.send('renomeia o treino B para Treino de costas', guilherme);
    expect(docsOf(world, 'WORKOUT')[0]?.name).toBe('Treino de costas');
  });

  it.each([[0, 1], [1, 0]])('keeps the new name and the new list asked for in the same step, in any order (%i, %i)', async (one, other) => {
    const world = await setup();
    await ask(world, 'create_workout', { name: 'Treino B', exercises: [PRESS] }, true);
    const workoutId = docsOf(world, 'WORKOUT')[0]?.id;
    const inputs = [{ workoutId, name: 'Costas' }, { workoutId, name: 'Treino B', exercises: [PRESS, DIPS] }];
    const rest = [{ workoutId, name: 'Costas', exercises: [PRESS, DIPS] }, { workoutId, name: 'Costas' }][one] as object;
    world.model.add({ calls: [['update_workout', inputs[one] as object], ['update_workout', inputs[other] as object]] }, { calls: [['update_workout', rest]] }, { deltas: ['Mudei o nome e a lista.'] });
    world.wait(1000);
    await world.send('muda o nome para Costas e põe flexão', guilherme);
    expect(JSON.stringify(world.model.requests.at(-2))).toContain('would undo each other');
    expect(docsOf(world, 'WORKOUT')[0]).toMatchObject({ name: 'Costas', exercises: [{ exerciseId: 'barbell-bench-press' }, { exerciseId: 'push-up' }] });
  });

  it('goes in a new plan, which says the one it replaces, and in one that changes', async () => {
    const world = await setup();
    const { guilhermeId, marinaId } = world.family;
    const { first, second } = await makePlan(world, 'guilherme', guilhermeId, 'ABC');
    const cycle = (...ids: ReadonlyArray<string | null>) => ids.map((workoutId) => ({ workoutId }));
    const created = await ask(world, 'set_workout_plan', { plan: { name: 'Dupla', model: 'cycle', cycle: cycle(second, first) } }, true);
    expect(created).toMatchObject({ title: 'Dupla', meta: expect.stringMatching(/^ABC → Dupla · Ciclo de 2 dias.* · Dia 1: Pernas, Dia 2: Peito$/), link: { destination: 'health.plan', entityId: guilhermeId } });
    const planId = activeOf(world, guilhermeId)?.id;
    await ask(world, 'set_workout_plan', { planId, plan: { name: 'Dupla', model: 'cycle', cycle: cycle(second, null, first) } }, true);
    expect(activeOf(world, guilhermeId)).toMatchObject({ id: planId, cycle: cycle(second, null, first) });
    expect(summariesOf(world).slice(-2)).toEqual(['Criar plano de treino: Dupla', 'Plano de treino ativo: Dupla']);
    expect(await refused(world, 'set_workout_plan', { memberId: marinaId, plan: { name: 'X', model: 'cycle', cycle: cycle(first) } })).toContain('same person');
    expect(await refused(world, 'set_workout_plan', { plan: { name: 'X', model: 'weekly', cycle: cycle(first) } })).toContain('takes \\"days\\"');
  });
});
