import { describe, expect, it } from 'vitest';
import { EX, PEOPLE, makeHarness, type Harness, type Persona } from './helpers.ts';

const BOX_STEP = {
  name: 'Subida no caixote com mochila',
  primaryMuscles: ['quadriceps', 'glutes'],
  secondaryMuscles: [],
  equipment: 'other',
  logType: 'weight_reps',
};

const createBoxStep = (h: Harness, who: Persona = PEOPLE.marina) =>
  h.created(who, 'CreateCustomExercise', BOX_STEP);

describe('RF-SAU-EXERCICIO-003 Exercício personalizado da família', () => {
  it('[RF-SAU-EXERCICIO-003] C01 Criar', async () => {
    const h = await makeHarness();
    const exerciseId = await createBoxStep(h);
    const doc = h.doc<Record<string, unknown>>('EXERCISE', exerciseId);
    // Da família: sem dono (memberId null), visível a todos os membros; quem criou fica registrado.
    expect(doc).toMatchObject({ name: BOX_STEP.name, memberId: null, equipment: 'other', logType: 'weight_reps', createdBy: 'marina' });
    expect(h.lastEvent()).toMatchObject({ type: 'mfp.health.CustomExerciseCreated.v1', subject: 'family/familia-guilherme' });
    // Outro membro já usa o exercício num treino.
    await h.ok(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'Pernas 1', exercises: [{ exerciseId, sets: [{ reps: 10, loadKg: 8 }] }] });
  });

  it('[RF-SAU-EXERCICIO-003] C02 Campos mínimos', async () => {
    const h = await makeHarness();
    const { logType: _omit, ...noLogType } = BOX_STEP;
    expect((await h.send(PEOPLE.marina, 'CreateCustomExercise', noLogType)).status).toBe(400);
    expect((await h.send(PEOPLE.marina, 'CreateCustomExercise', { ...BOX_STEP, name: '' })).status).toBe(400);
    expect((await h.send(PEOPLE.marina, 'CreateCustomExercise', { ...BOX_STEP, name: ' ' })).status).toBe(400);
    expect(h.repo.docs.size).toBe(0);
    expect(h.repo.outbox).toHaveLength(0);
  });

  it('[RF-SAU-EXERCICIO-003] C03 Sem grupo muscular', async () => {
    const h = await makeHarness();
    const exerciseId = await h.created(PEOPLE.marina, 'CreateCustomExercise', {
      ...BOX_STEP,
      primaryMuscles: [],
    });
    expect(h.doc('EXERCISE', exerciseId)).toMatchObject({ primaryMuscles: [], secondaryMuscles: [] });
  });

  it('[RF-SAU-EXERCICIO-003] C05 Exercício por tempo (proposta, 2026-12-24)', async () => {
    const h = await makeHarness();
    const create = (extra: object) => h.created(PEOPLE.marina, 'CreateCustomExercise', { ...BOX_STEP, name: 'Cadeirinha na parede', equipment: 'bodyweight', ...extra });
    const modeOf = (id: string) => h.doc<{ timerMode?: string }>('EXERCISE', id)?.timerMode;
    const wallSit = await create({ logType: 'duration', timerMode: 'countdown' });
    expect(modeOf(wallSit)).toBe('countdown');
    expect(modeOf(await create({ logType: 'duration', timerMode: 'stopwatch' }))).toBe('stopwatch');
    // Um app antigo não manda o modo; distância e tempo é sempre cronômetro; sem tempo, não há modo.
    expect(modeOf(await create({ logType: 'duration' }))).toBe('countdown');
    expect(modeOf(await create({ logType: 'distance_duration', timerMode: 'countdown' }))).toBe('stopwatch');
    expect(modeOf(await create({ logType: 'reps', timerMode: 'countdown' }))).toBeUndefined();
    expect((await h.send(PEOPLE.marina, 'CreateCustomExercise', { ...BOX_STEP, logType: 'duration', timerMode: 'timer' })).status).toBe(400);

    // Editar: o modo fica quando só o nome muda, acompanha a escolha nova e some quando deixa de ser por tempo.
    const edit = (patch: object) => h.ok(PEOPLE.marina, 'UpdateCustomExercise', { exerciseId: wallSit, ...patch });
    await edit({ timerMode: 'stopwatch' });
    await edit({ name: 'Cadeirinha' });
    expect(modeOf(wallSit)).toBe('stopwatch');
    await edit({ logType: 'distance_duration' });
    await edit({ logType: 'duration' });
    expect(modeOf(wallSit)).toBe('countdown');
    await edit({ logType: 'reps' });
    expect(h.doc('EXERCISE', wallSit)).not.toHaveProperty('timerMode');
  });
});

