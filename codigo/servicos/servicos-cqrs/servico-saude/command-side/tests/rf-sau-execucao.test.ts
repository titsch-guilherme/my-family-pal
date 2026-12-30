import { describe, expect, it } from 'vitest';
import type { Plan, Session, SessionExercise, Workout } from '../src/domain/model.ts';
import { EX, PEOPLE, START, THEO, makeHarness, minutes, type Harness, type Persona } from './helpers.ts';

interface Started {
  sessionId: string;
  revision: number;
  exercises: SessionExercise[];
}

interface Summary {
  durationMinutes: number;
  setCount: number;
  volumeKg: number;
  musclesPrimary: string[];
  musclesSecondary: string[];
  records: Array<{ exerciseId: string; exerciseName: string; kind: string; value: number; unit: string; sessionId: string }>;
  nextWorkoutId: string | null;
  createdWorkoutId: string | null;
}

/** Sets done in the stored session. */
const doneIn = (h: Harness, sessionId = 'S-1') =>
  (h.doc<Session>('SESSION', sessionId) as Session).exercises.reduce((sum, e) => sum + e.sets.filter((s) => s.completedAt !== undefined).length, 0);

const start = (h: Harness, workoutId: string | null, sessionId = 'S-1', memberId = 'guilherme', who: Persona = PEOPLE.guilherme) =>
  h.ok<Started>(who, 'StartWorkoutSession', { memberId, sessionId, workoutId });

const logSet = (h: Harness, values: object, sessionId = 'S-1', who: Persona = PEOPLE.guilherme) =>
  h.ok<{ revision: number; restSeconds: number }>(who, 'LogWorkoutSet', { sessionId, ...values });

/** Exercises of the stored session, as the client sends them back (draft or finish). */
const asInput = (session: Session) =>
  session.exercises.map((e) => ({
    exerciseId: e.exerciseId,
    sets: e.sets,
    restSeconds: e.restSeconds,
    supersetGroup: e.supersetGroup,
    ...(e.note ? { note: e.note } : {}),
    ...(e.skipped ? { skipped: true } : {}),
    ...(e.replaced ? { replaced: true } : {}),
  }));

const finishStored = (h: Harness, sessionId = 'S-1', extra: object = {}, memberId = 'guilherme', who: Persona = PEOPLE.guilherme) => {
  const session = h.doc<Session>('SESSION', sessionId) as Session;
  h.clock.current = new Date(h.clock.current.getTime() + minutes(1));
  return h.ok<Summary>(
    who,
    'FinishWorkoutSession',
    {
      memberId,
      sessionId,
      workoutId: session.workoutId,
      startedAt: session.startedAt,
      finishedAt: h.clock.current.toISOString(),
      exercises: asInput(session),
      ...extra,
    },
  );
};

const draft = (h: Harness, exercises: object[], extra: object = {}, sessionId = 'S-1') => {
  const session = h.doc<Session>('SESSION', sessionId) as Session;
  return h.ok<{ revision: number }>(PEOPLE.guilherme, 'UpdateWorkoutSessionDraft', { sessionId, revision: session.revision + 1, exercises, ...extra });
};

const pull1 = (h: Harness) =>
  h.created(PEOPLE.guilherme, 'CreateWorkout', {
    memberId: 'guilherme',
    name: 'Puxar 1',
    exercises: [
      { exerciseId: EX.pullover, sets: [{ reps: 12 }, { reps: 12 }, { reps: 12 }], restSeconds: 60 },
      { exerciseId: EX.row, sets: [{ reps: 10, loadKg: 40 }, { reps: 10, loadKg: 40 }] },
      { exerciseId: EX.pullUp, sets: [{ reps: 8 }, { reps: 8 }] },
    ],
  });

describe('RF-SAU-EXECUCAO-001 Iniciar sessão guiada', () => {
  it('[RF-SAU-EXECUCAO-001] C01 Iniciar o próximo dia do plano', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    await h.ok(PEOPLE.guilherme, 'SetWorkoutPlan', { memberId: 'guilherme', plan: { name: 'PPL', model: 'cycle', cycle: [{ workoutId }, { workoutId: null }] } });
    const session = await start(h, workoutId);
    expect(session.exercises.map((e) => e.exerciseId)).toEqual([EX.pullover, EX.row, EX.pullUp]);
    expect(h.doc<Session>('SESSION', 'S-1')).toMatchObject({ status: 'in_progress', mode: 'guided', workoutId, workoutName: 'Puxar 1', startedAt: START.toISOString() });
    expect(h.lastEvent()).toMatchObject({ type: 'mfp.health.WorkoutSessionStarted.v1', subject: 'member/guilherme' });
  });

  it('[RF-SAU-EXECUCAO-001] C02 Iniciar outro treino', async () => {
    const h = await makeHarness();
    const next = await pull1(h);
    const legs = await h.simpleWorkout('guilherme', 'Pernas 1', EX.squat);
    await h.ok(PEOPLE.guilherme, 'SetWorkoutPlan', { memberId: 'guilherme', plan: { name: 'PPL', model: 'cycle', cycle: [{ workoutId: next }, { workoutId: legs }] } });
    const session = await start(h, legs);
    expect(session.exercises.map((e) => e.exerciseId)).toEqual([EX.squat]);
  });

  it('[RF-SAU-EXECUCAO-001] C03 Treino livre', async () => {
    const h = await makeHarness();
    const session = await start(h, null);
    expect(session.exercises).toEqual([]);
    expect(h.doc<Session>('SESSION', 'S-1')).toMatchObject({ workoutId: null, workoutName: null });
  });

  it('[RF-SAU-EXECUCAO-001] C04 Já há uma sessão em andamento', async () => {
    const h = await makeHarness();
    await start(h, null, 'S-1');
    const reply = await h.send(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-2', workoutId: null });
    expect(reply.status).toBe(409);
    expect(reply.body.code).toBe('session-in-progress');
    expect(reply.body.errors?.[0]?.detail).toBe('S-1'); // para "Continuar a sessão"
    // "Descartar e começar outra"
    await h.ok(PEOPLE.guilherme, 'DiscardWorkoutSession', { sessionId: 'S-1' });
    await start(h, null, 'S-2');
  });
});

