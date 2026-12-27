// Taking a session already saved to its workout, from the summary the assistant opens (RF-SAU-EXECUCAO-017).
import { describe, expect, it } from 'vitest';
import type { Session, SessionExercise, Workout } from '../src/domain/model.ts';
import { EX, PEOPLE, makeHarness, minutes, type Harness, type Persona } from './helpers.ts';

const COMMAND = 'UpdateWorkoutFromSession';
type Result = { workoutId: string | null; createdWorkoutId: string | null };

const pull = (h: Harness, memberId = 'guilherme') =>
  h.created(PEOPLE.guilherme, 'CreateWorkout', {
    memberId,
    name: 'Puxar 1',
    exercises: [
      { exerciseId: EX.pullover, sets: [{ reps: 12, loadKg: 14 }, { reps: 12, loadKg: 14 }], restSeconds: 60 },
      { exerciseId: EX.row, sets: [{ reps: 10, loadKg: 40 }, { reps: 10, loadKg: 40 }] },
    ],
  });

/** Trains with 20 kg in every set, swapping the row for the one-arm row when asked, and saves it with no option. */
const trainAndSave = async (h: Harness, workoutId: string | null, options: { swap?: boolean; memberId?: string; startedAt?: (at: string) => string; meanwhile?: () => Promise<unknown> } = {}) => {
  const memberId = options.memberId ?? 'guilherme';
  h.clock.current = new Date(h.clock.current.getTime() + minutes(1));
  await h.ok(PEOPLE.guilherme, 'StartWorkoutSession', { memberId, sessionId: 'S-1', workoutId });
  const started = h.doc<Session>('SESSION', 'S-1') as Session;
  const at = h.clock.current.toISOString();
  const planned: ReadonlyArray<Pick<SessionExercise, 'exerciseId' | 'restSeconds' | 'supersetGroup'>> = workoutId ? started.exercises : [{ exerciseId: EX.bench, restSeconds: 90, supersetGroup: null }];
  h.clock.current = new Date(h.clock.current.getTime() + minutes(15));
  await options.meanwhile?.();
  h.clock.current = new Date(h.clock.current.getTime() + minutes(15));
  await h.ok(PEOPLE.guilherme, 'FinishWorkoutSession', {
    memberId,
    sessionId: 'S-1',
    workoutId,
    startedAt: options.startedAt?.(started.startedAt) ?? started.startedAt,
    finishedAt: h.clock.current.toISOString(),
    exercises: planned.map((e) => ({
      exerciseId: options.swap && e.exerciseId === EX.row ? EX.oneArmRow : e.exerciseId,
      restSeconds: e.restSeconds,
      supersetGroup: e.supersetGroup,
      sets: [0, 1].map((setIndex) => ({ setIndex, reps: 10, loadKg: 20, completedAt: at })),
    })),
  });
  h.clock.current = new Date(h.clock.current.getTime() + minutes(5));
};

const take = (h: Harness, options: object, who: Persona = PEOPLE.guilherme) => h.ok<Result>(who, COMMAND, { sessionId: 'S-1', ...options });
const workoutOf = (h: Harness, id: string) => h.doc<Workout>('WORKOUT', id) as Workout;
const countOf = (h: Harness, type: string) => h.events().filter((e) => e === type).length;

