// What the summary of a saved session can still take to the workout (RF-SAU-EXECUCAO-017, RN-SAU-EXECUCAO-018).
import { describe, expect, it } from 'vitest';
import type { Session, SessionExercise, Workout } from '../src/domain/model.ts';
import type { WorkoutChanges } from '../src/domain/workout-changes.ts';
import { PEOPLE, makeHarness, session, sessionExercise, sets, workout } from './helpers.ts';

const WHEN = '2026-12-08T10:00:00.000Z';
const LATER = '2026-12-08T11:00:00.000Z';
const [PULLOVER, ROW, ONE_ARM, PULL_UP] = ['dumbbell-pullover', 'barbell-bent-over-row', 'one-arm-dumbbell-row', 'pull-up'] as const;
const NOTHING: WorkoutChanges = { swaps: [], rests: [], supersets: [], added: [], setCounts: [], supersetsUndone: [], reordered: false, other: false, loadsDiffer: false };

const target = (loadKg: number) => [{ reps: 10, loadKg }, { reps: 10, loadKg }];
const done = (loadKg: number) => sets(WHEN, [loadKg, 10], [loadKg, 10]);
const PLANNED = [{ exerciseId: PULLOVER, sets: target(14) }, { exerciseId: ROW, sets: target(40) }];
const SAME = [sessionExercise(PULLOVER, done(14)), sessionExercise(ROW, done(40))];

const summaryOf = async (exercises: SessionExercise[], given: { workout?: Partial<Workout>; session?: Partial<Session> } = {}) => {
  const h = await makeHarness();
  await h.save(
    workout('W1', 'guilherme', 'Puxar 1', PLANNED, given.workout ?? {}),
    session('S1', 'guilherme', WHEN, exercises, { workoutId: 'W1', workoutName: 'Puxar 1', ...given.session }),
  );
  return h.ok<{ workoutChanges?: WorkoutChanges; canSaveAsWorkout?: boolean }>(PEOPLE.guilherme, 'GetWorkoutSessionSummary', { sessionId: 'S1' });
};
const changesOf = async (...args: Parameters<typeof summaryOf>) => (await summaryOf(...args)).workoutChanges;