describe('RF-SAU-EXECUCAO-002 Registrar séries', () => {
  const withHistory = async (h: Harness) => {
    const workoutId = await pull1(h);
    await h.ok(PEOPLE.guilherme, 'LogWorkoutSession', {
      memberId: 'guilherme',
      sessionId: 'S-PREV',
      workoutId,
      performedAt: '2026-12-04T10:00:00.000Z',
      exercises: [{ exerciseId: EX.pullover, sets: [0, 1, 2].map((setIndex) => ({ setIndex, reps: 12, loadKg: 14 })) }],
    });
    return start(h, workoutId);
  };

  it('[RF-SAU-EXECUCAO-002] C01 Valores sugeridos', async () => {
    const h = await makeHarness();
    const session = await withHistory(h);
    expect(session.exercises[0]?.sets[0]).toEqual({ setIndex: 0, reps: 12, loadKg: 14 });
    // Com carga alvo no treino, o alvo vale.
    expect(session.exercises[1]?.sets[0]).toEqual({ setIndex: 0, reps: 10, loadKg: 40 });
  });

  it('[RF-SAU-EXECUCAO-002] C01 Valores sugeridos: a última sessão é a última no tempo, mesmo com outro fuso', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    // 22:00 in Sao Paulo is 01:00 of the next day in UTC: after the one of 23:00Z.
    for (const [sessionId, performedAt, loadKg] of [['S-LAST', '2026-12-04T22:00:00-03:00', 16], ['S-FIRST', '2026-12-04T23:00:00Z', 14]] as const) {
      await h.ok(PEOPLE.guilherme, 'LogWorkoutSession', { memberId: 'guilherme', sessionId, workoutId, performedAt, exercises: [{ exerciseId: EX.pullover, sets: [{ setIndex: 0, reps: 12, loadKg }] }] });
    }
    expect((await start(h, workoutId)).exercises[0]?.sets[0]).toMatchObject({ loadKg: 16 });
  });

  it('[RF-SAU-EXECUCAO-002] C02 Registrar com um toque', async () => {
    const h = await makeHarness();
    await withHistory(h);
    const result = await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
    const set = h.doc<Session>('SESSION', 'S-1')?.exercises[0]?.sets[0];
    expect(set).toMatchObject({ reps: 12, loadKg: 14, completedAt: START.toISOString() });
    expect(result).toMatchObject({ revision: 2, restSeconds: 60 });
    expect(doneIn(h)).toBe(1);
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[0]?.sets[1]?.completedAt).toBeUndefined();
  });

  it('[RF-SAU-EXECUCAO-002] C03 Ajustar antes de registrar', async () => {
    const h = await makeHarness();
    await withHistory(h);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 14 });
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[0]?.sets[0]).toMatchObject({ reps: 10, loadKg: 14 });
  });

  it('[RF-SAU-EXECUCAO-002] C04 Registrar pela tecla de envio do teclado', async () => {
    const h = await makeHarness();
    await withHistory(h);
    // A tecla de envio dispara o mesmo LogWorkoutSet do botão.
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 14 });
    expect(doneIn(h)).toBe(1);
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[0]?.sets[0]).toMatchObject({ reps: 10, loadKg: 14, completedAt: START.toISOString() });
  });

  it('[RF-SAU-EXECUCAO-002] C05 Registrar pelo check da linha', async () => {
    const h = await makeHarness();
    const session = await withHistory(h);
    const shown = session.exercises[0]?.sets[0] as { reps: number; loadKg: number };
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: shown.reps, loadKg: shown.loadKg });
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[0]?.sets[0]).toMatchObject({ reps: 12, loadKg: 14, completedAt: START.toISOString() });
  });

  it('[RF-SAU-EXECUCAO-002] C06 Peso corporal', async () => {
    const h = await makeHarness();
    await withHistory(h);
    await logSet(h, { exerciseIndex: 2, setIndex: 0, reps: 8, loadKg: 10 });
    // "Só repetições": nenhuma carga é guardada; sem repetições a série não vale.
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[2]?.sets[0]).toEqual({ setIndex: 0, reps: 8, completedAt: START.toISOString() });
    expect(await h.refused(PEOPLE.guilherme, 'LogWorkoutSet', { sessionId: 'S-1', exerciseIndex: 2, setIndex: 1, durationSeconds: 30 })).toBe('set-values-required');
  });

  it('[RF-SAU-EXECUCAO-002] C07 Corrigir série já registrada', async () => {
    const h = await makeHarness();
    await withHistory(h);
    const first = await logSet(h, { exerciseIndex: 1, setIndex: 0, reps: 10, loadKg: 40 });
    const fixed = await logSet(h, { exerciseIndex: 1, setIndex: 0, reps: 10, loadKg: 45 });
    expect(fixed.revision).toBeGreaterThan(first.revision);
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[1]?.sets[0]).toMatchObject({ setIndex: 0, reps: 10, loadKg: 45 });
    expect(doneIn(h)).toBe(1);
  });
});

describe('RF-SAU-EXECUCAO-002 Precisão da carga', () => {
  it('[RF-SAU-EXECUCAO-002] C11 Carga com duas casas decimais', async () => {
    const h = await makeHarness();
    await start(h, await pull1(h));
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 23.75 });
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[0]?.sets[0]?.loadKg).toBe(23.75);
  });
});

describe('RF-SAU-EXECUCAO-003 Séries a mais ou a menos na sessão', () => {
  it('[RF-SAU-EXECUCAO-003] C01 Acrescentar série', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    await start(h, workoutId);
    // "Adicionar série": nova série com os valores da última (o cliente preenche), registrada no índice seguinte.
    await logSet(h, { exerciseIndex: 1, setIndex: 2, reps: 10, loadKg: 40 });
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[1]?.sets).toHaveLength(3);
    expect(await h.refused(PEOPLE.guilherme, 'LogWorkoutSet', { sessionId: 'S-1', exerciseIndex: 1, setIndex: 9, reps: 10 })).toBe('set-index-out-of-range');
  });

  it('[RF-SAU-EXECUCAO-003] C02 Remover série', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    await start(h, workoutId);
    const session = h.doc<Session>('SESSION', 'S-1') as Session;
    const exercises = asInput(session).map((e, i) => (i === 1 ? { ...e, sets: e.sets.slice(0, 1) } : e));
    await draft(h, exercises);
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[1]?.sets).toHaveLength(1);
  });

  it('[RF-SAU-EXECUCAO-003] C03 O treino não muda sozinho', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    const before = h.doc<Workout>('WORKOUT', workoutId);
    await start(h, workoutId);
    await logSet(h, { exerciseIndex: 1, setIndex: 2, reps: 10, loadKg: 40 });
    const session = h.doc<Session>('SESSION', 'S-1') as Session;
    await draft(h, asInput(session).map((e, i) => (i === 0 ? { ...e, sets: e.sets.slice(0, 2) } : e)));
    await finishStored(h);
    expect(h.doc<Workout>('WORKOUT', workoutId)).toEqual(before);
  });
});

describe('RF-SAU-EXECUCAO-004 Descanso entre séries', () => {
  it('[RF-SAU-EXECUCAO-004] C01 Descanso automático', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    await start(h, workoutId);
    expect((await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 })).restSeconds).toBe(60);
  });

  it('[RF-SAU-EXECUCAO-004] C04 Treino visível fora do app (apps mobile)', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    await start(h, workoutId);
    // A Live Activity / notificação fixa é local (ADR-0039); o service só devolve o descanso a cronometrar e a revisão.
    const result = await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
    expect(result).toEqual({ revision: 2, restSeconds: 60 });
    expect(h.events()).not.toContain('WorkoutSetLogged');
  });

  it('[RF-SAU-EXECUCAO-004] C05 Web sem segundo plano', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    await start(h, workoutId);
    h.repo.outbox.length = 0;
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
    // Nenhum evento nem notificação sai do service durante o descanso: o aviso é só dentro do app.
    expect(h.repo.outbox).toHaveLength(0);
  });

  it('[RF-SAU-EXECUCAO-004] C06 Superset', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', {
      memberId: 'guilherme',
      name: 'Braços',
      exercises: [
        { exerciseId: EX.curl, sets: [{ reps: 10, loadKg: 30 }], restSeconds: 60, supersetGroup: 1 },
        { exerciseId: EX.pushdown, sets: [{ reps: 12, loadKg: 20 }], restSeconds: 90, supersetGroup: 1 },
      ],
    });
    await start(h, workoutId);
    expect((await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 })).restSeconds).toBe(0);
    expect((await logSet(h, { exerciseIndex: 1, setIndex: 0, reps: 12, loadKg: 20 })).restSeconds).toBe(150);
  });
});

