// The acceptance cases of health (module 03) that the assistant takes part in, over the real services.
import { beforeEach, describe, expect, it } from 'vitest';
import type { MessagePart } from '../../src/domain/conversation.ts';
import type { WorkoutContext } from '../../src/domain/workout.ts';
import { streamErrors } from '../contract.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const HOUR = 60 * 60_000;
const TODAY = '2026-12-08'; // a Tuesday
const ROW = 'barbell-bent-over-row';
const PRESS = 'barbell-bench-press';

type Json = Record<string, unknown>;
type Person = keyof typeof PEOPLE;

let world: Awaited<ReturnType<typeof makeWorld>>;
let me: string;
beforeEach(async () => {
  world = await makeWorld(new ScriptedModel());
  me = world.family.guilhermeId;
});

const onScreen = <T = Json>(name: string, body: object, who: Person = 'guilherme') => world.onScreen<T>(PEOPLE[who], 'health', name, body);
const read = (name: string, params: Readonly<Record<string, string>>) => world.onScreenQuery('health', name, params) as Promise<Json>;
const stored = async (kind: 'WORKOUT' | 'PLAN' | 'SESSION' | 'GOAL' | 'ENTRY', memberId = me) =>
  (await world.healthCommands.repo.list(world.family.familyId, kind, memberId)) as unknown as Array<Json & { readonly id: string }>;

/** One request to the assistant, whose model makes one call: what the person sees, and what the model reads. */
const ask = async (tool: string, args: object = {}, sessionContext?: WorkoutContext, who: Person = 'guilherme') => {
  world.wait(1000);
  world.model.add(call(tool, args), say('Pronto.'));
  const { events } = await world.send({ text: 'pedido', ...(sessionContext ? { sessionContext } : {}) }, PEOPLE[who].userId);
  expect(events.flatMap(streamErrors)).toEqual([]);
  const parts: MessagePart[] = events.flatMap((event) => (event.type === 'part.added' ? [event.part] : []));
  const answer = world.lastAnswers()[0]?.content;
  return { card: parts[0] as (MessagePart & Json) | undefined, data: (answer ? JSON.parse(answer).data : undefined) as Json };
};
/** The same, for what is only done after a touch on the card. */
const confirm = async (tool: string, args: object) => {
  world.wait(1000);
  world.model.add(call(tool, args));
  const { events } = await world.send('pedido', PEOPLE.guilherme.userId);
  const card = events.flatMap((event) => (event.type === 'part.added' ? [event.part] : []))[0] as (MessagePart & Json) | undefined;
  expect(card?.type).toBe('confirmation');
  return { card, touch: async () => expect(await world.touch(String(card?.pendingActionId), 'confirm', PEOPLE.guilherme.userId)).toBe('confirmed') };
};

const asked = (exerciseId: string, reps: readonly number[], loadKg?: number, restSeconds = 60) => ({ exerciseId, sets: reps.map((each) => ({ reps: each, ...(loadKg ? { loadKg } : {}) })), restSeconds });
const makeWorkout = async (name: string, exercises: readonly object[] = [asked(ROW, [10, 10], 30), asked('pull-up', [8])], memberId = me): Promise<string> => {
  await onScreen('CreateWorkout', { memberId, name, exercises });
  return (await stored('WORKOUT', memberId)).find((workout) => workout.name === name)?.id ?? '';
};
const makeGoal = async (over: object = {}) => (await onScreen<{ goalId: string }>('CreateGoal', { memberId: me, type: 'body_weight', measureId: 'body-weight', unit: 'kg', initialValue: 86, targetValue: 78, ...over })).goalId;
const weigh = (value: number, date = TODAY, memberId = me) => onScreen<{ entryId: string }>('RecordProgress', { memberId, measureId: 'body-weight', value, date });
const finished = (sessionId: string, workoutId: string, day: string, exercises: readonly object[]) =>
  onScreen('FinishWorkoutSession', { memberId: me, sessionId, workoutId, startedAt: `${day}T10:00:00.000Z`, finishedAt: `${day}T11:00:00.000Z`, exercises });
const doneSet = (day: string, reps: number, loadKg: number) => ({ setIndex: 0, reps, loadKg, completedAt: `${day}T10:10:00.000Z` });

