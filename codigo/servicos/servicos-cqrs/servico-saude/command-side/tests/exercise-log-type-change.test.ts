// A review of the base catalog may change the log type of an exercise (ART-EXERCICIOS 2026-12-24 did it to 14). What the
// family saved before keeps working: the workout can still be edited and the saved session corrected.
import { describe, expect, it } from 'vitest';
import type { Session, Workout } from '../src/domain/model.ts';
import { EX, FAMILY, PEOPLE, makeHarness, type Harness } from './helpers.ts';

/** By repetitions until 2026-12-24, by time since then. */
const NOW_TIMED = 'mountain-climbers';
/** The other way round. */
const NOW_REPS = 'superman';

const put = (h: Harness, kind: string, id: string, doc: object) => h.repo.docs.set(`${FAMILY}|${kind}|${id}`, doc as never);

/** A workout saved with the old catalog: 3 × 20 mountain climbers and 2 × 30 s of superman. */
const savedBefore = async (h: Harness): Promise<string> => {
  const id = await h.workoutA('guilherme');
  const workout = h.doc<Workout>('WORKOUT', id) as Workout;
  const old = { restSeconds: 60, supersetGroup: null };
  put(h, 'WORKOUT', id, {
    ...workout,
    exercises: [
      ...workout.exercises,
      { ...old, exerciseId: NOW_TIMED, sets: [{ reps: 20 }, { reps: 20 }, { reps: 20 }] },
      { ...old, exerciseId: NOW_REPS, sets: [{ durationSeconds: 30 }, { durationSeconds: 30 }] },
    ],
  });
  return id;
};

const inputOf = (w: Workout) => w.exercises.map((e) => ({ exerciseId: e.exerciseId, sets: e.sets, restSeconds: e.restSeconds, supersetGroup: e.supersetGroup }));

describe('Exercício que mudou de tipo de registro no catálogo', () => {
  it('o treino salvo antes continua editável: a série recebe o alvo padrão do tipo novo (DEC-645)', async () => {
    const h = await makeHarness();
    const workoutId = await savedBefore(h);
    const exercises = inputOf(h.doc<Workout>('WORKOUT', workoutId) as Workout);
    await h.ok(PEOPLE.guilherme, 'UpdateWorkout', { workoutId, name: 'Novo nome', exercises });
    const saved = h.doc<Workout>('WORKOUT', workoutId) as Workout;
    expect(saved.name).toBe('Novo nome');
    expect(saved.exercises[2]?.sets).toEqual([{ durationSeconds: 60 }, { durationSeconds: 60 }, { durationSeconds: 60 }]);
    expect(saved.exercises[3]?.sets).toEqual([{ reps: 12 }, { reps: 12 }]);
  });

  it('exercício novo no treino com o alvo do tipo errado continua recusado', async () => {
    const h = await makeHarness();
    const workoutId = await h.workoutA('guilherme');
    const exercises = [...inputOf(h.doc<Workout>('WORKOUT', workoutId) as Workout), { exerciseId: EX.plank, sets: [{ reps: 12 }] }];
    expect(await h.refused(PEOPLE.guilherme, 'UpdateWorkout', { workoutId, name: 'X', exercises })).toBe('set-target-required');
  });

  it('a sessão salva antes continua corrigível e guarda o tipo que tinha (RN-SAU-TREINO-006)', async () => {
    const h = await makeHarness();
    const at = h.clock.current.toISOString();
    await h.ok(PEOPLE.guilherme, 'FinishWorkoutSession', {
      memberId: 'guilherme', sessionId: 'S-BEFORE', workoutId: null, startedAt: at, finishedAt: at,
      exercises: [{ exerciseId: EX.pullUp, sets: [{ setIndex: 0, reps: 20, completedAt: at }] }],
    });
    const session = h.doc<Session>('SESSION', 'S-BEFORE') as Session;
    put(h, 'SESSION', 'S-BEFORE', { ...session, exercises: session.exercises.map((e) => ({ ...e, exerciseId: NOW_TIMED, logType: 'reps' })) });
    await h.ok(PEOPLE.guilherme, 'UpdateWorkoutSession', {
      sessionId: 'S-BEFORE',
      exercises: [{ exerciseId: NOW_TIMED, sets: [{ setIndex: 0, reps: 22, completedAt: at }] }],
    });
    expect((h.doc<Session>('SESSION', 'S-BEFORE') as Session).exercises[0]).toMatchObject({ logType: 'reps', sets: [{ reps: 22 }] });
  });
});