describe('RF-SAU-EXECUCAO-005 Navegar, trocar, adicionar e pular exercícios', () => {
  it('[RF-SAU-EXECUCAO-005] C01 Ir para outro exercício', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    await start(h, workoutId);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
    await logSet(h, { exerciseIndex: 2, setIndex: 0, reps: 8 });
    const session = h.doc<Session>('SESSION', 'S-1') as Session;
    expect(session.exercises[0]?.sets[0]?.completedAt).toBeDefined();
    expect(session.exercises[2]?.sets[0]?.completedAt).toBeDefined();
  });

  it('[RF-SAU-EXECUCAO-005] C02 Trocar na hora', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    const before = h.doc<Workout>('WORKOUT', workoutId);
    await start(h, workoutId);
    const session = h.doc<Session>('SESSION', 'S-1') as Session;
    await draft(h, asInput(session).map((e, i) => (i === 1 ? { ...e, exerciseId: EX.oneArmRow, sets: e.sets.map(({ loadKg: _l, ...s }) => s) } : e)));
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[1]).toMatchObject({ exerciseId: EX.oneArmRow, equipment: 'dumbbell_single' });
    expect(h.doc<Workout>('WORKOUT', workoutId)).toEqual(before);
  });

  describe('[RF-SAU-EXECUCAO-005] C09 Trocar com séries já feitas', () => {
    /** "Puxar 1" with one set of the row done, saved with the session the edit returns; what the session and the workout have after it. */
    const swapped = async (edit: (own: ReturnType<typeof asInput>) => object[], extra: object = { updateWorkout: true }) => {
      const h = await makeHarness();
      const a = await pull1(h);
      const before = (h.doc<Workout>('WORKOUT', a) as Workout).exercises;
      await start(h, a);
      await logSet(h, { exerciseIndex: 1, setIndex: 0, reps: 10, loadKg: 40 });
      await draft(h, edit(asInput(h.doc<Session>('SESSION', 'S-1') as Session)));
      await finishStored(h, 'S-1', extra);
      return { before, session: h.doc<Session>('SESSION', 'S-1') as Session, exercises: (h.doc<Workout>('WORKOUT', a) as Workout).exercises };
    };
    const at = START.toISOString();
    const left = (row: ReturnType<typeof asInput>[number]) => ({ ...row, sets: row.sets.slice(0, 1), replaced: true });
    const taker = (row: object, sets: object[], more: object = {}) => ({ ...row, exerciseId: EX.oneArmRow, sets, replacesExerciseId: EX.row, ...more });

    it('as séries feitas ficam no antigo, e o novo toma o lugar dele no treino, com o número de séries que tinha', async () => {
      const { before, session, exercises } = await swapped(([a, b, c]) => [a!, left(b!), taker(b!, [{ setIndex: 0, reps: 8, loadKg: 20, completedAt: at }]), c!]);
      expect(session.exercises.map((e) => [e.exerciseId, e.sets.length, e.replaced ?? false])).toEqual([[EX.pullover, 3, false], [EX.row, 1, true], [EX.oneArmRow, 1, false], [EX.pullUp, 2, false]]);
      expect(session.exercises[1]!.sets[0]).toMatchObject({ reps: 10, loadKg: 40 });
      expect(exercises.map((e) => e.exerciseId)).toEqual([EX.pullover, EX.oneArmRow, EX.pullUp]);
      expect(exercises[1]!.sets).toEqual(before[1]!.sets.map(() => ({ reps: 8, loadKg: 20 })));
      expect([exercises[0], exercises[2]]).toEqual([before[0], before[2]]);
    });

    it('com um exercício adicionado entre os dois, ou outra troca depois, só o último toma o lugar', async () => {
      const one = [{ setIndex: 0, reps: 8, completedAt: at }];
      const added = { exerciseId: EX.squat, sets: one, replacesExerciseId: null };
      expect((await swapped(([a, b, c]) => [a!, left(b!), added, taker(b!, one), c!])).exercises.map((e) => e.exerciseId)).toEqual([EX.pullover, EX.squat, EX.oneArmRow, EX.pullUp]);
      const twice = await swapped(([a, b, c]) => [a!, left(b!), taker(b!, one, { replaced: true }), taker(b!, one, { exerciseId: EX.squat }), c!]);
      expect(twice.exercises.map((e) => [e.exerciseId, e.sets.length])).toEqual([[EX.pullover, 3], [EX.squat, twice.before[1]!.sets.length], [EX.pullUp, 2]]);
    });

    it('o novo pulado devolve o lugar ao antigo, e sem quem entre no lugar o treino não perde o exercício', async () => {
      const skipped = await swapped(([a, b, c]) => [a!, left(b!), taker(b!, [{ setIndex: 0, reps: 8 }], { skipped: true }), c!]);
      expect(skipped.exercises).toEqual(skipped.before);
      expect((await swapped(([a, b, c]) => [a!, left(b!), c!])).exercises.map((e) => e.exerciseId)).toEqual([EX.pullover, EX.row, EX.pullUp]);
    });

    it('num superset de 4, o antigo não conta para o limite nem para o descanso', async () => {
      const h = await makeHarness();
      await start(h, null);
      const one = (exerciseId: string, more: object = {}) => ({ exerciseId, sets: [{ setIndex: 0, reps: 10 }], restSeconds: 30, supersetGroup: 1, ...more });
      await draft(h, [one(EX.row, { sets: [{ setIndex: 0, reps: 10, completedAt: at }], replaced: true, replacesExerciseId: null }), one(EX.oneArmRow, { replacesExerciseId: null }), one(EX.squat), one(EX.curl), one(EX.pushdown)]);
      expect((await logSet(h, { exerciseIndex: 4, setIndex: 0, reps: 10 })).restSeconds).toBe(120);
    });
  });

  it('[RF-SAU-EXECUCAO-005] C03 Adicionar exercício na hora', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    await start(h, workoutId);
    const exercises = asInput(h.doc<Session>('SESSION', 'S-1') as Session);
    exercises.splice(1, 0, { exerciseId: 'lateral-raise', sets: [0, 1, 2].map((setIndex) => ({ setIndex, reps: 12 })), restSeconds: 90, supersetGroup: null });
    await draft(h, exercises);
    const session = h.doc<Session>('SESSION', 'S-1') as Session;
    expect(session.exercises.map((e) => e.exerciseId)).toEqual([EX.pullover, 'lateral-raise', EX.row, EX.pullUp]);
    expect(session.exercises[1]?.sets).toHaveLength(3);
  });

  it('[RF-SAU-EXECUCAO-005] C04 Pular exercício', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    await start(h, workoutId);
    await draft(h, asInput(h.doc<Session>('SESSION', 'S-1') as Session).map((e, i) => (i === 0 ? { ...e, skipped: true } : e)));
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[0]?.skipped).toBe(true);
    expect(await h.refused(PEOPLE.guilherme, 'UpdateWorkoutSessionDraft', { sessionId: 'S-1', revision: 1, exercises: [] }, 409)).toBe('stale-draft');
  });
});

describe('RF-SAU-EXECUCAO-006 Notas', () => {
  it('[RF-SAU-EXECUCAO-006] C01 Nota do exercício', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'Peito', exercises: [{ exerciseId: EX.inclinePress, sets: [{ reps: 10, loadKg: 20 }] }] });
    await start(h, workoutId);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 20 });
    await draft(h, asInput(h.doc<Session>('SESSION', 'S-1') as Session).map((e) => ({ ...e, note: 'banco no furo 3' })));
    await finishStored(h);
    // "Nota da última vez" é lida do histórico do exercício (QRY-GetExerciseHistory, query-side).
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[0]?.note).toBe('banco no furo 3');
  });

  it('[RF-SAU-EXECUCAO-006] C02 Nota geral', async () => {
    const h = await makeHarness();
    await start(h, null);
    await draft(h, [{ exerciseId: EX.bench, sets: [{ setIndex: 0, reps: 10, loadKg: 60, completedAt: START.toISOString() }] }]);
    await finishStored(h, 'S-1', { note: 'Treino bom, pouco tempo.' });
    expect(h.doc<Session>('SESSION', 'S-1')?.note).toBe('Treino bom, pouco tempo.');
    expect(JSON.stringify(h.repo.outbox)).not.toContain('Treino bom');
  });
});