describe('RF-SAU-EXECUCAO-017 Atualizar o treino pelo resumo de um treino já salvo (leitura)', () => {
  it('[RF-SAU-EXECUCAO-017] C02 Levar as mudanças para o treino: a troca, pela ordem', async () => {
    const changes = await changesOf([SAME[0]!, sessionExercise(ONE_ARM, done(40))]);
    expect(changes?.swaps).toHaveLength(1);
    expect(changes?.swaps[0]?.from).toBe('Remada curvada com barra');
    expect(changes).toMatchObject({ rests: [], supersets: [], other: false });
  });

  it('[RF-SAU-EXECUCAO-017] C02 Levar as mudanças para o treino: a troca que o app disse, com um acréscimo pulado ao lado (DIV-166)', async () => {
    const swapped = { ...sessionExercise(ONE_ARM, done(40)), replacesExerciseId: ROW };
    const added = { ...sessionExercise(PULL_UP, []), skipped: true, replacesExerciseId: null };
    for (const today of [[swapped, added], [added, swapped]]) {
      expect((await changesOf([SAME[0]!, ...today]))?.swaps).toEqual([{ from: 'Remada curvada com barra', to: expect.any(String) }]);
    }
  });

  it('[RF-SAU-EXECUCAO-005] C09 Trocar com séries já feitas: o resumo diz uma troca, sem outra mudança', async () => {
    const left = { ...sessionExercise(ROW, done(40).slice(0, 1)), replaced: true };
    const taker = { ...sessionExercise(ONE_ARM, done(20).slice(0, 1)), replacesExerciseId: ROW };
    expect(await changesOf([SAME[0]!, left, taker])).toMatchObject({ swaps: [{ from: 'Remada curvada com barra', to: expect.any(String) }], supersets: [], other: false });
    // Back to the exercise of the workout, after sets of the other: nothing to take.
    expect(await changesOf([SAME[0]!, { ...taker, replaced: true }, sessionExercise(ROW, done(40).slice(0, 1))])).toMatchObject({ swaps: [], other: false });
  });

  it('[RF-SAU-EXECUCAO-017] C02 Levar as mudanças para o treino: descanso e supersérie', async () => {
    expect(await changesOf([{ ...SAME[0]!, restSeconds: 60 }, SAME[1]!])).toEqual({ ...NOTHING, rests: [{ exerciseName: 'Pullover com halter', restSeconds: 60 }] });
    const grouped = SAME.map((e) => ({ ...e, supersetGroup: 1 }));
    expect(await changesOf(grouped)).toEqual({ ...NOTHING, supersets: [['Pullover com halter', 'Remada curvada com barra']] });
    expect(await changesOf(SAME, { workout: { exercises: PLANNED.map((e) => ({ ...e, restSeconds: 90, supersetGroup: 2 })) } })).toEqual({ ...NOTHING, supersetsUndone: [['Pullover com halter', 'Remada curvada com barra']], other: true });
  });

  it('[RF-SAU-EXECUCAO-017] C02 Levar as mudanças para o treino: acrescentar, retirar, mover e mudar as séries', async () => {
    const other = { ...NOTHING, other: true };
    expect(await changesOf([...SAME, sessionExercise(PULL_UP, sets(WHEN, [null, 8]))])).toEqual({ ...other, added: [expect.any(String)] });
    // The app has no way to take an exercise out of the session, so this one has no line.
    expect(await changesOf([SAME[0]!])).toEqual(other);
    expect(await changesOf([SAME[1]!, SAME[0]!])).toEqual({ ...other, reordered: true });
    expect(await changesOf([SAME[0]!, { ...SAME[1]!, sets: done(40).slice(0, 1) }])).toEqual({ ...other, setCounts: [{ exerciseName: 'Remada curvada com barra', setCount: 1 }] });
  });

  it('[RF-SAU-EXECUCAO-017] C09 Linhas do que muda no treino salvo', async () => {
    const plank = sessionExercise('plank', sets(WHEN, [null, 1]));
    const third = { ...sessionExercise(PULLOVER, sets(WHEN, [14, 10], [14, 10], [14, 10])) };
    const all = await changesOf([SAME[1]!, third, { ...plank, exerciseName: 'Prancha', replacesExerciseId: null }]);
    expect(all).toMatchObject({ added: ['Prancha'], setCounts: [{ exerciseName: 'Pullover com halter', setCount: 3 }], reordered: true, supersetsUndone: [], other: true });
  });

  it('[RF-SAU-EXECUCAO-017] C09 Linhas do que muda no treino salvo: a troca com séries a mais, e o que não entra no treino', async () => {
    const swapped = { ...sessionExercise(ONE_ARM, sets(WHEN, [20, 10], [20, 10], [20, 10])), replacesExerciseId: ROW };
    expect(await changesOf([SAME[0]!, swapped])).toMatchObject({ swaps: [{ from: 'Remada curvada com barra' }], setCounts: [{ setCount: 3 }] });
    // Without any set, it does not go to the workout: neither the one added today nor the one of the workout has a line.
    const empty = await changesOf([SAME[0]!, { ...SAME[1]!, sets: [] }, { ...sessionExercise(PULL_UP, []), replacesExerciseId: null }]);
    expect(empty).toMatchObject({ added: [], setCounts: [], other: true });
  });

  it('[RF-SAU-EXECUCAO-017] C09 Linhas do que muda no treino salvo: só o superset que mudou', async () => {
    const FOUR = [PULLOVER, ROW, ONE_ARM, PULL_UP];
    const planned = FOUR.map((exerciseId, i) => ({ exerciseId, sets: target(10), restSeconds: 90, supersetGroup: i < 2 ? 1 : 2 }));
    const today = (groups: ReadonlyArray<number | null>) => FOUR.map((id, i) => ({ ...sessionExercise(id, done(10)), supersetGroup: groups[i]! }));
    const changes = (groups: ReadonlyArray<number | null>) => changesOf(today(groups), { workout: { exercises: planned } });
    expect(await changes([1, 1, 2, 2])).toBeUndefined();
    expect(await changes([1, 1, null, null])).toEqual({ ...NOTHING, supersetsUndone: [[expect.any(String), expect.any(String)]], other: true });
    // Joined, or without one of its exercises: a superset made today, and none undone.
    expect(await changes([1, 1, 1, 1])).toMatchObject({ supersets: [{ length: 4 }], supersetsUndone: [], other: false });
  });

  it('[RF-SAU-EXECUCAO-017] C09 Linhas do que muda no treino salvo: série tirada do exercício pulado que ainda tinha série a fazer (DIV-2660)', async () => {
    const [doneSet] = done(40);
    const { completedAt: _completedAt, ...toDo } = doneSet!;
    const skipped = (own: SessionExercise['sets']) => changesOf([SAME[0]!, { ...SAME[1]!, sets: own, skipped: true }]);
    expect(await skipped([toDo])).toEqual({ ...NOTHING, other: true, setCounts: [{ exerciseName: 'Remada curvada com barra', setCount: 1 }] });
    // The phones bring only what was done: fewer sets there are not a change.
    expect(await skipped([doneSet!])).toBeUndefined();
    expect(await skipped([])).toBeUndefined();
  });

  it('[RF-SAU-EXECUCAO-017] C09 Linhas do que muda no treino salvo: mover dentro do superset é só outra ordem', async () => {
    const planned = PLANNED.map((e) => ({ ...e, restSeconds: 90, supersetGroup: 1 }));
    const today = SAME.map((e) => ({ ...e, supersetGroup: 1 }));
    expect(await changesOf([today[1]!, today[0]!], { workout: { exercises: planned } })).toEqual({ ...NOTHING, reordered: true, other: true });
  });

  it('[RF-SAU-EXECUCAO-017] C03 Usar as cargas de hoje', async () => {
    expect(await changesOf([sessionExercise(PULLOVER, done(16)), SAME[1]!])).toEqual({ ...NOTHING, loadsDiffer: true });
  });

  it('[RF-SAU-EXECUCAO-017] C05 Nada a levar', async () => {
    const same = await summaryOf(SAME);
    expect(same).not.toHaveProperty('workoutChanges');
    expect(same).not.toHaveProperty('canSaveAsWorkout');
    // Skipping is only for today, also when the exercise skipped was swapped or added today (DEC-566).
    expect(await changesOf([SAME[0]!, { ...SAME[1]!, sets: [], skipped: true }])).toBeUndefined();
    expect(await changesOf([SAME[0]!, { ...sessionExercise(ONE_ARM, []), skipped: true }])).toBeUndefined();
    expect(await changesOf([...SAME, { ...sessionExercise(PULL_UP, []), skipped: true }])).toBeUndefined();
  });

  it('[RF-SAU-EXECUCAO-017] C02 Levar as mudanças para o treino: depois de atualizar, nada a oferecer', async () => {
    // The projection has the session and not yet the workout.
    expect(await changesOf([SAME[0]!, sessionExercise(ONE_ARM, done(20))], { session: { takenToWorkoutAt: LATER } })).toBeUndefined();
  });

  it('[RF-SAU-EXECUCAO-017] C06 O treino mudou depois', async () => {
    const swapped = [SAME[0]!, sessionExercise(ONE_ARM, done(20))];
    expect(await changesOf(swapped, { workout: { updatedAt: LATER } })).toBeUndefined();
    expect(await changesOf(swapped, { session: { workoutId: 'W-GONE' } })).toBeUndefined();
    // Edited during the session (DEC-2293), and before it, with its start said in another offset.
    const edited = { updatedAt: '2026-12-08T10:15:00.000Z' };
    expect(await changesOf(swapped, { workout: edited, session: { finishedAt: LATER } })).toBeUndefined();
    expect(await changesOf(swapped, { workout: edited, session: { startedAt: '2026-12-08T07:20:00.000-03:00' } })).toBeDefined();
    expect(await changesOf(swapped, { workout: edited, session: { startedAt: '2026-12-08T13:10:00.000+03:00' } })).toBeUndefined();
  });

  it('[RF-SAU-EXECUCAO-017] C06 O treino mudou depois: vale a versão do treino, não o relógio do aparelho (DIV-2349)', async () => {
    const h = await makeHarness();
    const swapped = [SAME[0]!, sessionExercise(ONE_ARM, done(20))];
    const ofVersion = (id: string, workoutVersion: number) => session(id, 'guilherme', WHEN, swapped, { workoutId: 'W1', workoutVersion });
    const changes = async (sessionId: string) => (await h.ok<{ workoutChanges?: WorkoutChanges }>(PEOPLE.guilherme, 'GetWorkoutSessionSummary', { sessionId })).workoutChanges;
    // The device behind: the workout saved before the start has a later hour than it, in the version the session copied.
    await h.save(workout('W1', 'guilherme', 'Puxar 1', PLANNED, { updatedAt: LATER }), ofVersion('S1', 1));
    expect(await changes('S1')).toBeDefined();
    // The device ahead: the edit has an earlier hour than the start, and is a newer version.
    await h.save(workout('W1', 'guilherme', 'Puxar 1', PLANNED, { updatedAt: '2026-12-08T09:00:00.000Z' }));
    expect(await changes('S1')).toBeUndefined();
    // What the apps compare: the version of the workout and the one the session in progress copied.
    await h.save({ ...ofVersion('S2', 1), status: 'in_progress', finishedAt: null });
    expect(await h.ok(PEOPLE.guilherme, 'GetWorkout', { workoutId: 'W1' })).toMatchObject({ version: 2 });
    expect(await h.ok(PEOPLE.guilherme, 'GetActiveWorkoutSession', { memberId: 'guilherme' })).toMatchObject({ session: { workoutVersion: 1 } });
  });

  it('[RF-SAU-EXECUCAO-017] C07 Treino livre', async () => {
    const free = { workoutId: null, workoutName: null };
    expect(await summaryOf(SAME, { session: free })).toMatchObject({ canSaveAsWorkout: true });
    expect(await summaryOf(SAME, { session: { ...free, savedAsWorkoutId: 'W2' } })).not.toHaveProperty('canSaveAsWorkout');
    // Logged by hand, after the workout: it was never a free session to save.
    expect(await summaryOf(SAME, { session: { ...free, mode: 'quick' } })).not.toHaveProperty('canSaveAsWorkout');
  });

  it('[RF-SAU-EXECUCAO-017] C08 Resumo de um dependente', async () => {
    const h = await makeHarness();
    await h.save(workout('W1', 'lia', 'Puxar 1', PLANNED), session('S1', 'lia', WHEN, [sessionExercise(PULLOVER, done(16)), SAME[1]!], { workoutId: 'W1' }));
    expect(await h.ok(PEOPLE.guilherme, 'GetWorkoutSessionSummary', { sessionId: 'S1' })).toMatchObject({ memberId: 'lia', workoutChanges: { loadsDiffer: true } });
  });
});