/** What the panel of the workout shows, and the app sends with each request. */
const panel = (over: Partial<WorkoutContext> = {}): WorkoutContext => ({
  sessionId: `session-of-${me}`,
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

describe('a workout in progress', () => {
  const start = (workoutId: string, memberId = me) => onScreen('StartWorkoutSession', { memberId, sessionId: `session-of-${memberId}`, workoutId });

  it('[RF-SAU-EXECUCAO-001] C04 Já há uma sessão em andamento: nenhuma outra começa, e a resposta oferece continuar ou descartar', async () => {
    const [first, second] = [await makeWorkout('Puxar 1'), await makeWorkout('Empurrar 1')];
    await start(first);
    await ask('start_workout_session', { workoutId: second });
    const answer = world.lastAnswers()[0]?.content ?? '';
    expect(answer).toContain('already in progress');
    expect(answer).toContain('Puxar 1');
    expect(answer).toMatch(/discard/i);
    expect(await stored('SESSION')).toMatchObject([{ status: 'in_progress', workoutId: first }]);
  });

  it('[RF-SAU-EXECUCAO-002] C02 Registrar com um toque: a série 1 fica feita com os valores do painel, e a 2 é a próxima', async () => {
    await start(await makeWorkout('Puxar 1', [asked(ROW, [12, 12], 14), asked('pull-up', [8])]));
    const { card } = await ask('log_workout_set', {}, panel({ suggestedWeightKg: 14, suggestedReps: 12 }));
    expect(card).toMatchObject({ type: 'result_card', title: 'Série 1 registrada', meta: 'Remada curvada com barra · 14 kg × 12' });
    expect((await ask('get_active_workout_session', {}, panel({ revision: 2, setIndex: 1 }))).data).toMatchObject({ session: { exercises: [{ setsDone: 1, setsLeft: 1 }, { setsDone: 0, setsLeft: 1 }] } });
  });

  it('[RF-SAU-EXECUCAO-003] C03 O treino não muda sozinho: a série acrescentada fica só na sessão', async () => {
    const workoutId = await makeWorkout('Puxar 1', [asked(ROW, [10], 30)]);
    const before = await stored('WORKOUT');
    await start(workoutId);
    await ask('log_workout_set', { reps: 10, loadKg: 30 }, panel({ setCount: 1 }));
    await ask('log_workout_set', { exerciseIndex: 0, setIndex: 1, reps: 8, loadKg: 30 }, panel({ revision: 2, setCount: 1 }));
    const [session] = await stored('SESSION');
    expect((session?.exercises as Json[])[0]?.sets).toHaveLength(2);
    expect(await stored('WORKOUT')).toEqual(before);
  });

  it('[RF-SAU-EXECUCAO-004] C01 Descanso automático: a série registrada leva o descanso do exercício ao painel', async () => {
    await start(await makeWorkout('Puxar 1'));
    await ask('log_workout_set', { reps: 10 }, panel());
    // The rest is counted by the panel, from the set that was just done and the seconds the exercise asks for.
    const [session] = await stored('SESSION');
    expect(session?.exercises).toMatchObject([{ restSeconds: 60, sets: [{ completedAt: expect.any(String) }, { setIndex: 1 }] }, {}]);
    expect(world.model.requests[0]?.context).toContain('rest timer');
  });

  it('[RF-SAU-EXECUCAO-006] C01 Nota do exercício: a nota da última vez é lida no histórico do exercício', async () => {
    const workoutId = await makeWorkout('Puxar 1');
    await finished('01JEHNN0000000000000000001', workoutId, '2026-12-05', [{ exerciseId: ROW, note: 'banco no furo 3', sets: [doneSet('2026-12-05', 10, 30)] }]);
    expect((await ask('get_exercise_history', { exerciseId: ROW, limit: 1 })).data).toMatchObject({ items: [{ note: 'banco no furo 3' }] });
  });

  it('[RF-SAU-EXECUCAO-008] C01 Salvar: a sessão fica concluída e o plano passa ao dia seguinte', async () => {
    const [first, second] = [await makeWorkout('Puxar 1', [asked(ROW, [10], 30)]), await makeWorkout('Empurrar 1')];
    await onScreen('SetWorkoutPlan', { memberId: me, plan: { name: 'Força', model: 'cycle', cycle: [{ workoutId: first }, { workoutId: second }] } });
    await start(first);
    await onScreen('LogWorkoutSet', { sessionId: `session-of-${me}`, exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    const { card } = await ask('finish_workout_session', {}, panel({ revision: 2 }));
    expect(card).toMatchObject({ kind: 'workout_summary', title: 'Puxar 1' });
    expect(await stored('SESSION')).toMatchObject([{ status: 'completed' }]);
    expect((await ask('get_workout_plan')).data).toMatchObject({ next: { workoutId: second } });
  });

  it('[RF-SAU-EXECUCAO-009] C01 App fechado: a sessão continua de onde parou, com as séries feitas', async () => {
    await start(await makeWorkout('Puxar 1'));
    await ask('log_workout_set', { reps: 10, loadKg: 30 }, panel());
    world.wait(HOUR);
    // Opened again, the app has nothing on the screen yet: no panel goes with the request.
    expect((await ask('get_active_workout_session')).data).toMatchObject({ session: { exercises: [{ setsDone: 1, setsLeft: 1 }, { setsDone: 0, setsLeft: 1 }] } });
  });

  it('[RF-SAU-EXECUCAO-010] C01 Responsável conduz: a sessão é do dependente, com quem a registrou', async () => {
    const { liaId } = world.family;
    const workoutId = await makeWorkout('Natação seca', undefined, liaId);
    await ask('start_workout_session', { memberId: liaId, workoutId });
    expect(await stored('SESSION')).toEqual([]);
    expect(await stored('SESSION', liaId)).toMatchObject([{ status: 'in_progress', workoutName: 'Natação seca', memberId: liaId, recordedBy: me }]);
  });
});

describe('exercises', () => {
  const PULL = { name: 'Barra com remada', primaryMuscles: ['back'], secondaryMuscles: [], equipment: 'other', logType: 'reps' };

  it('[RF-SAU-EXERCICIO-001] C01 Buscar por nome: os que começam com o texto antes dos que só o têm no meio, também os da família', async () => {
    await onScreen('CreateCustomExercise', PULL);
    const names: string[] = [];
    for (let nextToken: unknown = undefined; nextToken !== null; ) {
      const { data } = await ask('search_exercises', { text: 'remada', limit: 50, ...(nextToken ? { nextToken } : {}) });
      names.push(...(data.items as Array<{ name: string }>).map(({ name }) => name));
      nextToken = data.nextToken ?? null;
    }
    const starts = names.map((name) => name.toLowerCase().startsWith('remada'));
    expect(starts.filter(Boolean).length).toBeGreaterThan(1);
    expect(names).toContain('Barra com remada');
    expect(names.indexOf('Barra com remada')).toBeGreaterThan(starts.lastIndexOf(true));
  });

  it('[RF-SAU-EXERCICIO-001] one search of the essential exercises is enough for a plan of the whole gym (DEC-2537)', async () => {
    const answer = JSON.stringify((await ask('search_exercises', { curated: true })).data);
    for (const id of ['barbell-bench-press', 'seated-cable-row', 'leg-press-45', 'lying-leg-curl', 'overhead-press', 'triceps-rope-pushdown']) expect(answer).toContain(`"${id}"`);
    expect(answer).not.toContain('Alongamento');
    // It goes again with each call of the request, which has 40 thousand tokens.
    expect(answer.length).toBeLessThan(16_000);
  });

  it('[RF-SAU-EXERCICIO-005] C03 Histórico de outro membro: o adulto vê o de Marina, e a dependente com conta vê só o próprio', async () => {
    const { marinaId, liaId } = world.family;
    for (const [index, memberId] of [marinaId, liaId].entries()) {
      const workoutId = await makeWorkout('Puxar 1', undefined, memberId);
      await onScreen('FinishWorkoutSession', { memberId, sessionId: `01JEHNN000000000000000000${index + 1}`, workoutId, startedAt: '2026-12-05T10:00:00.000Z', finishedAt: '2026-12-05T11:00:00.000Z', exercises: [{ exerciseId: ROW, sets: [doneSet('2026-12-05', 10, 20 + index)] }] });
    }
    expect((await ask('get_exercise_history', { memberId: marinaId, exerciseId: ROW })).data).toMatchObject({ items: [{ sets: [{ loadKg: 20 }] }] });
    expect((await ask('get_exercise_history', { exerciseId: ROW }, undefined, 'lia')).data).toMatchObject({ items: [{ sets: [{ loadKg: 21 }] }] });
    expect((await ask('get_exercise_history', { memberId: marinaId, exerciseId: ROW }, undefined, 'lia')).data).toBeUndefined();
    expect(world.lastAnswers()[0]?.content).toContain('"error":"denied"');
  });

  it('[RF-SAU-EXERCICIO-004] C01 Editar: os treinos mostram o nome novo, e a sessão feita mantém o antigo', async () => {
    await onScreen('CreateCustomExercise', PULL);
    const exerciseId = String(((await ask('search_exercises', { text: 'Barra com remada' })).data.items as Json[])[0]?.exerciseId);
    const workoutId = await makeWorkout('Puxar 1', [asked(exerciseId, [8])]);
    await finished('01JEHNN0000000000000000001', workoutId, '2026-12-05', [{ exerciseId, sets: [{ setIndex: 0, reps: 8, completedAt: '2026-12-05T10:10:00.000Z' }] }]);
    await ask('update_custom_exercise', { exerciseId, name: 'Remada na barra' });
    expect((await ask('get_workout', { workoutId })).data).toMatchObject({ exercises: [{ exerciseName: 'Remada na barra' }] });
    expect(await stored('SESSION')).toMatchObject([{ exercises: [{ exerciseName: 'Barra com remada' }] }]);
  });
});

describe('goals', () => {
  it('[RF-SAU-OBJETIVO-001] C03 Outro adulto: vê os objetivos de Marina, e não os próprios', async () => {
    const { marinaId } = world.family;
    await makeGoal();
    const goalId = await makeGoal({ memberId: marinaId, initialValue: 70, targetValue: 65 });
    const items = (await ask('list_goals', { memberId: marinaId })).data.items as Json[];
    expect(items).toMatchObject([{ goalId, targetValue: 65 }]);
  });

  it('[RF-SAU-OBJETIVO-002] C01 Objetivo de peso: fica ativo, e o valor atual é o primeiro registro, de hoje', async () => {
    await ask('create_goal', { type: 'body_weight', unit: 'kg', initialValue: 86, targetValue: 78, deadline: '2027-06-30' });
    expect(await stored('GOAL')).toMatchObject([{ status: 'active', initialValue: 86, targetValue: 78, deadline: '2027-06-30' }]);
    expect(await stored('ENTRY')).toMatchObject([{ value: 86, date: TODAY, source: 'goal_initial' }]);
  });

  it('[RF-SAU-OBJETIVO-003] C01 Andamento: o valor atual, o alvo, 45% concluído e o que falta', async () => {
    const goalId = await makeGoal();
    await weigh(82.4);
    const { data } = await ask('get_goal', { goalId });
    expect(data).toMatchObject({ currentValue: 82.4, targetValue: 78, percentComplete: 45, remaining: 4.4 });
  });

  it('[RF-SAU-OBJETIVO-004] C01 Alterar alvo: o andamento é refeito com o alvo novo, e o histórico não muda', async () => {
    const goalId = await makeGoal();
    await weigh(82.4);
    const before = await stored('ENTRY');
    await ask('update_goal', { goalId, targetValue: 80 });
    // (86 - 82,4) / (86 - 80)
    expect((await ask('get_goal', { goalId })).data).toMatchObject({ targetValue: 80, percentComplete: 60, remaining: 2.4 });
    expect(await stored('ENTRY')).toEqual(before);
  });

  it('[RF-SAU-OBJETIVO-005] C01 Alvo atingido: diz que chegou, e o objetivo só conclui a pedido', async () => {
    const goalId = await makeGoal();
    await ask('record_progress', { measureId: 'body-weight', value: 78 });
    expect((await ask('get_goal', { goalId })).data).toMatchObject({ targetReached: true, status: 'active' });
    expect((await ask('update_goal', { goalId, status: 'completed' })).card).toMatchObject({ meta: expect.stringMatching(/^Concluído/) });
    expect(await stored('GOAL')).toMatchObject([{ status: 'completed' }]);
  });

  it('[RF-SAU-OBJETIVO-006] C01 Objetivo sem registros além do inicial: sai com o registro de partida, depois da confirmação simples', async () => {
    const { card, touch } = await confirm('delete_goal', { goalId: await makeGoal() });
    expect(card).toMatchObject({ level: 'simple' });
    expect(await stored('GOAL')).toHaveLength(1);
    await touch();
    expect([await stored('GOAL'), await stored('ENTRY')]).toEqual([[], []]);
  });

  it('[RF-SAU-OBJETIVO-007] C01 Responsável cria o objetivo: é do dependente, sem aprovação', async () => {
    const { liaId } = world.family;
    const { card } = await ask('create_goal', { memberId: liaId, type: 'body_weight', unit: 'kg', initialValue: 54, targetValue: 56, title: 'Ganhar massa' });
    expect(card).toMatchObject({ type: 'result_card', title: 'Ganhar massa', target: { memberId: liaId, displayName: 'Lia' } });
    expect(await stored('GOAL', liaId)).toMatchObject([{ status: 'active', targetValue: 56 }]);
    expect(await stored('GOAL')).toEqual([]);
  });
});

describe('progress', () => {
  it('[RF-SAU-PROGRESSO-001] C01 Registro válido: fica salvo, e o andamento do objetivo é refeito', async () => {
    const goalId = await makeGoal();
    await weigh(82.8);
    expect((await ask('get_goal', { goalId })).data).toMatchObject({ currentValue: 82.8, percentComplete: 40 });
    await ask('record_progress', { measureId: 'body-weight', value: 82.4, date: TODAY });
    expect((await ask('get_goal', { goalId })).data).toMatchObject({ currentValue: 82.4, percentComplete: 45 });
  });

  it('[RF-SAU-PROGRESSO-002] C01 Gráfico: os valores em ordem de data, com o último em destaque e o alvo', async () => {
    await makeGoal();
    const values = [85.5, 85, 84.6, 84, 83.5, 83.1, 82.8];
    // Written out of order: the date is what counts.
    for (const index of [3, 0, 6, 1, 5, 2, 4]) await weigh(values[index] as number, `2026-11-${20 + index}`);
    await weigh(82.4);
    const { card, data } = await ask('get_progress_history', { goalId: (await stored('GOAL'))[0]?.id });
    expect(data).toMatchObject({ targetValue: 78 });
    expect(card).toMatchObject({ kind: 'measure_trend', stats: [{ labelKey: 'assistant.view.stat.latest', value: '82,4 kg' }, {}] });
    expect((card?.series as Array<{ value: number }>).map(({ value }) => value)).toEqual([...values, 82.4]);
  });

  it('[RF-SAU-PROGRESSO-003] C01 Correção: o histórico e o valor atual são refeitos', async () => {
    const goalId = await makeGoal();
    const { entryId } = await weigh(28.4);
    const { card } = await ask('update_progress_entry', { entryId, measureId: 'body-weight', entryDate: TODAY, value: 82.4 });
    expect(card).toMatchObject({ meta: '82,4 kg · Hoje' });
    expect((await ask('get_goal', { goalId })).data).toMatchObject({ currentValue: 82.4, percentComplete: 45 });
    expect((await stored('ENTRY')).map(({ value }) => value).toSorted()).toEqual([82.4, 86]);
  });

  it('[RF-SAU-PROGRESSO-004] C01 Exclusão confirmada: o registro sai depois do toque, e o valor atual volta ao anterior', async () => {
    const goalId = await makeGoal();
    const { entryId } = await weigh(82.4);
    const { touch } = await confirm('delete_progress_entry', { entryId, measureId: 'body-weight', entryDate: TODAY });
    expect(await stored('ENTRY')).toHaveLength(2);
    await touch();
    expect((await ask('get_goal', { goalId })).data).toMatchObject({ currentValue: 86, percentComplete: 0 });
  });

  it('[RF-SAU-PROGRESSO-005] C01 Registro só no histórico: sem objetivo, o peso fica no histórico e nenhum objetivo é criado', async () => {
    expect((await ask('record_progress', { measureId: 'body-weight', value: 77.4 })).card).toMatchObject({ title: 'Peso', meta: '77,4 kg · Hoje' });
    expect((await ask('get_progress_history', { measureId: 'body-weight' })).data).toMatchObject({ items: [{ value: 77.4, isGoalInitial: false }], targetValue: null });
    expect(await stored('GOAL')).toEqual([]);
  });

  it('[RF-SAU-PROGRESSO-006] C01 Responsável registra: é do dependente, com quem registrou', async () => {
    const { liaId } = world.family;
    const goalId = await makeGoal({ memberId: liaId, initialValue: 54, targetValue: 56 });
    await ask('record_progress', { memberId: liaId, measureId: 'body-weight', value: 54.2 });
    expect((await ask('get_goal', { goalId })).data).toMatchObject({ currentValue: 54.2 });
    expect((await read('GetProgressHistory', { memberId: liaId, measureId: 'body-weight' })).items).toContainEqual(expect.objectContaining({ value: 54.2, createdBy: me }));
  });

  const MEASURES = [
    { measureId: 'skinfold-chest', value: 12 },
    { measureId: 'skinfold-abdominal', value: 22.5 },
    { measureId: 'skinfold-thigh', value: 15 },
  ];
  const assess = () => confirm('record_body_assessment', { protocolId: 'jackson-pollock-3-male', date: TODAY, measures: MEASURES });

  it('[RF-SAU-PROGRESSO-007] C01 Avaliação de 3 dobras: três registros de hoje, ligados à avaliação', async () => {
    const { card, touch } = await assess();
    expect(card?.details).toMatchObject([{ value: '3 dobras (Jackson e Pollock, homens)' }, { value: 'Peitoral 12 mm · Abdominal 22,5 mm · Coxa 15 mm' }]);
    await touch();
    const entries = await stored('ENTRY');
    expect(entries.map(({ measureId, value, date }) => ({ measureId, value, date }))).toEqual(MEASURES.map((measure) => ({ ...measure, date: TODAY })));
    expect(new Set(entries.map(({ assessmentId }) => assessmentId))).toEqual(new Set([expect.any(String)]));
  });

  it('[RF-SAU-PROGRESSO-008] C01 Estimativa a partir de 3 dobras: 14,9% de gordura, dito como estimado', async () => {
    await onScreen('UpdateHealthProfile', { memberId: me, sex: 'male', birthDate: '1996-06-15' });
    await (await assess()).touch();
    expect((await ask('get_progress_history', { measureId: 'body-fat-percentage' })).data).toMatchObject({ items: [{ value: 14.9, source: 'estimated_from_skinfolds' }] });
  });
});

describe('workouts and plans', () => {
  const cycle = (...ids: ReadonlyArray<string | null>) => ids.map((workoutId) => ({ workoutId }));
  const planOf = async (memberId = me) => (await stored('PLAN', memberId)).find(({ active }) => active);

  it('[RF-SAU-TREINO-001] C03 Outro adulto: vê os treinos de Marina, e não os próprios', async () => {
    const { marinaId } = world.family;
    await makeWorkout('Meu treino');
    const workoutId = await makeWorkout('Pernas', undefined, marinaId);
    const items = (await ask('list_workouts', { memberId: marinaId })).data.items as Json[];
    expect(items).toMatchObject([{ workoutId, name: 'Pernas' }]);
  });

  it('[RF-SAU-TREINO-002] C01 Detalhe: os exercícios na ordem, com séries, repetições ou duração, e carga', async () => {
    const workoutId = await makeWorkout('Treino A', [asked(PRESS, [10, 10], 40), asked('push-up', [12]), { exerciseId: 'plank', sets: [{ durationSeconds: 45 }], restSeconds: 60 }]);
    const { data } = await ask('get_workout', { workoutId });
    expect(data).toMatchObject({
      name: 'Treino A',
      exercises: [
        { exerciseId: PRESS, exerciseName: 'Supino reto com barra', sets: [{ reps: 10, loadKg: 40 }, { reps: 10, loadKg: 40 }] },
        { exerciseId: 'push-up', sets: [{ reps: 12 }] },
        { exerciseId: 'plank', sets: [{ durationSeconds: 45 }] },
      ],
    });
  });

  it('[RF-SAU-TREINO-003] C03 Treino sem exercícios: é recusado, e nada é criado', async () => {
    const { card } = await ask('create_workout', { name: 'Vazio', exercises: [] });
    expect(card).toBeUndefined();
    expect(world.lastAnswers()[0]?.content).toMatch(/exercises/);
    expect(await stored('WORKOUT')).toEqual([]);
  });

  it('[RF-SAU-TREINO-004] C01 Atualizar carga: o treino fica com 62,5 kg, e a sessão feita com 60 kg', async () => {
    const workoutId = await makeWorkout('Peito', [asked(PRESS, [10], 60)]);
    await finished('01JEHNN0000000000000000001', workoutId, '2026-12-05', [{ exerciseId: PRESS, sets: [doneSet('2026-12-05', 10, 60)] }]);
    const { card } = await ask('update_workout', { workoutId, name: 'Peito', exercises: [asked(PRESS, [10], 62.5)] });
    expect(card?.meta).toContain('62,5 kg');
    expect((await ask('get_workout', { workoutId })).data).toMatchObject({ exercises: [{ sets: [{ loadKg: 62.5 }] }] });
    expect(await stored('SESSION')).toMatchObject([{ exercises: [{ sets: [{ loadKg: 60 }] }] }]);
  });

  it('[RF-SAU-TREINO-005] C01 Exclusão: sai da lista e do plano, e a sessão mantém o nome', async () => {
    const [first, second] = [await makeWorkout('Peito', [asked(PRESS, [10], 60)]), await makeWorkout('Pernas')];
    await onScreen('SetWorkoutPlan', { memberId: me, plan: { name: 'Semana', model: 'weekly', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((weekday) => ({ weekday, workoutId: { mon: first, thu: second }[weekday] ?? null })) } });
    await finished('01JEHNN0000000000000000001', first, '2026-12-07', [{ exerciseId: PRESS, sets: [doneSet('2026-12-07', 10, 60)] }]);
    await (await confirm('delete_workout', { workoutId: first })).touch();
    expect((await ask('list_workouts')).data.items).toMatchObject([{ workoutId: second }]);
    expect(((await planOf())?.days as Json[]).map(({ workoutId }) => workoutId)).toEqual([null, null, null, second, null, null, null]);
    expect(await stored('SESSION')).toMatchObject([{ workoutName: 'Peito' }]);
  });

  it('[RF-SAU-TREINO-006] C01 Montar o plano: A na segunda, B na quarta e C na sexta, com folga nos outros dias', async () => {
    const [a, b, c] = [await makeWorkout('A'), await makeWorkout('B'), await makeWorkout('C')];
    const days = Object.entries({ mon: a, tue: null, wed: b, thu: null, fri: c, sat: null, sun: null }).map(([weekday, workoutId]) => ({ weekday, workoutId }));
    await ask('set_workout_plan', { plan: { name: 'Semana', model: 'weekly', days } });
    expect((await planOf())?.days).toMatchObject(days);
  });

  it('[RF-SAU-TREINO-007] C01 Registrar sessão: fica com o treino, a data e a duração, e a lista diz quando foi feito', async () => {
    const workoutId = await makeWorkout('Peito');
    expect((await ask('log_workout_session', { workoutId, date: TODAY, time: '08:00', durationMinutes: 45 })).card).toMatchObject({ title: 'Peito', meta: 'Hoje · 08:00 · 45 min' });
    expect(await stored('SESSION')).toMatchObject([{ workoutId, performedAt: '2026-12-08T11:00:00.000Z', durationMinutes: 45 }]);
    expect((await ask('list_workouts')).data.items).toMatchObject([{ workoutId, lastSessionAt: '2026-12-08T11:00:00.000Z' }]);
  });

  it('[RF-SAU-TREINO-007] C04 Registro rápido sem a execução: a duração estimada, sem séries, e o plano passa ao dia seguinte', async () => {
    const [first, second] = [await makeWorkout('Peito'), await makeWorkout('Pernas')];
    await onScreen('SetWorkoutPlan', { memberId: me, plan: { name: 'Ciclo', model: 'cycle', cycle: cycle(first, second) } });
    const { estimatedMinutes } = (await ask('get_workout', { workoutId: first })).data;
    await ask('log_workout_session', { workoutId: first, date: TODAY });
    expect(await stored('SESSION')).toMatchObject([{ workoutId: first, status: 'completed', durationMinutes: estimatedMinutes, exercises: [] }]);
    expect((await ask('get_workout_plan')).data).toMatchObject({ next: { workoutId: second } });
  });

  it.each([
    ['[RF-SAU-TREINO-008] C01 Responsável: o treino é do dependente, sem aprovação', 'liaId', 'Lia'],
    ['[RF-SAU-TREINO-009] C01 Adulto edita o treino de outro adulto: o treino é de Marina, com quem o criou', 'marinaId', 'Marina'],
  ] as const)('%s', async (_case, whose, displayName) => {
    const memberId = world.family[whose];
    const { card } = await ask('create_workout', { memberId, name: 'Treino B', exercises: [asked('push-up', [12])] });
    expect(card).toMatchObject({ type: 'result_card', title: 'Treino B', target: { memberId, displayName } });
    expect(await stored('WORKOUT', memberId)).toMatchObject([{ name: 'Treino B', createdBy: me }]);
    expect(await stored('WORKOUT')).toEqual([]);
  });

  it.each([
    ['A B C folga A B C folga', 8],
    ['A B C D folga A B C D folga', 10],
    ['A B C D E', 5],
  ])('[RF-SAU-TREINO-010] C03 Ciclo de <tamanho> dias: %s tem %i posições', async (structure, size) => {
    const ids: Record<string, string> = {};
    for (const letter of new Set(structure.split(' ').filter((day) => day !== 'folga'))) ids[letter] = await makeWorkout(letter);
    const days = cycle(...structure.split(' ').map((day) => ids[day] ?? null));
    await ask('set_workout_plan', { plan: { name: 'Ciclo', model: 'cycle', cycle: days } });
    const plan = await planOf();
    expect(plan?.cycle).toHaveLength(size);
    expect(plan?.cycle).toMatchObject(days);
  });

  it('[RF-SAU-TREINO-011] C01 Séries diferentes: 4 × 13, 9, 11, 11', async () => {
    const { card } = await ask('create_workout', { name: 'Costas', exercises: [asked(ROW, [13, 9, 11, 11], 40)] });
    expect(card?.meta).toBe('Remada curvada com barra · 4 × 13, 9, 11, 11 · 40 kg · 60 s');
  });

  it('[RF-SAU-TREINO-012] C01 Arrastar: a ordem muda, e a duração estimada não', async () => {
    const [press, pull] = [asked(PRESS, [10, 10], 40), asked('pull-up', [8])];
    const workoutId = await makeWorkout('Puxar 1', [press, pull]);
    const before = (await ask('get_workout', { workoutId })).data;
    await ask('update_workout', { workoutId, name: 'Puxar 1', exercises: [pull, press] });
    const { data } = await ask('get_workout', { workoutId });
    expect(data).toMatchObject({ exercises: [{ exerciseId: 'pull-up' }, { exerciseId: PRESS }], estimatedMinutes: before.estimatedMinutes });
  });

  it('[RF-SAU-TREINO-013] C02 Desfazer superset: os exercícios voltam a ser independentes, na mesma ordem', async () => {
    const pair = [asked(PRESS, [10], 40), asked('pull-up', [8])];
    const workoutId = await makeWorkout('Puxar 1', pair.map((exercise) => ({ ...exercise, supersetGroup: 1 })));
    expect((await ask('get_workout', { workoutId })).data).toMatchObject({ exercises: [{ supersetGroup: 1 }, { supersetGroup: 1 }] });
    await ask('update_workout', { workoutId, name: 'Puxar 1', exercises: pair });
    expect((await ask('get_workout', { workoutId })).data).toMatchObject({ exercises: [{ exerciseId: PRESS, supersetGroup: null }, { exerciseId: 'pull-up', supersetGroup: null }] });
  });

  it('[RF-SAU-TREINO-014] C01 Sugestões de troca: vêm antes as que trabalham só os mesmos músculos, e a busca acha qualquer outra', async () => {
    const primary = async (exerciseId: string) => (await read('GetExercise', { exerciseId })).primaryMuscles as string[];
    const wanted = await primary(ROW);
    const items = (await ask('search_exercises', { similarTo: ROW, limit: 20 })).data.items as Array<{ exerciseId: string }>;
    expect(items.map(({ exerciseId }) => exerciseId)).not.toContain(ROW);
    const isOnly = await Promise.all(items.map(async ({ exerciseId }) => (await primary(exerciseId)).every((muscle) => wanted.includes(muscle))));
    expect(isOnly[0]).toBe(true);
    expect(isOnly).toEqual(isOnly.toSorted((a, b) => Number(b) - Number(a)));
    expect((await ask('search_exercises', { text: 'prancha' })).data.items).not.toEqual([]);
  });

  it('[RF-SAU-TREINO-015] C02 Duração estimada: calculada pelas séries e descansos, ou a que a pessoa informou', async () => {
    const seven = [PRESS, ROW, 'pull-up', 'push-up', 'barbell-curl', 'dumbbell-pullover', PRESS].map((exerciseId) => asked(exerciseId, [10, 10, 10]));
    await ask('create_workout', { name: 'Calculado', exercises: seven });
    await ask('create_workout', { name: 'Informado', exercises: seven, estimatedMinutes: 25 });
    const items = (await ask('list_workouts')).data.items as Array<{ name: string; estimatedMinutes: number }>;
    const minutes = Object.fromEntries(items.map(({ name, estimatedMinutes }) => [name, estimatedMinutes]));
    expect(minutes.Informado).toBe(25);
    // 21 sets with a minute of rest each.
    expect(minutes.Calculado).toBeGreaterThan(21);
  });

  it('[RF-SAU-TREINO-016] C01 Copiar para outro adulto: o plano e os treinos, sem as sessões, ligados ao original', async () => {
    const { marinaId } = world.family;
    const workoutId = await makeWorkout('Peito', [asked(PRESS, [10], 60)]);
    await onScreen('SetWorkoutPlan', { memberId: me, plan: { name: 'Força em 5 dias', model: 'cycle', cycle: cycle(workoutId, null) } });
    await finished('01JEHNN0000000000000000001', workoutId, '2026-12-05', [{ exerciseId: PRESS, sets: [doneSet('2026-12-05', 10, 60)] }]);
    await (await confirm('copy_workout', { scope: 'plan', sourceId: (await planOf())?.id, sourceMemberId: me, targetMemberId: marinaId })).touch();
    expect(await planOf(marinaId)).toMatchObject({ name: 'Força em 5 dias' });
    expect(await stored('WORKOUT', marinaId)).toMatchObject([{ name: 'Peito', copiedFrom: workoutId }]);
    expect(await stored('SESSION', marinaId)).toEqual([]);
  });

  it('[RF-SAU-TREINO-017] C01 Tirar do plano por estrutura: o ciclo fica com 7 dias, e o treino continua com as sessões', async () => {
    const ids = Object.fromEntries(await Promise.all(['Empurrar 1', 'Puxar 1', 'Pernas 1', 'Empurrar 2', 'Puxar 2', 'Pernas 2'].map(async (name) => [name, await makeWorkout(name, [asked('push-up', [10])])] as const)));
    const of = (name: string) => ids[name] ?? null;
    await onScreen('SetWorkoutPlan', { memberId: me, plan: { name: 'Ciclo', model: 'cycle', cycle: cycle(of('Empurrar 1'), of('Puxar 1'), of('Pernas 1'), null, of('Empurrar 2'), of('Puxar 2'), of('Pernas 2'), null) } });
    await onScreen('LogWorkoutSession', { memberId: me, sessionId: '01JEHNN0000000000000000001', workoutId: of('Pernas 1'), performedAt: '2026-12-05T11:00:00.000Z' });
    const { card, touch } = await confirm('remove_workout_from_plan', { planId: (await planOf())?.id, position: 2 });
    expect(card).toMatchObject({ titleKey: 'workouts.removeFromPlanTitle', titleParams: { name: 'Pernas 1' } });
    await touch();
    expect((await planOf())?.cycle).toEqual(cycle(of('Empurrar 1'), of('Puxar 1'), null, of('Empurrar 2'), of('Puxar 2'), of('Pernas 2'), null));
    expect((await ask('list_workouts', { limit: 50 })).data.items).toContainEqual(expect.objectContaining({ name: 'Pernas 1', inActivePlan: false, lastSessionAt: '2026-12-05T11:00:00.000Z' }));
  });

  it('[RF-SAU-TREINO-018] C01 Tela de planos de treino: o ativo e os guardados da família, com o dono e o resumo, e os treinos livres', async () => {
    const { marinaId } = world.family;
    const workoutId = await makeWorkout('Peito');
    await onScreen('SetWorkoutPlan', { memberId: me, plan: { name: 'Meu ciclo', model: 'cycle', cycle: cycle(workoutId, null) } });
    const free = await makeWorkout('Alongamento', [asked('push-up', [10])]);
    const ofMarina = await makeWorkout('Pernas', undefined, marinaId);
    await onScreen('SetWorkoutPlan', { memberId: marinaId, plan: { name: 'Da Marina', model: 'cycle', cycle: cycle(ofMarina, null, null) } }, 'marina');
    await onScreen('ArchiveWorkoutPlan', { planId: (await planOf(marinaId))?.id }, 'marina');
    const { data } = await ask('list_workout_plans');
    expect(data).toMatchObject({
      active: { name: 'Meu ciclo', memberId: me, model: 'cycle', days: 2, workouts: 1, rests: 1 },
      saved: [{ name: 'Da Marina', memberId: marinaId, model: 'cycle', days: 3, workouts: 1, rests: 2 }],
      freeWorkouts: [expect.objectContaining({ workoutId: free })],
    });
  });

  it('[RF-SAU-TREINO-018] C02 Arquivar o plano ativo e C05 Excluir um plano guardado: os treinos e as sessões ficam', async () => {
    const workoutId = await makeWorkout('Peito');
    await onScreen('SetWorkoutPlan', { memberId: me, plan: { name: 'Meu ciclo', model: 'cycle', cycle: cycle(workoutId, null) } });
    await onScreen('LogWorkoutSession', { memberId: me, sessionId: '01JEHNN0000000000000000001', workoutId, performedAt: '2026-12-05T11:00:00.000Z' });
    const planId = (await planOf())?.id;
    await (await confirm('archive_workout_plan', { planId })).touch();
    expect((await ask('list_workout_plans')).data).toMatchObject({ active: null, saved: [{ planId, name: 'Meu ciclo' }] });
    const { card, touch } = await confirm('delete_workout_plan', { planId });
    expect(card).toMatchObject({ titleKey: 'workouts.deleteTitle', consequenceKey: 'assistant.confirm.irreversible' });
    await touch();
    expect([await stored('PLAN'), await stored('WORKOUT'), await stored('SESSION')].map(({ length }) => length)).toEqual([0, 1, 1]);
  });
});