describe('RF-SAU-EXECUCAO-007 Resumo da sessão', () => {
  it('[RF-SAU-EXECUCAO-007] C01 Resumo', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    await start(h, workoutId);
    for (const setIndex of [0, 1, 2]) await logSet(h, { exerciseIndex: 0, setIndex, reps: 12, loadKg: 14 });
    for (const setIndex of [0, 1]) await logSet(h, { exerciseIndex: 1, setIndex, reps: 10, loadKg: 40 });
    for (const setIndex of [0, 1]) await logSet(h, { exerciseIndex: 2, setIndex, reps: 8 });
    h.clock.current = new Date(START.getTime() + minutes(47));
    const summary = await finishStored(h);
    expect(summary).toMatchObject({ setCount: 7, durationMinutes: 48, volumeKg: 14 * 12 * 3 * 2 + 40 * 10 * 2, records: [], nextWorkoutId: null, createdWorkoutId: null });
    expect(summary.musclesPrimary).toEqual(expect.arrayContaining(['back']));
    expect(summary.musclesSecondary.some((m) => summary.musclesPrimary.includes(m))).toBe(false);
  });

  it('[RF-SAU-EXECUCAO-007] C02 Recordes em destaque', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    await h.ok(PEOPLE.guilherme, 'LogWorkoutSession', {
      memberId: 'guilherme', sessionId: 'S-PREV', workoutId, performedAt: '2026-12-04T10:00:00.000Z',
      exercises: [{ exerciseId: EX.row, sets: [{ setIndex: 0, reps: 10, loadKg: 40 }] }],
    });
    await start(h, workoutId);
    await logSet(h, { exerciseIndex: 1, setIndex: 0, reps: 10, loadKg: 45 });
    const summary = await finishStored(h);
    // Os recordes desta sessão vêm no resultado (o mesmo cálculo de QRY-GetWorkoutSessionSummary); o fato publicado
    // permite reprojetá-los.
    expect(summary.records).toEqual(
      expect.arrayContaining([expect.objectContaining({ exerciseId: EX.row, exerciseName: 'Remada curvada com barra', kind: 'max_load', value: 45, unit: 'kg', sessionId: 'S-1' })]),
    );
    expect(h.repo.outbox.filter((e) => e.type === 'mfp.health.WorkoutSessionCompleted.v1')).toHaveLength(2);
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises[1]?.sets[0]).toMatchObject({ loadKg: 45, reps: 10 });
  });

  it('[RF-SAU-EXECUCAO-007] C02 Recordes em destaque: a sessão anterior veio com outro fuso', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    // Text order would put this one after the session of today (10:00Z): 11:30 at +03:00 is 08:30Z.
    const performedAt = new Date(h.clock.current.getTime() - minutes(90) + minutes(180)).toISOString().replace('Z', '+03:00');
    await h.ok(PEOPLE.guilherme, 'LogWorkoutSession', { memberId: 'guilherme', sessionId: 'S-PREV', workoutId, performedAt, exercises: [{ exerciseId: EX.row, sets: [{ setIndex: 0, reps: 10, loadKg: 40 }] }] });
    await start(h, workoutId);
    await logSet(h, { exerciseIndex: 1, setIndex: 0, reps: 10, loadKg: 45 });
    expect((await finishStored(h)).records).toEqual(expect.arrayContaining([expect.objectContaining({ kind: 'max_load', value: 45, sessionId: 'S-1' })]));
  });

  it('[RF-SAU-EXECUCAO-007] C03 Séries não feitas', async () => {
    const h = await makeHarness();
    const workoutId = await pull1(h);
    await start(h, workoutId);
    for (const setIndex of [0, 1, 2]) await logSet(h, { exerciseIndex: 0, setIndex, reps: 12, loadKg: 14 });
    for (const setIndex of [0, 1]) await logSet(h, { exerciseIndex: 1, setIndex, reps: 10, loadKg: 40 });
    // "Concluir com 5 de 7 séries?" é perguntado no cliente, antes; o resultado traz as feitas.
    expect(await finishStored(h)).toMatchObject({ setCount: 5 });
    expect(h.doc<Session>('SESSION', 'S-1')?.exercises.reduce((sum, e) => sum + e.sets.length, 0)).toBe(7);
  });

  it('[RF-SAU-EXECUCAO-007] C04 Volume com halteres', async () => {
    const h = await makeHarness();
    await start(h, null);
    const completedAt = START.toISOString();
    await draft(h, [{ exerciseId: EX.inclinePress, sets: [0, 1, 2].map((setIndex) => ({ setIndex, reps: 12, loadKg: 14, completedAt })) }]);
    // Par de halteres: 14 × 12 × 2 × 3 = 1.008 kg.
    expect((await finishStored(h)).volumeKg).toBe(1008);
  });
});