describe('RF-SAU-EXERCICIO-004 Editar e excluir exercício personalizado', () => {
  it('[RF-SAU-EXERCICIO-004] C01 Editar', async () => {
    const h = await makeHarness();
    const exerciseId = await createBoxStep(h);
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', {
      memberId: 'guilherme',
      name: 'Pernas 1',
      exercises: [{ exerciseId, sets: [{ reps: 10, loadKg: 8 }] }],
    });
    await h.ok(PEOPLE.guilherme, 'LogWorkoutSession', {
      memberId: 'guilherme',
      sessionId: 'S-OLD',
      workoutId,
      performedAt: '2026-12-07T18:00:00.000Z',
      exercises: [{ exerciseId, sets: [{ setIndex: 0, reps: 10, loadKg: 8 }] }],
    });
    await h.ok(PEOPLE.guilherme, 'UpdateCustomExercise', { exerciseId, name: 'Step-up com mochila' });
    // O treino guarda só o id: mostra o nome novo; a sessão guardou o nome de quando foi feita.
    expect(h.doc<{ exercises: Array<{ exerciseId: string }> }>('WORKOUT', workoutId)?.exercises[0]?.exerciseId).toBe(exerciseId);
    expect(h.doc('EXERCISE', exerciseId)).toMatchObject({ name: 'Step-up com mochila' });
    expect(h.doc<{ exercises: Array<{ exerciseName: string }> }>('SESSION', 'S-OLD')?.exercises[0]?.exerciseName).toBe(BOX_STEP.name);
    expect(h.events()).toContain('CustomExerciseUpdated');
  });

  it('[RF-SAU-EXERCICIO-004] C02 Excluir em uso', async () => {
    const h = await makeHarness();
    const exerciseId = await createBoxStep(h);
    const uses = (memberId: string, name: string) =>
      h.created(PEOPLE.guilherme, 'CreateWorkout', {
        memberId,
        name,
        exercises: [
          { exerciseId: EX.squat, sets: [{ reps: 8, loadKg: 60 }] },
          { exerciseId, sets: [{ reps: 10, loadKg: 8 }] },
        ],
      });
    const a = await uses('guilherme', 'Pernas 1');
    const b = await uses('marina', 'Pernas M');
    await h.ok(PEOPLE.marina, 'LogWorkoutSession', {
      memberId: 'marina',
      sessionId: 'S-M',
      workoutId: b,
      performedAt: '2026-12-07T18:00:00.000Z',
      exercises: [{ exerciseId, sets: [{ setIndex: 0, reps: 10, loadKg: 8 }] }],
    });
    // "Ele sai de 2 treinos. As sessões já registradas ficam." (a contagem vem dos treinos, antes de confirmar).
    await h.ok(PEOPLE.guilherme, 'DeleteCustomExercise', { exerciseId });
    expect(h.lastEvent()?.data).toMatchObject({ removedFromWorkoutIds: [a, b].sort() });
    for (const id of [a, b]) {
      expect(h.doc<{ exercises: Array<{ exerciseId: string }> }>('WORKOUT', id)?.exercises.map((e) => e.exerciseId)).toEqual([EX.squat]);
    }
    expect(h.doc('EXERCISE', exerciseId)).toBeUndefined();
    expect(h.doc('SESSION', 'S-M')).toBeDefined();
  });

  it('[RF-SAU-EXERCICIO-004] C03 Exercício base não é editável', async () => {
    const h = await makeHarness();
    expect(await h.refused(PEOPLE.guilherme, 'UpdateCustomExercise', { exerciseId: EX.pullover, name: 'Outro' })).toBe('base-exercise-not-editable');
    expect(await h.refused(PEOPLE.guilherme, 'DeleteCustomExercise', { exerciseId: EX.pullover })).toBe('base-exercise-not-editable');
    // "Duplicar como exercício da família"
    const exerciseId = await h.created(PEOPLE.guilherme, 'CreateCustomExercise', {
      name: 'Pullover com halter (banco declinado)',
      primaryMuscles: ['back', 'chest'],
      secondaryMuscles: ['triceps'],
      equipment: 'dumbbell_single',
      logType: 'weight_reps',
      duplicatedFrom: EX.pullover,
    });
    expect(h.doc('EXERCISE', exerciseId)).toMatchObject({ duplicatedFrom: EX.pullover });
  });

  it('dependente com conta altera só os exercícios que criou', async () => {
    const h = await makeHarness();
    const exerciseId = await createBoxStep(h);
    expect(await h.refused(PEOPLE.lia, 'UpdateCustomExercise', { exerciseId, name: 'X' }, 403)).toBe('dependent-own-exercises-only');
    const own = await createBoxStep(h, PEOPLE.lia);
    await h.ok(PEOPLE.lia, 'UpdateCustomExercise', { exerciseId: own, name: 'Caixote da Lia' });
  });

  it('exercício único de um treino não é excluído sem ajustar o treino', async () => {
    const h = await makeHarness();
    const exerciseId = await createBoxStep(h);
    await h.simpleWorkout('guilherme', 'Só caixote', exerciseId);
    expect(await h.refused(PEOPLE.guilherme, 'DeleteCustomExercise', { exerciseId }, 409)).toBe('exercise-is-only-exercise-of-workout');
  });
});
