// Rules of the guided session without a screen: pause, rest, superset, loads and suggestion (the unit layer of the
// RF-SAU-EXECUCAO cases; the screens are in rf-sau-execucao-0NN.test.tsx).
import { describe, expect, it } from 'vitest';
import { GUILHERME, NOW } from '../src/adapters/outbound/fake-household.ts';
import { createFakeSessionState, sessionsAt } from '../src/adapters/outbound/fake-session-gateway.ts';
import { suggestLoad } from '../src/domain/load-suggestion.ts';
import { elapsedMs, pauseWorkout, restLeftMs, resumeWorkout, toggleRest } from '../src/domain/session-pause.ts';
import { adjustRest, keepRest, restToKeep } from '../src/domain/session-rest.ts';
import { addExerciseAfter, addSet, canLinkSuperset, groupRest, hasChanges, linkSuperset, removeSet, sessionChanges, skipExercise, suggestedLoad, summarize, supersetNow, supersetOf, swapExercise, unlinkSuperset, withLastValues, withWorkoutSupersets, type ActiveSession } from '../src/domain/session.ts';
import { sessionSteps } from '../src/adapters/inbound/ui/session-steps.ts';

const MIN = 60_000;
const CLOCK = (32 * 60 + 14) * 1000;
const state = (variant: string): ActiveSession => createFakeSessionState(variant).sessions.get(GUILHERME)!;
const linked = (s: ActiveSession, at: number[]) => at.reduce<ActiveSession>((x, i) => linkSuperset(x, i), s);
const running = () => ({ ...state('descanso'), rest: { endsAt: NOW + 40_000, totalSeconds: 60, exercise: 3 } });

const TARGET = [12, 12, 12];
const suggest = (...sessions: number[][]) => suggestLoad(sessionsAt(14, ...sessions), TARGET, 'dumbbell_pair');