describe('RF-SAU-EXECUCAO-008 Salvar ou descartar', () => {
  const cycleWith = async (h: Harness) => {
    const a = await pull1(h);
    const b = await h.simpleWorkout('guilherme', 'Pernas 1', EX.squat);
    const planId = await h.created(PEOPLE.guilherme, 'SetWorkoutPlan', { memberId: 'guilherme', plan: { name: 'AB', model: 'cycle', cycle: [{ workoutId: a }, { workoutId: b }] } });
    return { a, b, planId };
  };

  it('[RF-SAU-EXECUCAO-008] C01 Salvar', async () => {
    const h = await makeHarness();
    const { a, b, planId } = await cycleWith(h);
    await start(h, a);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
    const result = await finishStored(h);
    // O próximo treino do ciclo, depois do feito (RN-SAU-EXECUCAO-008).
    expect(result.nextWorkoutId).toBe(b);
    expect(h.doc<Plan>('PLAN', planId)?.lastPosition).toBe(0);
    expect(h.doc<Session>('SESSION', 'S-1')).toMatchObject({ status: 'completed', planId, planPosition: 0 });
    expect(h.events().at(-1)).toBe('WorkoutSessionCompleted');
  });

  it('[RF-SAU-EXECUCAO-008] C02 Atualizar o treino com as mudanças', async () => {
    const h = await makeHarness();
    const a = await pull1(h);
    await start(h, a);
    const exercises = asInput(h.doc<Session>('SESSION', 'S-1') as Session);
    // Trocou a remada curvada pela unilateral e acrescentou uma série na barra fixa.
    exercises[1] = { ...exercises[1]!, exerciseId: EX.oneArmRow, sets: [0, 1].map((setIndex) => ({ setIndex, reps: 10, loadKg: 18, completedAt: START.toISOString() })) };
    exercises[2] = { ...exercises[2]!, sets: [0, 1, 2].map((setIndex) => ({ setIndex, reps: 8, completedAt: START.toISOString() })) };
    await draft(h, exercises);
    expect(await finishStored(h, 'S-1', { updateWorkout: true })).toMatchObject({ workoutUpdated: true, createdWorkoutId: null });
    expect(h.events()).toContain('WorkoutUpdated');
    const workout = h.doc<Workout>('WORKOUT', a) as Workout;
    expect(workout.exercises.map((e) => e.exerciseId)).toEqual([EX.pullover, EX.oneArmRow, EX.pullUp]);
    expect(workout.exercises[2]?.sets).toHaveLength(3);
    expect(workout.exercises[0]?.sets).toEqual([{ reps: 12 }, { reps: 12 }, { reps: 12 }]);
  });

  it('[RF-SAU-EXECUCAO-008] C02 Atualizar o treino com as mudanças: o exercício pulado continua no treino', async () => {
    const h = await makeHarness();
    const a = await pull1(h);
    const before = (h.doc<Workout>('WORKOUT', a) as Workout).exercises;
    await start(h, a);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
    const exercises = asInput(h.doc<Session>('SESSION', 'S-1') as Session);
    exercises[0] = { ...exercises[0]!, restSeconds: 45 };
    exercises[1] = { ...exercises[1]!, skipped: true };
    await draft(h, exercises);
    await finishStored(h, 'S-1', { updateWorkout: true });
    const after = (h.doc<Workout>('WORKOUT', a) as Workout).exercises;
    // Skipping is only for today (DEC-566): the other change, the new rest, goes to the workout.
    expect(after.map((e) => e.exerciseId)).toEqual([EX.pullover, EX.row, EX.pullUp]);
    expect(after[0]!.restSeconds).toBe(45);
    expect(after[1]).toEqual(before[1]);
  });

  describe('[RF-SAU-EXECUCAO-008] C02 Atualizar o treino com as mudanças: pular vale só para o dia (DEC-566)', () => {
    /** Saves "Puxar 1" (pullover, row, pull-up) with the session the edit returns; what the workout has after it. */
    const after = async (edit: (own: ReturnType<typeof asInput>) => object[]) => {
      const h = await makeHarness();
      const a = await pull1(h);
      const before = (h.doc<Workout>('WORKOUT', a) as Workout).exercises;
      await start(h, a);
      await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
      await draft(h, edit(asInput(h.doc<Session>('SESSION', 'S-1') as Session)));
      await finishStored(h, 'S-1', { updateWorkout: true });
      const exercises = (h.doc<Workout>('WORKOUT', a) as Workout).exercises;
      return { before, exercises, ids: exercises.map((e) => e.exerciseId) };
    };
    const sets = [{ setIndex: 0, reps: 10 }];
    const own = [EX.pullover, EX.row, EX.pullUp];

    it('[RF-SAU-EXECUCAO-008] C02 o adicionado hoje e pulado não entra', async () => {
      expect((await after(([a, b, c]) => [a!, b!, { exerciseId: EX.squat, sets, skipped: true }, c!])).ids).toEqual(own);
      expect((await after(([a, b, c]) => [a!, b!, c!, { exerciseId: EX.squat, sets, skipped: true }])).ids).toEqual(own);
    });

    it('[RF-SAU-EXECUCAO-008] C02 o superset feito hoje com um exercício adicionado e pulado deixa de ser superset', async () => {
      const { exercises, ids } = await after(([a, b, c]) => [a!, { ...b!, supersetGroup: 1 }, { exerciseId: EX.squat, sets, supersetGroup: 1, skipped: true }, c!]);
      expect(ids).toEqual(own);
      expect(exercises.map((e) => e.supersetGroup)).toEqual([null, null, null]);
    });

    it('[RF-SAU-EXECUCAO-008] C02 o superset que ainda tem dois exercícios continua', async () => {
      const { exercises } = await after(([a, b, c]) => [a!, { ...b!, supersetGroup: 2 }, { exerciseId: EX.squat, sets, supersetGroup: 2, skipped: true }, { ...c!, supersetGroup: 2 }]);
      expect(exercises.map((e) => [e.exerciseId, e.supersetGroup])).toEqual([[EX.pullover, null], [EX.row, 1], [EX.pullUp, 1]]);
    });

    it('[RF-SAU-EXECUCAO-008] C02 o adicionado hoje e feito entra', async () => {
      expect((await after(([a, b, c]) => [a!, b!, { exerciseId: EX.squat, sets }, c!])).ids).toEqual([EX.pullover, EX.row, EX.squat, EX.pullUp]);
    });

    it('[RF-SAU-EXECUCAO-008] C02 o trocado hoje e pulado devolve o lugar ao exercício do treino', async () => {
      const { before, exercises } = await after(([a, b, c]) => [a!, { ...b!, exerciseId: EX.oneArmRow, sets, restSeconds: 15, skipped: true }, c!]);
      expect(exercises[1]).toEqual(before[1]);
      expect(exercises).toHaveLength(3);
    });

    it('[RF-SAU-EXECUCAO-008] C02 trocados lado a lado: só o pulado volta', async () => {
      const { ids } = await after(([a, b, c]) => [a!, { ...b!, exerciseId: EX.oneArmRow, sets }, { ...c!, exerciseId: EX.squat, sets, skipped: true }]);
      expect(ids).toEqual([EX.pullover, EX.oneArmRow, EX.pullUp]);
    });

    it('[RF-SAU-EXECUCAO-008] C02 um trocado e pulado, com um adicionado ao lado: o treino não perde o exercício', async () => {
      const { ids } = await after(([a, b, c]) => [a!, { ...b!, exerciseId: EX.oneArmRow, sets, skipped: true }, { exerciseId: EX.squat, sets }, c!]);
      expect(ids).toEqual([EX.pullover, EX.row, EX.squat, EX.pullUp]);
    });

    it('[RF-SAU-EXECUCAO-008] C02 um trocado e feito, com um adicionado e pulado ao lado: o app diz quem trocou quem (DIV-166)', async () => {
      const swapped = (b: object) => ({ ...b, exerciseId: EX.oneArmRow, sets, replacesExerciseId: EX.row });
      const added = { exerciseId: EX.squat, sets, skipped: true, replacesExerciseId: null };
      expect((await after(([a, b, c]) => [a!, swapped(b!), added, c!])).ids).toEqual([EX.pullover, EX.oneArmRow, EX.pullUp]);
      expect((await after(([a, b, c]) => [a!, added, swapped(b!), c!])).ids).toEqual([EX.pullover, EX.oneArmRow, EX.pullUp]);
    });

    it('[RF-SAU-EXECUCAO-008] C02 um trocado e pulado com o que o app diz: volta o exercício do treino', async () => {
      const { before, exercises } = await after(([a, b, c]) => [a!, { ...b!, exerciseId: EX.oneArmRow, sets, skipped: true, replacesExerciseId: EX.row }, c!]);
      expect(exercises[1]).toEqual(before[1]);
      expect(exercises).toHaveLength(3);
    });
  });

  describe('[RF-SAU-EXECUCAO-008] C02 Atualizar o treino com as mudanças: o pulado no que o Android e o iPhone enviam, só as séries feitas (DEC-566)', () => {
    /** Saves "Puxar 1" in one command, as the apps do: no draft in the service and only the sets done. */
    const after = async (row: object, extra: object = {}) => {
      const h = await makeHarness();
      const a = await pull1(h);
      const before = (h.doc<Workout>('WORKOUT', a) as Workout).exercises;
      const completedAt = START.toISOString();
      const all = (e: (typeof before)[number], loadKg?: number) => e.sets.map((s, setIndex) => ({ setIndex, reps: s.reps ?? 8, ...(loadKg ? { loadKg } : {}), completedAt }));
      const [pullover, own, pullUp] = before;
      await h.ok(PEOPLE.guilherme, 'FinishWorkoutSession', {
        memberId: 'guilherme', sessionId: 'S-APP', workoutId: a, startedAt: completedAt, finishedAt: completedAt, updateWorkout: true, ...extra,
        exercises: [
          { exerciseId: EX.pullover, sets: all(pullover!, 14), restSeconds: pullover!.restSeconds },
          { exerciseId: EX.row, restSeconds: own!.restSeconds, skipped: true, ...row },
          { exerciseId: EX.pullUp, sets: all(pullUp!), restSeconds: pullUp!.restSeconds },
        ],
      });
      return { before, exercises: (h.doc<Workout>('WORKOUT', a) as Workout).exercises };
    };
    const done = { setIndex: 0, reps: 9, loadKg: 42.5, completedAt: START.toISOString() };

    it('[RF-SAU-EXECUCAO-008] C02 pulado sem nenhuma série feita: continua no treino como era', async () => {
      const { before, exercises } = await after({ sets: [] });
      expect(exercises.map((e) => e.exerciseId)).toEqual([EX.pullover, EX.row, EX.pullUp]);
      expect(exercises[1]).toEqual(before[1]);
    });

    it('[RF-SAU-EXECUCAO-008] C02 pulado com 1 de 2 séries feitas: continua com as duas, e só a feita leva a carga de hoje', async () => {
      const { before, exercises } = await after({ sets: [done] });
      expect(before[1]!.sets).toHaveLength(2);
      expect(exercises[1]).toEqual(before[1]);
      const loads = await after({ sets: [done] }, { useTodayLoadsAsTargets: true });
      expect(loads.exercises[1]!.sets).toEqual([{ ...before[1]!.sets[0], loadKg: 42.5 }, before[1]!.sets[1]]);
    });

    it('[RF-SAU-EXECUCAO-008] C02 trocado hoje e pulado sem série feita: volta o exercício do treino', async () => {
      const { before, exercises } = await after({ exerciseId: EX.oneArmRow, sets: [] });
      expect(exercises).toHaveLength(3);
      expect(exercises[1]).toEqual(before[1]);
    });
  });

  it('[RF-SAU-EXECUCAO-008] C07 O treino mudou durante a sessão', async () => {
    const h = await makeHarness();
    const a = await pull1(h);
    await start(h, a);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 20 });
    h.clock.current = new Date(h.clock.current.getTime() + 60_000);
    const { name, exercises } = h.doc<Workout>('WORKOUT', a) as Workout;
    await h.ok(PEOPLE.marina, 'UpdateWorkout', { workoutId: a, name, exercises: exercises.slice(0, 1) });
    const edited = h.doc<Workout>('WORKOUT', a) as Workout;
    // The options were marked before the edit got there: the session is saved and the workout stays as she left it.
    expect(await finishStored(h, 'S-1', { updateWorkout: true, useTodayLoadsAsTargets: true })).toMatchObject({ workoutUpdated: false });
    expect(h.doc<Session>('SESSION', 'S-1')).toMatchObject({ status: 'completed' });
    expect(h.doc<Workout>('WORKOUT', a)).toEqual(edited);
  });

  it('[RF-SAU-EXECUCAO-008] C07 O treino mudou durante a sessão: vale a versão do treino, não o relógio do aparelho (DIV-2349)', async () => {
    const at = (min: number) => new Date(START.getTime() + minutes(min)).toISOString();
    const day = async (extra: Record<string, unknown>, { edit = false, opened = false, startedAt = at(0) } = {}) => {
      const h = await makeHarness();
      const a = await pull1(h);
      const { version, name, exercises } = h.doc<Workout>('WORKOUT', a) as Workout;
      if (opened) await h.ok(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-1', workoutId: a, startedAt });
      if (edit) await h.ok(PEOPLE.marina, 'UpdateWorkout', { workoutId: a, name, exercises: exercises.slice(0, 1) });
      h.clock.current = new Date(START.getTime() + minutes(50));
      const input = { memberId: 'guilherme', sessionId: 'S-1', workoutId: a, startedAt, finishedAt: at(40), useTodayLoadsAsTargets: true };
      const sets = [{ setIndex: 0, reps: 12, loadKg: 25, completedAt: at(10) }];
      const { workoutUpdated } = await h.ok<{ workoutUpdated: boolean }>(PEOPLE.guilherme, 'FinishWorkoutSession', {
        ...input, exercises: [{ exerciseId: exercises[0]!.exerciseId, sets }], ...(extra.version === 'copied' ? { workoutVersion: version } : {}),
      });
      return workoutUpdated;
    };
    const behind = { startedAt: at(-1) };
    const ahead = { startedAt: at(5), edit: true };
    // The clock behind: the workout saved just before the start has a later hour than it.
    expect(await day({ version: 'copied' }, behind)).toBe(true);
    expect(await day({}, { ...behind, opened: true })).toBe(true);
    // The clock ahead: the edit has an earlier hour than the start, and is still an edit.
    expect(await day({ version: 'copied' }, ahead)).toBe(false);
    // An app of before does not say the version: the hours, as they were.
    expect(await day({}, behind)).toBe(false);
  });

  it('[RF-SAU-EXECUCAO-008] C07 O treino mudou durante a sessão: quem muda o treino e começa logo depois não conta como edição (DIV-2349)', async () => {
    const h = await makeHarness();
    const a = await pull1(h);
    const { name, exercises } = h.doc<Workout>('WORKOUT', a) as Workout;
    const edit = await h.send(PEOPLE.guilherme, 'UpdateWorkout', { workoutId: a, name, exercises: exercises.slice(0, 1) });
    const { versions = [] } = edit.body as object as { versions?: ReadonlyArray<{ aggregateId: string; version: number }> };
    // The version of the content on screen is the one the command answers, before any read gets there.
    const workoutVersion = versions.find((v) => v.aggregateId === `workout/${a}`)!.version;
    await start(h, a);
    expect(h.doc<Session>('SESSION', 'S-1')).toMatchObject({ workoutVersion });
    await h.ok(PEOPLE.guilherme, 'DiscardWorkoutSession', { sessionId: 'S-1' });
    const at = (min: number) => new Date(START.getTime() + minutes(min)).toISOString();
    h.clock.current = new Date(START.getTime() + minutes(50));
    expect(await h.ok(PEOPLE.guilherme, 'FinishWorkoutSession', {
      memberId: 'guilherme', sessionId: 'S-2', workoutId: a, workoutVersion, startedAt: at(-1), finishedAt: at(40), useTodayLoadsAsTargets: true,
      exercises: [{ exerciseId: exercises[0]!.exerciseId, sets: [{ setIndex: 0, reps: 12, loadKg: 25, completedAt: at(10) }] }],
    })).toMatchObject({ workoutUpdated: true });
  });

  it('[RF-SAU-EXECUCAO-008] C07 O treino mudou durante a sessão: repetir o Finish que já atualizou não diz que nada mudou', async () => {
    const h = await makeHarness();
    const a = await pull1(h);
    await start(h, a);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 20 });
    expect(await finishStored(h, 'S-1', { useTodayLoadsAsTargets: true })).toMatchObject({ workoutUpdated: true });
    // The first answer was lost: the app sends it again, with another key.
    expect(await finishStored(h, 'S-1', { useTodayLoadsAsTargets: true })).toMatchObject({ workoutUpdated: true });
  });

  it('[RF-SAU-EXECUCAO-008] C02 Salvar como treino novo: o exercício pulado não entra', async () => {
    const h = await makeHarness();
    await start(h, null);
    const completedAt = START.toISOString();
    await draft(h, [
      { exerciseId: EX.row, sets: [{ setIndex: 0, reps: 10, loadKg: 40, completedAt }] },
      { exerciseId: EX.pullUp, sets: [{ setIndex: 0, reps: 8 }], skipped: true },
    ]);
    const { createdWorkoutId } = await finishStored(h, 'S-1', { saveAsNewWorkoutName: 'Costas' });
    expect((h.doc<Workout>('WORKOUT', createdWorkoutId!) as Workout).exercises.map((e) => e.exerciseId)).toEqual([EX.row]);
  });

  it('[RF-SAU-EXECUCAO-008] C02 Salvar como treino novo: o superset com um exercício pulado deixa de ser superset', async () => {
    const h = await makeHarness();
    await start(h, null);
    const completedAt = START.toISOString();
    await draft(h, [
      { exerciseId: EX.row, sets: [{ setIndex: 0, reps: 10, loadKg: 40, completedAt }], supersetGroup: 1 },
      { exerciseId: EX.pullUp, sets: [{ setIndex: 0, reps: 8 }], supersetGroup: 1, skipped: true },
    ]);
    const { createdWorkoutId } = await finishStored(h, 'S-1', { saveAsNewWorkoutName: 'Costas' });
    expect((h.doc<Workout>('WORKOUT', createdWorkoutId!) as Workout).exercises.map((e) => [e.exerciseId, e.supersetGroup])).toEqual([[EX.row, null]]);
  });

  it('[RF-SAU-EXECUCAO-008] C03 Atualizar as cargas alvo', async () => {
    const h = await makeHarness();
    const a = await pull1(h);
    await start(h, a);
    await logSet(h, { exerciseIndex: 1, setIndex: 0, reps: 10, loadKg: 42.5 });
    await logSet(h, { exerciseIndex: 1, setIndex: 1, reps: 9, loadKg: 42.5 });
    await finishStored(h, 'S-1', { useTodayLoadsAsTargets: true });
    const workout = h.doc<Workout>('WORKOUT', a) as Workout;
    expect(workout.exercises[1]?.sets).toEqual([{ reps: 10, loadKg: 42.5 }, { reps: 10, loadKg: 42.5 }]);
    expect(workout.exercises.map((e) => e.exerciseId)).toEqual([EX.pullover, EX.row, EX.pullUp]);
  });

  it('[RF-SAU-EXECUCAO-008] C04 Descartar', async () => {
    const h = await makeHarness();
    const { a, planId } = await cycleWith(h);
    await start(h, a);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
    await h.ok(PEOPLE.guilherme, 'DiscardWorkoutSession', { sessionId: 'S-1' });
    expect(h.doc('SESSION', 'S-1')).toBeUndefined();
    expect(h.doc<Plan>('PLAN', planId)?.lastPosition).toBeNull();
    expect(h.events().at(-1)).toBe('WorkoutSessionDiscarded');
  });

  it('[RF-SAU-EXECUCAO-008] C05 Sem séries', async () => {
    const h = await makeHarness();
    const a = await pull1(h);
    await start(h, a);
    const session = h.doc<Session>('SESSION', 'S-1') as Session;
    expect(await h.refused(PEOPLE.guilherme, 'FinishWorkoutSession', {
      memberId: 'guilherme', sessionId: 'S-1', workoutId: a, startedAt: session.startedAt, finishedAt: START.toISOString(), exercises: asInput(session),
    })).toBe('no-sets-done');
    expect(h.doc<Session>('SESSION', 'S-1')?.status).toBe('in_progress');
    await h.ok(PEOPLE.guilherme, 'DiscardWorkoutSession', { sessionId: 'S-1' });
  });
});