describe('RF-SAU-EXECUCAO-017 Atualizar o treino pelo resumo de um treino já salvo', () => {
  it('[RF-SAU-EXECUCAO-017] C02 Levar as mudanças para o treino', async () => {
    const h = await makeHarness();
    const id = await pull(h);
    await trainAndSave(h, id, { swap: true });
    const saved = h.doc<Session>('SESSION', 'S-1') as Session;
    expect(workoutOf(h, id).exercises.map((e) => e.exerciseId)).toEqual([EX.pullover, EX.row]);
    expect(await take(h, { updateWorkout: true })).toMatchObject({ workoutId: id, createdWorkoutId: null });
    expect(workoutOf(h, id).exercises.map((e) => e.exerciseId)).toEqual([EX.pullover, EX.oneArmRow]);
    // Only the changes: the targets of the exercise that stayed are the ones it had.
    expect(workoutOf(h, id).exercises[0]?.sets).toEqual([{ reps: 12, loadKg: 14 }, { reps: 12, loadKg: 14 }]);
    // The saved session is history: its numbers do not move (RN-SAU-EXECUCAO-018).
    expect(h.doc<Session>('SESSION', 'S-1')).toMatchObject({ exercises: saved.exercises, performedAt: saved.performedAt, durationMinutes: saved.durationMinutes, status: 'completed' });
  });

  it('[RF-SAU-EXECUCAO-017] C02 Levar as mudanças para o treino: a carga de hoje não entra na série sem carga alvo', async () => {
    const h = await makeHarness();
    const id = await h.created(PEOPLE.guilherme, 'CreateWorkout', {
      memberId: 'guilherme',
      name: 'Puxar 1',
      exercises: [{ exerciseId: EX.pullover, sets: [{ reps: 12 }, { reps: 12 }] }, { exerciseId: EX.row, sets: [{ reps: 10 }, { reps: 10 }] }],
    });
    await trainAndSave(h, id, { swap: true });
    await take(h, { updateWorkout: true });
    expect(workoutOf(h, id).exercises.map((e) => e.exerciseId)).toEqual([EX.pullover, EX.oneArmRow]);
    // "Usar as cargas de hoje como alvo" was not chosen (RN-SAU-EXECUCAO-006).
    expect(workoutOf(h, id).exercises[0]?.sets).toEqual([{ reps: 12 }, { reps: 12 }]);
  });

  it('[RF-SAU-EXECUCAO-017] C02 Levar as mudanças para o treino: repetir o pedido não muda nada de novo', async () => {
    const h = await makeHarness();
    const id = await pull(h);
    await trainAndSave(h, id, { swap: true });
    await take(h, { updateWorkout: true });
    const [version, updates] = [workoutOf(h, id).version, countOf(h, 'WorkoutUpdated')];
    h.clock.current = new Date(h.clock.current.getTime() + minutes(1));
    expect(await take(h, { updateWorkout: true })).toMatchObject({ workoutId: id });
    expect([workoutOf(h, id).version, countOf(h, 'WorkoutUpdated')]).toEqual([version, updates]);
  });

  it('[RF-SAU-EXECUCAO-017] C03 Usar as cargas de hoje', async () => {
    const h = await makeHarness();
    const id = await pull(h);
    await trainAndSave(h, id, { swap: true });
    await take(h, { useTodayLoadsAsTargets: true });
    // Only the loads: the swap of the day was not chosen.
    expect(workoutOf(h, id).exercises.map((e) => [e.exerciseId, e.sets])).toEqual([
      [EX.pullover, [{ reps: 12, loadKg: 20 }, { reps: 12, loadKg: 20 }]],
      [EX.row, [{ reps: 10, loadKg: 40 }, { reps: 10, loadKg: 40 }]],
    ]);
  });

  it('[RF-SAU-EXECUCAO-017] sem opção marcada, o serviço recusa', async () => {
    const h = await makeHarness();
    const id = await pull(h);
    await trainAndSave(h, id);
    expect(await h.refused(PEOPLE.guilherme, COMMAND, { sessionId: 'S-1' })).toBe('no-option');
    expect(await h.refused(PEOPLE.guilherme, COMMAND, { sessionId: 'S-1', updateWorkout: false })).toBe('no-option');
  });

  it('[RF-SAU-EXECUCAO-017] C06 O treino mudou depois', async () => {
    const h = await makeHarness();
    const id = await pull(h);
    await trainAndSave(h, id, { swap: true });
    const { name, exercises } = workoutOf(h, id);
    await h.ok(PEOPLE.marina, 'UpdateWorkout', { workoutId: id, name, exercises: exercises.slice(0, 1) });
    expect(await h.refused(PEOPLE.guilherme, COMMAND, { sessionId: 'S-1', updateWorkout: true }, 409)).toBe('workout-changed');
    expect(workoutOf(h, id).exercises.map((e) => e.exerciseId)).toEqual([EX.pullover]);
  });

  it('[RF-SAU-EXECUCAO-017] C06 O treino mudou depois: a edição feita durante o treino também conta (DEC-2293)', async () => {
    const h = await makeHarness();
    const id = await pull(h);
    const { name, exercises } = workoutOf(h, id);
    await trainAndSave(h, id, { swap: true, meanwhile: () => h.ok(PEOPLE.marina, 'UpdateWorkout', { workoutId: id, name, exercises: exercises.slice(0, 1) }) });
    expect(await h.refused(PEOPLE.guilherme, COMMAND, { sessionId: 'S-1', updateWorkout: true }, 409)).toBe('workout-changed');
    expect(workoutOf(h, id).exercises.map((e) => e.exerciseId)).toEqual([EX.pullover]);
  });

  it('[RF-SAU-EXECUCAO-017] C06 O treino mudou depois: o início da sessão em outro fuso não é uma mudança', async () => {
    const h = await makeHarness();
    const id = await pull(h);
    await trainAndSave(h, id, { swap: true, startedAt: (at) => new Date(Date.parse(at) - minutes(180)).toISOString().replace('Z', '-03:00') });
    await take(h, { updateWorkout: true });
    expect(workoutOf(h, id).exercises.map((e) => e.exerciseId)).toEqual([EX.pullover, EX.oneArmRow]);
  });

  it('[RF-SAU-EXECUCAO-017] C06 O treino mudou depois: treino excluído', async () => {
    const h = await makeHarness();
    const id = await pull(h);
    await trainAndSave(h, id, { swap: true });
    await h.ok(PEOPLE.guilherme, 'DeleteWorkout', { workoutId: id });
    expect(await h.refused(PEOPLE.guilherme, COMMAND, { sessionId: 'S-1', updateWorkout: true }, 409)).toBe('workout-changed');
  });

  it('[RF-SAU-EXECUCAO-017] C07 Treino livre', async () => {
    const h = await makeHarness();
    await trainAndSave(h, null);
    const first = await take(h, { saveAsNewWorkoutName: 'Peito rápido' });
    expect(workoutOf(h, first.createdWorkoutId as string)).toMatchObject({ name: 'Peito rápido', memberId: 'guilherme', exercises: [{ exerciseId: EX.bench, sets: [{ reps: 10, loadKg: 20 }, { reps: 10, loadKg: 20 }] }] });
    // Asked again: the same workout, once in the list.
    expect(await take(h, { saveAsNewWorkoutName: 'Peito rápido' })).toEqual(first);
    expect(countOf(h, 'WorkoutCreated')).toBe(1);
  });

  it('[RF-SAU-EXECUCAO-017] C08 Resumo de um dependente', async () => {
    const h = await makeHarness();
    const id = await pull(h, 'lia');
    await trainAndSave(h, id, { swap: true, memberId: 'lia' });
    await take(h, { updateWorkout: true });
    expect(workoutOf(h, id)).toMatchObject({ memberId: 'lia', updatedBy: 'guilherme' });
    expect(workoutOf(h, id).exercises[1]?.exerciseId).toBe(EX.oneArmRow);
  });

  it('[RF-SAU-EXECUCAO-017] C08 Resumo de um dependente: ele não muda o treino de um adulto', async () => {
    const h = await makeHarness();
    const id = await pull(h);
    await trainAndSave(h, id, { swap: true });
    expect(await h.refused(PEOPLE.lia, COMMAND, { sessionId: 'S-1', updateWorkout: true }, 403)).toBe('dependent-own-data-only');
  });

  it('[RF-SAU-EXECUCAO-017] a sessão em andamento ainda não tem resumo salvo', async () => {
    const h = await makeHarness();
    const id = await pull(h);
    await h.ok(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-1', workoutId: id });
    expect(await h.refused(PEOPLE.guilherme, COMMAND, { sessionId: 'S-1', updateWorkout: true }, 409)).toBe('session-not-saved');
  });
});