describe('Regras da execução do treino', () => {
  it('[RF-SAU-EXECUCAO-002] C10 Carga da série anterior (regra)', () => {
    const pullover = state('serie').exercises[3]!;
    const ex = { ...pullover, sets: [{ reps: 12, loadKg: 20, completedAt: new Date(NOW).toISOString() }, { reps: 12 }, { reps: 12, loadKg: 18 }] };
    expect(suggestedLoad(ex, 1)).toBe(20);
    // A load of its own comes first, and without any the field stays empty.
    expect(suggestedLoad(ex, 2)).toBe(18);
    expect(suggestedLoad({ ...ex, sets: [{ reps: 12 }] }, 0)).toBeUndefined();
  });

  it('[RF-SAU-EXECUCAO-004] C09 Pausar o descanso (regra)', () => {
    const paused = toggleRest(running(), NOW);
    expect(restLeftMs(paused.rest!, NOW + 10 * MIN)).toBe(40_000);
    expect(paused.pausedAt ?? null).toBeNull();
    expect(elapsedMs(paused, NOW + MIN)).toBe(CLOCK + MIN);
    expect(restLeftMs(toggleRest(paused, NOW + MIN).rest!, NOW + MIN)).toBe(40_000);
  });

  it('[RF-SAU-EXECUCAO-004] C10 Guardar o novo descanso (regra)', () => {
    expect(restToKeep(running())).toBeNull();
    const adjusted = adjustRest(running(), 15, NOW);
    expect(restToKeep(adjusted)).toEqual({ exercise: 3, seconds: 75 });
    const kept = keepRest(adjusted);
    expect(kept.exercises[3]).toMatchObject({ restSeconds: 75, restChanged: true });
    expect(restToKeep(kept)).toBeNull();
    expect(sessionChanges(kept).rests).toEqual([{ name: 'Pullover com halter', seconds: 75 }]);
  });

  it('[RF-SAU-EXECUCAO-005] C09 Trocar com séries já feitas: elas ficam no antigo, e o novo entra depois com as que faltam (regra)', () => {
    const at = new Date(NOW).toISOString();
    const { sets: _sets, restSeconds: _rest, ...pullover } = state('serie').exercises[3]!;
    const plank = { ...pullover, exerciseId: 'plank', exerciseName: 'Prancha', logType: 'duration' as const };
    const row = { ...pullover, exerciseId: 'row', exerciseName: 'Remada' };
    const withSets = (by: typeof pullover | typeof plank, sets: ActiveSession['exercises'][number]['sets']): ActiveSession => {
      const s = state('serie');
      return { ...s, exercises: s.exercises.map((e, i) => (i === 3 ? { ...by, sets, restSeconds: e.restSeconds } : e)) };
    };
    const reps = withSets(pullover, [{ reps: 12, loadKg: 20, completedAt: at }, { reps: 12, loadKg: 20 }]);
    const time = withSets(plank, [{ durationSeconds: 45, completedAt: at }, { durationSeconds: 45 }]);
    const pair = (s: ActiveSession) => s.exercises.slice(3, 5).map(({ exerciseId, sets, replaced, swappedFrom }) => ({ exerciseId, sets, replaced, from: swappedFrom?.exerciseId }));
    const done = { reps: 12, loadKg: 20, completedAt: at };
    // The same whatever the measures: the new one has the values of its last session, or the app's own.
    const toRow = swapExercise(reps, 3, row, { reps: 8, loadKg: 40 });
    expect(pair(toRow)).toEqual([{ exerciseId: pullover.exerciseId, sets: [done], replaced: true, from: undefined }, { exerciseId: 'row', sets: [{ reps: 8, loadKg: 40 }], replaced: undefined, from: pullover.exerciseId }]);
    expect(toRow.exercises).toHaveLength(8);
    expect(toRow.current).toBe(4);
    expect(pair(swapExercise(reps, 3, plank))[1]!.sets).toEqual([{ durationSeconds: 60 }]);
    expect(pair(swapExercise(reps, 3, plank, { durationSeconds: 40 }))[1]!.sets).toEqual([{ durationSeconds: 40 }]);
    expect(pair(swapExercise(time, 3, row))).toMatchObject([{ exerciseId: 'plank', sets: [{ durationSeconds: 45, completedAt: at }] }, { exerciseId: 'row', sets: [{ reps: 12 }] }]);
    // Without a set done it only takes the place.
    expect(swapExercise(withSets(pullover, [{ reps: 10 }, { reps: 10 }]), 3, row).exercises).toHaveLength(7);
    expect(swapExercise(withSets(pullover, [{ reps: 10 }, { reps: 10 }]), 3, row).exercises[3]).toMatchObject({ exerciseId: 'row', sets: [{ reps: 10 }, { reps: 10 }] });
  });

  it('[RF-SAU-EXECUCAO-005] C10 Trocar com todas as séries feitas (regra)', () => {
    const s = state('serie');
    const { restSeconds: _rest, sets: _sets, ...pullover } = s.exercises[3]!;
    const done = [12, 12, 10].map((reps) => ({ reps, loadKg: 20, completedAt: new Date(NOW).toISOString() }));
    const started: ActiveSession = { ...s, exercises: s.exercises.map((e, i) => (i === 3 ? { ...e, sets: done } : e)) };
    const swapped = swapExercise(started, 3, { ...pullover, exerciseId: 'plank', exerciseName: 'Prancha', logType: 'duration' });
    expect(swapped.exercises[3]).toMatchObject({ exerciseId: pullover.exerciseId, sets: done, replaced: true });
    expect(swapped.exercises[4]).toMatchObject({ exerciseId: 'plank', sets: [{ durationSeconds: 60 }] });
    expect(swapped.exercises[4]!.sets).toHaveLength(1);
    // Back to it (C11), also after a second swap: the three sets done, without the one the new exercise got.
    expect(swapExercise(swapped, 4, pullover).exercises[3]!.sets).toEqual(done);
    const twice = swapExercise(swapped, 4, { ...pullover, exerciseId: 'row', exerciseName: 'Remada' });
    expect(swapExercise(twice, 4, pullover).exercises[3]!.sets).toEqual(done);
    // A set the person added to the new one is to do in the old one.
    expect(swapExercise(addSet(swapped, 4), 4, pullover).exercises[3]!.sets).toHaveLength(5);
  });

  it('[RF-SAU-EXECUCAO-005] C11 Voltar ao exercício trocado (regra)', () => {
    const at = new Date(NOW).toISOString();
    const s = state('serie');
    const { restSeconds: _rest, sets: _sets, ...pullover } = s.exercises[3]!;
    const started: ActiveSession = { ...s, exercises: s.exercises.map((e, i) => (i === 3 ? { ...e, sets: [{ reps: 10, loadKg: 16, completedAt: at }, { reps: 12, loadKg: 14 }, { reps: 12, loadKg: 14 }] } : e)) };
    const row = { ...pullover, exerciseId: 'row', exerciseName: 'Remada' };
    const back = swapExercise(swapExercise(started, 3, row), 4, pullover);
    expect(back.exercises).toHaveLength(7);
    expect(back.current).toBe(3);
    expect(back.exercises[3]).toMatchObject({ exerciseId: pullover.exerciseId, sets: [{ reps: 10, loadKg: 16, completedAt: at }, { reps: 10, loadKg: 16 }, { reps: 10, loadKg: 16 }] });
    expect(back.exercises[3]!.replaced).toBeUndefined();
    expect(sessionChanges(back)).toMatchObject({ swaps: [], setCounts: [] });
    // The superset and the rest changed while the other had the place stay: the service refuses a group of one.
    const linked = linkSuperset(swapExercise(started, 3, row), 4);
    const rested: ActiveSession = { ...linked, exercises: linked.exercises.map((e, i) => (i === 4 ? { ...e, restSeconds: 75, restChanged: true } : e)) };
    const joined = swapExercise(rested, 4, pullover);
    expect(supersetOf(joined, 3).slice(0, 2)).toEqual([3, 4]);
    expect(joined.exercises[3]).toMatchObject({ restSeconds: 75, restChanged: true });
  });

  it('[RF-SAU-EXECUCAO-005] C12 Exercício trocado que ficou na sessão: o resumo diz uma troca, e o superset e o descanso contam só o novo (regra)', () => {
    const at = new Date(NOW).toISOString();
    const s = state('superset');
    const curl = s.exercises.findIndex((e) => e.exerciseName === 'Rosca direta');
    const { restSeconds: _rest, sets: _sets, ...by } = s.exercises[curl]!;
    const started: ActiveSession = {
      ...s,
      rest: { endsAt: NOW + 60_000, totalSeconds: 60, exercise: curl },
      exercises: s.exercises.map((e, i) => (i === curl ? { ...e, sets: [{ reps: 10, completedAt: at }, { reps: 10 }] } : e)),
    };
    const before = groupRest(started, curl);
    const swapped = swapExercise(started, curl, { ...by, exerciseId: 'hammer', exerciseName: 'Rosca martelo' });
    expect(sessionChanges(swapped)).toMatchObject({ swaps: [{ from: 'Rosca direta', to: 'Rosca martelo' }], supersets: [], supersetsUndone: [], setCounts: [] });
    expect(sessionChanges(addSet(swapped, curl + 1)).setCounts).toEqual([]);
    expect(supersetNow(swapped, curl + 1)).toEqual([curl + 1, curl + 2]);
    expect(supersetNow(swapped, curl)).toEqual([curl]);
    expect(groupRest(swapped, curl + 1)).toBe(before);
    expect(swapped.rest?.exercise).toBe(curl + 1);
    // The supersets of the workout still match the session.
    const workout = s.exercises.map((e) => ({ exerciseId: e.swappedFrom?.exerciseId ?? e.exerciseId, supersetGroup: e.supersetGroup ?? null }));
    expect(withWorkoutSupersets(swapped, workout)).toBe(swapped);
    const linked = linkSuperset(unlinkSuperset(swapped, curl + 1), curl - 1);
    expect(linked.exercises.slice(curl - 1, curl + 2).map((e) => e.supersetGroup)).toEqual(Array(3).fill(linked.exercises[curl]!.supersetGroup));
  });

  it('[RF-SAU-EXECUCAO-005] C09 Trocar com séries já feitas: os valores da última sessão chegam depois, sem mexer no que a pessoa já fez (regra)', () => {
    const at = new Date(NOW).toISOString();
    const { restSeconds, sets: _sets, ...pullover } = state('serie').exercises[3]!;
    const row = { ...pullover, exerciseId: 'row', exerciseName: 'Remada', restSeconds };
    const s: ActiveSession = { ...state('serie'), exercises: [{ ...row, sets: [{ reps: 9, completedAt: at }, { reps: 12 }, { reps: 12, loadKg: 30 }] }] };
    expect(withLastValues(s, 'row', { reps: 8, loadKg: 40 }).exercises[0]!.sets).toEqual([{ reps: 9, completedAt: at }, { reps: 8, loadKg: 40 }, { reps: 12, loadKg: 30 }]);
    expect(withLastValues(s, 'other', { reps: 8 })).toBe(s);
  });

  it('[RF-SAU-EXECUCAO-005] C03 Adicionar exercício na hora: trocado depois, continua adicionado (regra)', () => {
    const { sets: _sets, ...pullover } = state('serie').exercises[3]!;
    const added = addExerciseAfter(state('serie'), 3, { ...pullover, exerciseId: 'plank', exerciseName: 'Prancha', logType: 'duration' });
    expect(added.exercises[4]!.sets).toEqual([{ durationSeconds: 60 }, { durationSeconds: 60 }, { durationSeconds: 60 }]);
    const swapped = swapExercise(added, 4, { ...pullover, exerciseId: 'row', exerciseName: 'Remada' }).exercises[4]!;
    expect(swapped.added).toBe(true);
    expect(swapped.swappedFrom).toBeUndefined();
  });

  it('[RF-SAU-EXECUCAO-005] C06 Exercício com registro e não concluído (regra)', () => {
    const steps = sessionSteps(state('superset'), 5);
    expect(steps.map((x) => x.status)).toEqual(['done', 'partial', 'done', 'done', 'skipped', 'current', 'partial', 'pending']);
    expect(steps[7]!.summary).toBe(true);
  });

  it('[RF-SAU-EXECUCAO-005] C07 Mudar o superset na sessão (regra)', () => {
    const apart = unlinkSuperset(state('superset'), 5);
    expect(supersetOf(apart, 5).length).toBeLessThan(2);
    expect(sessionChanges(apart)).toMatchObject({ supersets: [], supersetsUndone: [['Rosca direta', 'Tríceps corda']] });
    // Together again, as in the workout: nothing to take.
    const together = linkSuperset(apart, 5);
    expect(supersetOf(together, 6)).toEqual([5, 6]);
    expect(sessionChanges(together)).toMatchObject({ supersets: [], supersetsUndone: [] });
    expect(hasChanges(together)).toBe(false);
    // One more in the superset of the workout: it changed, it was not undone.
    const larger = linkSuperset(state('superset'), 4);
    expect(sessionChanges(larger).supersets).toHaveLength(1);
    expect(sessionChanges(larger).supersetsUndone).toEqual([]);
  });

  it('[RF-SAU-EXECUCAO-005] C07 Mudar o superset na sessão: de 2 a 4 exercícios (regra)', () => {
    const s = state('serie');
    const alone = { ...s, exercises: s.exercises.map((e) => ({ ...e, supersetGroup: null })) };
    const four = linked(alone, [0, 1, 2]);
    expect(supersetOf(four, 0)).toEqual([0, 1, 2, 3]);
    expect(canLinkSuperset(four, 3)).toBe(false);
    expect(linkSuperset(four, 3)).toBe(four);
    // Two groups of 3 do not join either; a pair with a pair does.
    const threes = linked(alone, [0, 1, 3, 4]);
    expect(linkSuperset(threes, 2)).toBe(threes);
    const pairs = linked(alone, [0, 2]);
    expect(supersetOf(linkSuperset(pairs, 1), 0)).toEqual([0, 1, 2, 3]);
    expect(canLinkSuperset(alone, alone.exercises.length - 1)).toBe(false);
  });

  it('[RF-SAU-EXECUCAO-005] C07 Mudar o superset na sessão: exercício adicionado no meio do grupo (regra)', () => {
    const s = state('serie');
    const alone = { ...s, exercises: s.exercises.map((e) => ({ ...e, supersetGroup: null })) };
    const squat = { exerciseId: 'back-squat', exerciseName: 'Agachamento livre', restSeconds: 90 } as Parameters<typeof addExerciseAfter>[2];
    const groups = (x: ActiveSession) => x.exercises.slice(0, 5).map((e) => e.supersetGroup ?? null);
    const four = linked(alone, [0, 1, 2]);
    const [a, b, added, c, d] = groups(addExerciseAfter(four, 1, squat));
    expect([a === b, added, c === d, a === c]).toEqual([true, null, true, false]);
    expect(groups(addExerciseAfter(linkSuperset(alone, 0), 0, squat)).slice(0, 3)).toEqual([null, null, null]);
  });

  it('[RF-SAU-EXECUCAO-007] C06 Corrigir uma série no resumo (regra)', () => {
    const s = state('resumo');
    const heavier = { ...s, exercises: s.exercises.map((e, i) => (i === 3 ? { ...e, sets: e.sets.map((x, k) => (k === 0 ? { ...x, loadKg: 16 } : x)) } : e)) };
    // 2 kg more in each of the two dumbbells, 14 times.
    expect(summarize(heavier, NOW).volumeKg - summarize(s, NOW).volumeKg).toBe(56);
  });

  it('[RF-SAU-EXECUCAO-008] C02 Atualizar o treino com as mudanças: o adicionado ou trocado hoje e pulado não aparece (regra)', () => {
    const s = state('serie');
    expect(hasChanges(s)).toBe(false);
    const squat = { exerciseId: 'back-squat', exerciseName: 'Agachamento livre', restSeconds: 90 } as Parameters<typeof addExerciseAfter>[2];
    const added = addExerciseAfter(s, 3, squat, {});
    expect(sessionChanges(added).added).toEqual(['Agachamento livre']);
    expect(hasChanges(skipExercise(added, 4))).toBe(false);
    const swapped = { ...s, exercises: s.exercises.map((e, i) => (i === 3 ? { ...e, exerciseName: 'Puxada na polia', restChanged: true, setsChanged: true, swappedFrom: { exerciseId: e.exerciseId, exerciseName: e.exerciseName } } : e)) };
    expect(sessionChanges(swapped)).toMatchObject({ swaps: [{ from: 'Pullover com halter', to: 'Puxada na polia' }], setCounts: [{ name: 'Puxada na polia', count: swapped.exercises[3]!.sets.length }] });
    expect(hasChanges(skipExercise(swapped, 3))).toBe(false);
    // In a superset, the swapped and skipped one counts by the exercise of the workout.
    const together = skipExercise(linkSuperset(swapped, 3), 3);
    expect(sessionChanges(together).supersets).toContainEqual(['Pullover com halter', s.exercises[4]!.exerciseName]);
  });

  it('[RF-SAU-EXECUCAO-008] C08 O resumo diz cada mudança: séries, exercício no meio de um superset (regra)', () => {
    const s = state('superset');
    const sets = s.exercises[3]!.sets.length;
    const more = addSet(s, 3);
    expect(sessionChanges(more).setCounts).toEqual([{ name: s.exercises[3]!.exerciseName, count: sets + 1 }]);
    // As many as in the workout again: no change.
    expect(hasChanges(removeSet(more, 3, sets))).toBe(false);
    // Added in the middle of the superset, it takes it apart, and the summary says both.
    const squat = { exerciseId: 'back-squat', exerciseName: 'Agachamento livre', restSeconds: 90 } as Parameters<typeof addExerciseAfter>[2];
    expect(sessionChanges(addExerciseAfter(s, 5, squat, {}))).toMatchObject({ added: ['Agachamento livre'], supersets: [], supersetsUndone: [['Rosca direta', 'Tríceps corda']] });
    // A session regrouped by a version from before does not know what the workout had: its supersets are still listed.
    const { workoutSupersets: _kept, ...older } = linkSuperset(s, 4);
    expect(sessionChanges(older).supersets).toHaveLength(1);
    expect(sessionChanges(older).supersetsUndone).toEqual([]);
  });

  it('[RF-SAU-EXECUCAO-011] C01 Pausar o treino: os dois relógios param (regra)', () => {
    const paused = pauseWorkout(running(), NOW);
    expect(elapsedMs(paused, NOW + 10 * MIN)).toBe(CLOCK);
    expect(restLeftMs(paused.rest!, NOW + 10 * MIN)).toBe(40_000);
    // Already paused: the start of the pause does not move.
    expect(pauseWorkout(paused, NOW + MIN)).toBe(paused);
  });

  it('[RF-SAU-EXECUCAO-011] C02 Retomar: a pausa não entra na duração (regra)', () => {
    const resumed = resumeWorkout(pauseWorkout(running(), NOW), NOW + 10 * MIN);
    expect(resumed).toMatchObject({ pausedSeconds: 600, pausedAt: null });
    expect(elapsedMs(resumed, NOW + 10 * MIN)).toBe(CLOCK);
    expect(restLeftMs(resumed.rest!, NOW + 10 * MIN)).toBe(40_000);
    expect(summarize(resumed, NOW + 10 * MIN).durationMinutes).toBe(32);
    // Saved while still paused: the pause running is out too.
    expect(summarize(pauseWorkout(running(), NOW), NOW + 10 * MIN).durationMinutes).toBe(32);
  });

  it('[RF-SAU-EXECUCAO-011] C02 Retomar: o descanso pausado à parte continua em pausa (regra)', () => {
    const rest = toggleRest(running(), NOW);
    const resumed = resumeWorkout(pauseWorkout(rest, NOW), NOW + MIN);
    expect(resumed.rest?.paused).toEqual({ leftMs: 40_000, by: 'rest' });
    // "Retomar" in the rest panel of a paused workout resumes both.
    const both = toggleRest(pauseWorkout(running(), NOW), NOW + MIN);
    expect(both.pausedAt).toBeNull();
    expect(both.rest).toMatchObject({ endsAt: NOW + MIN + 40_000 });
    expect(both.rest?.paused).toBeUndefined();
  });

  it('[RF-SAU-EXECUCAO-012] C01 Aumentar (regra)', () => {
    expect(suggest([12, 12, 12], [13, 12, 12], [12, 12, 14])).toEqual({ kind: 'raise', loadKg: 15, currentKg: 14 });
    // Barbells and machines go up 2,5 kg.
    expect(suggestLoad(sessionsAt(40, TARGET, TARGET, TARGET), TARGET, 'barbell')?.loadKg).toBe(42.5);
    // The load went up in the last session: it is not three sessions at the same load yet.
    expect(suggestLoad([...sessionsAt(15, TARGET), ...sessionsAt(14, TARGET, TARGET).map((x) => ({ ...x, performedAt: '2026-11-01T10:00:00Z' }))], TARGET, 'dumbbell_pair')).toEqual({ kind: 'keep', loadKg: 15, currentKg: 15, newLoad: true });
  });

  it('[RF-SAU-EXECUCAO-012] C02 Diminuir (regra)', () => {
    expect(suggest([10, 10, 12], [11, 9, 12], [12, 12, 12])).toEqual({ kind: 'lower', loadKg: 13, currentKg: 14 });
    expect(suggest([10, 10, 12], [12, 12, 12], [10, 10, 10])?.kind).toBe('keep');
  });

  it('[RF-SAU-EXECUCAO-012] C03 Manter (regra)', () => {
    expect(suggest([12, 12, 11], [12, 12, 12], [12, 12, 12])).toEqual({ kind: 'keep', loadKg: 14, currentKg: 14 });
  });

  it('[RF-SAU-EXECUCAO-012] C04 Histórico insuficiente (regra)', () => {
    expect(suggest([12, 12, 12], [12, 12, 12])).toBeNull();
    expect(suggestLoad(sessionsAt(14, TARGET, TARGET, TARGET), [undefined, undefined], 'dumbbell_pair')).toBeNull();
    expect(suggestLoad(sessionsAt(0, TARGET, TARGET, TARGET), TARGET, 'bodyweight')).toBeNull();
  });
});