describe('RF-SAU-EXECUCAO-009 Retomar e sincronizar', () => {
  it('[RF-SAU-EXECUCAO-009] C01 App fechado', async () => {
    const h = await makeHarness();
    const a = await pull1(h);
    await start(h, a);
    for (const setIndex of [0, 1, 2]) await logSet(h, { exerciseIndex: 0, setIndex, reps: 12, loadKg: 14 });
    // Reabrir: repetir o início com o mesmo sessionId devolve a sessão guardada, com as séries registradas.
    const resumed = await start(h, a, 'S-1');
    expect(resumed.exercises[0]?.sets.filter((s) => s.completedAt)).toHaveLength(3);
    expect(h.repo.outbox.filter((e) => e.type === 'mfp.health.WorkoutSessionStarted.v1')).toHaveLength(1);
  });

  it('[RF-SAU-EXECUCAO-009] C02 Sem rede', async () => {
    const h = await makeHarness();
    const a = await pull1(h);
    // O aparelho guardou a sessão inteira sem rede e envia o Finish com o sessionId gerado por ele (sem Start).
    const body = {
      memberId: 'guilherme', sessionId: 'S-OFFLINE', workoutId: a,
      startedAt: '2026-12-08T10:00:00.000Z', finishedAt: '2026-12-08T10:50:00.000Z',
      exercises: [{ exerciseId: EX.pullover, sets: [{ setIndex: 0, reps: 12, loadKg: 14, completedAt: '2026-12-08T10:05:00.000Z' }] }],
    };
    const first = await h.ok(PEOPLE.guilherme, 'FinishWorkoutSession', body, 'offline-key-1');
    // Reenvio (outra chave, mesma sessão) não duplica.
    const again = await h.ok(PEOPLE.guilherme, 'FinishWorkoutSession', body, 'offline-key-2');
    expect(again).toEqual(first);
    expect(h.repo.outbox.filter((e) => e.type === 'mfp.health.WorkoutSessionCompleted.v1')).toHaveLength(1);
    expect(h.doc<Session>('SESSION', 'S-OFFLINE')).toMatchObject({ status: 'completed', durationMinutes: 50 });
  });

  it('[RF-SAU-EXECUCAO-009] C03 Sessão esquecida', async () => {
    const h = await makeHarness();
    const a = await pull1(h);
    await start(h, a, 'S-1');
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
    await start(h, null, 'S-2', 'marina', PEOPLE.marina);
    h.clock.current = new Date(START.getTime() + minutes(6 * 60 + 1));
    // "Concluir com o que foi registrado"
    expect((await finishStored(h, 'S-1')).setCount).toBe(1);
    // "Descartar"
    await h.ok(PEOPLE.marina, 'DiscardWorkoutSession', { sessionId: 'S-2' });
    expect(h.doc('SESSION', 'S-2')).toBeUndefined();
  });
});

describe('Resultado de CMD-FinishWorkoutSession', () => {
  it('[RF-SAU-EXECUCAO-008] C02 Atualizar o treino com as mudanças: treino livre salvo como treino novo devolve createdWorkoutId', async () => {
    const h = await makeHarness();
    await start(h, null);
    await draft(h, [{ exerciseId: EX.bench, sets: [{ setIndex: 0, reps: 10, loadKg: 60, completedAt: START.toISOString() }] }]);
    const summary = await finishStored(h, 'S-1', { saveAsNewWorkoutName: 'Peito livre' });
    expect(summary.createdWorkoutId).toEqual(expect.any(String));
    expect(h.doc<Workout>('WORKOUT', summary.createdWorkoutId as string)).toMatchObject({ name: 'Peito livre', memberId: 'guilherme' });
  });

  it('nomes dos recordes no idioma do pedido (Accept-Language)', async () => {
    const h = await makeHarness();
    const workoutId = await h.simpleWorkout('guilherme', 'Supino');
    await h.ok(PEOPLE.guilherme, 'LogWorkoutSession', {
      memberId: 'guilherme', sessionId: 'S-PREV', workoutId, performedAt: '2026-12-04T10:00:00.000Z',
      exercises: [{ exerciseId: EX.bench, sets: [{ setIndex: 0, reps: 10, loadKg: 40 }] }],
    });
    await start(h, workoutId);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 50 });
    const session = h.doc<Session>('SESSION', 'S-1') as Session;
    const reply = await h.app.inject({
      method: 'POST',
      url: '/api/health/v1/commands/FinishWorkoutSession',
      headers: { 'x-dev-actor': JSON.stringify({ userId: 'U-GUILHERME', memberships: { 'familia-guilherme': 'member' } }), 'idempotency-key': 'finish-en-0001', 'accept-language': 'en-US' },
      payload: { familyId: 'familia-guilherme', memberId: 'guilherme', sessionId: 'S-1', workoutId, startedAt: session.startedAt, finishedAt: START.toISOString(), exercises: asInput(session) },
    });
    expect(reply.statusCode).toBe(200);
    const records = (reply.json() as { result: Summary }).result.records;
    expect(records.find((r) => r.kind === 'max_load')).toMatchObject({ exerciseId: EX.bench, exerciseName: 'Barbell bench press', value: 50 });
  });
});

describe('RF-SAU-EXECUCAO-010 Quem executa', () => {
  it('[RF-SAU-EXECUCAO-010] C01 Responsável conduz', async () => {
    const h = await makeHarness();
    const workoutId = await h.simpleWorkout(THEO, 'Treino do Theo');
    await start(h, workoutId, 'S-THEO', THEO);
    expect(h.doc<Session>('SESSION', 'S-THEO')?.recordedBy).toBe('guilherme');
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 40 }, 'S-THEO');
    await finishStored(h, 'S-THEO', {}, THEO);
    expect(h.doc<Session>('SESSION', 'S-THEO')).toMatchObject({ memberId: THEO, recordedBy: 'guilherme' });
    // Every active adult is guardian (DIV-015): an adult member also conducts it; outsiders never.
    await h.ok(PEOPLE.marina, 'StartWorkoutSession', { memberId: THEO, sessionId: 'S-X', workoutId: null });
    expect(await h.refused(PEOPLE.outsider, 'StartWorkoutSession', { memberId: THEO, sessionId: 'S-Y', workoutId: null }, 403)).toBe('not-a-family-member');
  });

  it('[RF-SAU-EXECUCAO-010] C02 Dependente com conta', async () => {
    const h = await makeHarness();
    const workoutId = await h.simpleWorkout('lia', 'Treino da Lia', EX.bench, PEOPLE.lia);
    await start(h, workoutId, 'S-LIA', 'lia', PEOPLE.lia);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 20 }, 'S-LIA', PEOPLE.lia);
    await finishStored(h, 'S-LIA', {}, 'lia', PEOPLE.lia);
    expect(h.doc<Session>('SESSION', 'S-LIA')).toMatchObject({ status: 'completed', recordedBy: 'lia' });
    expect(await h.refused(PEOPLE.lia, 'DeleteWorkoutSession', { sessionId: 'S-LIA' }, 403)).toBe('dependent-not-allowed');
    await h.ok(PEOPLE.guilherme, 'DeleteWorkoutSession', { sessionId: 'S-LIA' });
  });

  it('[RF-SAU-EXECUCAO-010] C03 Sessões simultâneas na família', async () => {
    const h = await makeHarness();
    await start(h, null, 'S-G');
    await start(h, null, 'S-M', 'marina', PEOPLE.marina);
    expect(h.doc<Session>('SESSION', 'S-G')?.status).toBe('in_progress');
    expect(h.doc<Session>('SESSION', 'S-M')?.status).toBe('in_progress');
  });
});

describe('RF-SAU-EXECUCAO-011 Pausar e retomar o treino', () => {
  const T0 = START.getTime();
  const at = (h: Harness, min: number) => { h.clock.current = new Date(T0 + minutes(min)); };

  it('[RF-SAU-EXECUCAO-011] C01 Pausar o treino', async () => {
    const h = await makeHarness();
    await start(h, await pull1(h));
    const pausedAt = new Date(T0 + minutes(32)).toISOString();
    at(h, 32);
    await draft(h, asInput(h.doc<Session>('SESSION', 'S-1') as Session), { pausedSeconds: 60, pausedAt });
    expect(h.doc<Session>('SESSION', 'S-1')).toMatchObject({ pausedSeconds: 60, pausedAt });
    // An app build without the pause does not erase it.
    await draft(h, asInput(h.doc<Session>('SESSION', 'S-1') as Session));
    expect(h.doc<Session>('SESSION', 'S-1')).toMatchObject({ pausedSeconds: 60, pausedAt });
  });

  it('[RF-SAU-EXECUCAO-011] C02 Retomar: registrar uma série retoma e a pausa sai da duração', async () => {
    const h = await makeHarness();
    await start(h, await pull1(h));
    at(h, 32);
    await draft(h, asInput(h.doc<Session>('SESSION', 'S-1') as Session), { pausedSeconds: 0, pausedAt: h.clock.current.toISOString() });
    at(h, 42);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
    expect(h.doc<Session>('SESSION', 'S-1')).toMatchObject({ pausedSeconds: 600, pausedAt: null });
    // finishStored saves one minute later: 43 minutes since the start, 10 of them paused.
    expect((await finishStored(h)).durationMinutes).toBe(33);
  });

  it('[RF-SAU-EXECUCAO-011] C02 Retomar: salvar com o treino em pausa, e com o total enviado pelo aparelho', async () => {
    for (const [extra, expected] of [[{}, 32], [{ pausedSeconds: 1200 }, 23]] as const) {
      const h = await makeHarness();
      await start(h, await pull1(h));
      await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
      at(h, 32);
      await draft(h, asInput(h.doc<Session>('SESSION', 'S-1') as Session), { pausedSeconds: 0, pausedAt: h.clock.current.toISOString() });
      at(h, 42);
      expect((await finishStored(h, 'S-1', extra)).durationMinutes).toBe(expected);
    }
  });

  it('[RF-SAU-EXECUCAO-011] C02 Retomar: pausa de mais de um dia é aceita no rascunho e ao salvar', async () => {
    const h = await makeHarness();
    await start(h, await pull1(h));
    at(h, 32);
    await draft(h, asInput(h.doc<Session>('SESSION', 'S-1') as Session), { pausedSeconds: 0, pausedAt: h.clock.current.toISOString() });
    at(h, 32 + 30 * 60);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
    const pausedSeconds = 30 * 3600;
    expect(h.doc<Session>('SESSION', 'S-1')).toMatchObject({ pausedSeconds, pausedAt: null });
    await draft(h, asInput(h.doc<Session>('SESSION', 'S-1') as Session), { pausedSeconds, pausedAt: null });
    expect((await finishStored(h, 'S-1', { pausedSeconds })).durationMinutes).toBe(33);
  });

  it('[RF-SAU-EXECUCAO-011] C02 Retomar: corrigir uma série já feita não retoma', async () => {
    const h = await makeHarness();
    await start(h, await pull1(h));
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 12, loadKg: 14 });
    at(h, 32);
    const pausedAt = h.clock.current.toISOString();
    await draft(h, asInput(h.doc<Session>('SESSION', 'S-1') as Session), { pausedSeconds: 0, pausedAt });
    at(h, 42);
    await logSet(h, { exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 14 });
    expect(h.doc<Session>('SESSION', 'S-1')).toMatchObject({ pausedSeconds: 0, pausedAt });
  });
});
