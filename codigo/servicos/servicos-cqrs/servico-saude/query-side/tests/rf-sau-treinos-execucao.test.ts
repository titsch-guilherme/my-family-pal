import { describe, expect, it } from 'vitest';
import { NOW, PEOPLE, THEO, makeHarness, plan, session, sessionExercise, sets, workout, type Harness } from './helpers.ts';

interface ListItem { workoutId: string; name: string; exerciseCount: number; estimatedMinutes: number; lastSessionAt: string | null; inActivePlan: boolean }
const list = (h: Harness, memberId: string, who: { userId: string } = PEOPLE.guilherme) =>
  h.ok<{ items: ListItem[] }>(who, 'ListWorkouts', { memberId }).then((r) => r.items);

const WEEK = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

const brunoWorkouts = (h: Harness, memberId = 'guilherme') =>
  h.save(
    workout('WA', memberId, 'A — Peito e tríceps', [{ exerciseId: 'barbell-bench-press', sets: [{ reps: 10, loadKg: 60 }, { reps: 10, loadKg: 60 }] }, { exerciseId: 'triceps-rope-pushdown' }], { estimatedMinutes: 45 }),
    workout('WB', memberId, 'B — Pernas e glúteos', [{ exerciseId: 'back-squat' }]),
  );

describe('RF-SAU-TREINO-001 Lista de treinos', () => {
  it('[RF-SAU-TREINO-001] C01 Lista', async () => {
    const h = await makeHarness();
    await brunoWorkouts(h);
    await h.save(session('S1', 'guilherme', '2026-12-06T10:00:00.000Z', [sessionExercise('back-squat', sets('2026-12-06T10:00:00.000Z', [80, 5]))], { workoutId: 'WB', workoutName: 'B — Pernas e glúteos' }));
    const items = await list(h, 'guilherme');
    expect(items).toEqual([
      { workoutId: 'WA', name: 'A — Peito e tríceps', exerciseCount: 2, estimatedMinutes: 45, lastSessionAt: null, inActivePlan: false },
      { workoutId: 'WB', name: 'B — Pernas e glúteos', exerciseCount: 1, estimatedMinutes: 3, lastSessionAt: '2026-12-06T10:00:00.000Z', inActivePlan: false },
    ]);
  });

  it('[RF-SAU-TREINO-001] C02 Sem treinos', async () => {
    const h = await makeHarness();
    expect(await list(h, 'marina')).toEqual([]);
  });

  it('[RF-SAU-TREINO-001] C03 Outro adulto', async () => {
    const h = await makeHarness();
    await brunoWorkouts(h, 'guilherme');
    expect(await list(h, 'guilherme', PEOPLE.marina)).toHaveLength(2);
    // Dependente vê só o próprio; every active adult is guardian of the dependent (DIV-015).
    expect(await h.refused(PEOPLE.lia, 'ListWorkouts', { memberId: 'guilherme' })).toBe('dependent-own-data-only');
    expect(await list(h, THEO, PEOPLE.marina)).toEqual([]);
    expect(await h.refused(PEOPLE.outsider, 'ListWorkouts', { memberId: 'guilherme' })).toBe('not-a-family-member');
  });
});

describe('RF-SAU-TREINO-002 Detalhe do treino', () => {
  it('[RF-SAU-TREINO-002] C01 Detalhe', async () => {
    const h = await makeHarness();
    await h.save(workout('WA', 'guilherme', 'Treino A — Peito e tríceps', [
      { exerciseId: 'barbell-bench-press', sets: [0, 1, 2, 3].map(() => ({ reps: 10, loadKg: 60 })) },
      { exerciseId: 'plank', sets: [{ durationSeconds: 45 }] },
    ]));
    const detail = await h.ok<{ exercises: Array<Record<string, unknown>>; name: string }>(PEOPLE.guilherme, 'GetWorkout', { workoutId: 'WA' });
    expect(detail.exercises.map((e) => [e.exerciseName, e.logType, e.equipment])).toEqual([
      ['Supino reto com barra', 'weight_reps', 'barbell'],
      ['Prancha', 'duration', 'bodyweight'],
    ]);
    expect(detail.exercises[1]?.sets).toEqual([{ durationSeconds: 45 }]);
    expect((await h.get(PEOPLE.guilherme, 'GetWorkout', { workoutId: 'nao-existe' })).status).toBe(404);
  });
});

describe('RF-SAU-TREINO-006 Plano semanal (leitura)', () => {
  const weekly = (byDay: Partial<Record<(typeof WEEK)[number], string>>, time: string | null = null) =>
    WEEK.map((weekday) => ({ weekday, workoutId: byDay[weekday] ?? null, time: byDay[weekday] ? time : null }));

  it('[RF-SAU-TREINO-006] C01 Montar o plano', async () => {
    const h = await makeHarness();
    await h.save(workout('WA', 'guilherme', 'A', [{ exerciseId: 'push-up' }]), workout('WB', 'guilherme', 'B', [{ exerciseId: 'push-up' }]), workout('WC', 'guilherme', 'C', [{ exerciseId: 'push-up' }]));
    await h.save(plan('P1', 'guilherme', { model: 'weekly', days: weekly({ mon: 'WA', wed: 'WB', fri: 'WC' }) }));
    const result = await h.ok<{ active: { days: Array<{ workoutId: string | null }> } }>(PEOPLE.guilherme, 'GetWorkoutPlan', { memberId: 'guilherme' });
    expect(result.active.days.map((d) => d.workoutId)).toEqual(['WA', null, 'WB', null, 'WC', null, null]);
    expect((await list(h, 'guilherme')).every((w) => w.inActivePlan)).toBe(true);
  });

  it('[RF-SAU-TREINO-006] C02 Próximo treino', async () => {
    const h = await makeHarness();
    await h.save(workout('WB', 'guilherme', 'B', [{ exerciseId: 'push-up' }]));
    await h.save(plan('P1', 'guilherme', { model: 'weekly', days: weekly({ wed: 'WB' }, '18:00') }));
    // Hoje é terça (8/12): o próximo é quarta, com o treino B (o horário vem do dia do plano).
    const result = await h.ok<{ next: Record<string, unknown>; active: { days: Array<{ weekday: string; time: string | null }> } }>(PEOPLE.guilherme, 'GetWorkoutPlan', { memberId: 'guilherme' });
    expect(result.next).toEqual({ weekday: 'wed', workoutId: 'WB', workoutName: 'B' });
    expect(result.active.days.find((d) => d.weekday === 'wed')?.time).toBe('18:00');
  });

  it('[RF-SAU-TREINO-006] C03 Folga', async () => {
    const h = await makeHarness();
    await h.save(workout('WA', 'guilherme', 'A', [{ exerciseId: 'push-up' }]));
    await h.save(plan('P1', 'guilherme', { model: 'weekly', days: weekly({ mon: 'WA' }) }));
    const result = await h.ok<{ active: { days: Array<{ weekday: string; workoutId: string | null }> } }>(PEOPLE.guilherme, 'GetWorkoutPlan', { memberId: 'guilherme' });
    expect(result.active.days.find((d) => d.weekday === 'sun')?.workoutId).toBeNull();
  });
});

describe('RF-SAU-TREINO-010 Plano por estrutura (leitura)', () => {
  const abc = (h: Harness) =>
    h.save(
      workout('WA', 'guilherme', 'Treino A', [{ exerciseId: 'barbell-bench-press', sets: [{ reps: 10 }, { reps: 10 }, { reps: 10 }] }]),
      workout('WB', 'guilherme', 'Treino B', [{ exerciseId: 'back-squat' }]),
      workout('WC', 'guilherme', 'Treino C', [{ exerciseId: 'barbell-bent-over-row' }]),
    );
  const cycle = ['WA', 'WB', 'WC', null, 'WA', 'WB', 'WC', null].map((workoutId) => ({ workoutId }));

  it('[RF-SAU-TREINO-008][RF-SAU-TREINO-016] the active plan says who built it, and the team by its name', async () => {
    const h = await makeHarness();
    await h.save(workout('WA', 'marina', 'Treino A', [{ exerciseId: 'push-up' }]));
    await h.save(plan('P1', 'marina', { cycle: [{ workoutId: 'WA' }], createdBy: 'guilherme' }));
    const author = async () => (await h.ok<{ active: { createdBy: string } }>(PEOPLE.marina, 'GetWorkoutPlan', { memberId: 'marina' })).active.createdBy;
    expect(await author()).toBe('guilherme');
    await h.save(plan('P1', 'marina', { cycle: [{ workoutId: 'WA' }], createdBy: 'mfp-team' }));
    expect(await author()).toBe('Equipe My Family Pal');
  });

  it('[RF-SAU-TREINO-010] C01 Plano por estrutura com folgas', async () => {
    const h = await makeHarness();
    await abc(h);
    await h.save(plan('P1', 'guilherme', { name: 'ABC com folga', cycle }));
    await h.save(session('S1', 'guilherme', '2026-12-06T10:00:00.000Z', [sessionExercise('back-squat', sets('2026-12-06T10:00:00.000Z', [80, 5]))], { workoutId: 'WB' }));
    const result = await h.ok<{ active: { cycle: Array<{ workoutId: string | null }> } }>(PEOPLE.guilherme, 'GetWorkoutPlan', { memberId: 'guilherme' });
    expect(result.active.cycle).toHaveLength(8);
    expect(result.active.cycle.filter((p) => p.workoutId === null)).toHaveLength(2);
    // Cada posição de treino: duração estimada, número de exercícios e quando foi feito (ListWorkouts).
    const items = await list(h, 'guilherme');
    expect(items.find((w) => w.workoutId === 'WA')).toMatchObject({ exerciseCount: 1, estimatedMinutes: 7, inActivePlan: true });
    expect(items.find((w) => w.workoutId === 'WB')?.lastSessionAt).toBe('2026-12-06T10:00:00.000Z');
  });

  it('[RF-SAU-TREINO-010] C04 Próximo treino pula a folga', async () => {
    const h = await makeHarness();
    await abc(h);
    await h.save(plan('P1', 'guilherme', { cycle, lastPosition: 2 }));
    const result = await h.ok<{ next: Record<string, unknown> }>(PEOPLE.guilherme, 'GetWorkoutPlan', { memberId: 'guilherme' });
    // Posição 4 (base 1) é "Folga sugerida"; o próximo é o Treino A na posição 5 (índice 4).
    expect(result.next).toEqual({ position: 4, workoutId: 'WA', workoutName: 'Treino A', restSuggestedBefore: 1 });
  });

  it('[RF-SAU-TREINO-010] C06 Volta ao início', async () => {
    const h = await makeHarness();
    await abc(h);
    await h.save(plan('P1', 'guilherme', { cycle, lastPosition: 6 }));
    const result = await h.ok<{ next: Record<string, unknown> }>(PEOPLE.guilherme, 'GetWorkoutPlan', { memberId: 'guilherme' });
    expect(result.next).toMatchObject({ position: 0, workoutId: 'WA', restSuggestedBefore: 1 });
  });
});

describe('RF-SAU-TREINO-011 e -015 Alvos por série e duração estimada (leitura)', () => {
  it('[RF-SAU-TREINO-011] C01 Séries diferentes', async () => {
    const h = await makeHarness();
    await h.save(workout('W', 'guilherme', 'Costas', [{ exerciseId: 'barbell-bent-over-row', sets: [13, 9, 11, 11].map((reps) => ({ reps, loadKg: 40 })) }]));
    const detail = await h.ok<{ exercises: Array<{ sets: Array<{ reps: number }> }> }>(PEOPLE.guilherme, 'GetWorkout', { workoutId: 'W' });
    expect(detail.exercises[0]?.sets.map((s) => s.reps)).toEqual([13, 9, 11, 11]);
  });

  it('[RF-SAU-TREINO-011] C02 Séries iguais', async () => {
    const h = await makeHarness();
    await h.save(workout('W', 'guilherme', 'Costas', [{ exerciseId: 'one-arm-dumbbell-row', sets: [0, 1, 2].map(() => ({ reps: 12, loadKg: 14 })) }]));
    const detail = await h.ok<{ exercises: Array<{ sets: unknown[] }> }>(PEOPLE.guilherme, 'GetWorkout', { workoutId: 'W' });
    // Iguais: o cliente mostra a forma curta "3 × 12 · 14 kg" a partir das séries.
    expect(new Set(detail.exercises[0]?.sets.map((s) => JSON.stringify(s))).size).toBe(1);
  });

  it('[RF-SAU-TREINO-015] C02 Duração estimada', async () => {
    const h = await makeHarness();
    const ids = ['barbell-bench-press', 'incline-dumbbell-press', 'cable-crossover', 'triceps-rope-pushdown', 'overhead-dumbbell-triceps-extension', 'bench-dip', 'push-up'];
    await h.save(workout('W7', 'guilherme', 'Peito', ids.map((exerciseId) => ({ exerciseId, sets: [{ reps: 10 }, { reps: 10 }, { reps: 10 }] }))));
    // Por exercício: 60 s + 3 × (10 × 3 s + 90 s) = 420 s; 7 exercícios = 2.940 s = 49 min.
    expect((await list(h, 'guilherme'))[0]?.estimatedMinutes).toBe(49);
    const detail = await h.ok<{ estimatedMinutes: number; estimatedMinutesSource: string }>(PEOPLE.guilherme, 'GetWorkout', { workoutId: 'W7' });
    expect(detail).toMatchObject({ estimatedMinutes: 49, estimatedMinutesSource: 'calculated' });
  });

  it('[RF-SAU-TREINO-013] C03 Descanso do superset', async () => {
    const h = await makeHarness();
    await h.save(workout('W', 'guilherme', 'Braços', [
      { exerciseId: 'barbell-curl', sets: [{ reps: 10 }, { reps: 10 }, { reps: 10 }], restSeconds: 60, supersetGroup: 1 },
      { exerciseId: 'triceps-rope-pushdown', sets: [{ reps: 10 }, { reps: 10 }, { reps: 10 }], restSeconds: 90, supersetGroup: 1 },
    ]));
    // Duas trocas (120 s) + 6 séries × 30 s (180 s) + o descanso somado uma vez por rodada: 3 × 150 s = 450 s -> 750 s = 13 min.
    expect((await list(h, 'guilherme'))[0]?.estimatedMinutes).toBe(13);
  });
});

describe('RF-SAU-EXECUCAO (leitura)', () => {
  it('[RF-SAU-EXECUCAO-007] C01 Resumo', async () => {
    const h = await makeHarness();
    const when = '2026-12-08T11:00:00.000Z';
    await h.save(session('S1', 'guilherme', when, [
      sessionExercise('dumbbell-pullover', sets(when, [14, 12], [14, 12], [14, 12])),
      sessionExercise('pull-up', sets(when, [null, 8], [null, 8])),
    ], { durationMinutes: 48, workoutName: 'Puxar 1' }));
    const summary = await h.ok<Record<string, unknown>>(PEOPLE.guilherme, 'GetWorkoutSessionSummary', { sessionId: 'S1' });
    expect(summary).toMatchObject({ durationMinutes: 48, setCount: 5, volumeKg: 14 * 12 * 3 * 2, workoutName: 'Puxar 1', records: [] });
    expect(summary.musclesPrimary).toEqual(['back', 'chest']);
    expect(summary.musclesSecondary).toEqual(['triceps', 'biceps', 'forearms']);
    const history = await h.ok<{ items: Array<{ estimatedOneRepMaxKg: number }> }>(PEOPLE.guilherme, 'GetExerciseHistory', { memberId: 'guilherme', exerciseId: 'dumbbell-pullover' });
    expect(history.items[0]?.estimatedOneRepMaxKg).toBe(19.5);
  });

  it('[RF-SAU-EXECUCAO-007] C02 Recordes em destaque', async () => {
    const h = await makeHarness();
    await h.save(
      session('S1', 'guilherme', '2026-12-01T10:00:00.000Z', [sessionExercise('barbell-bent-over-row', sets('2026-12-01T10:00:00.000Z', [40, 10], [40, 10]))]),
      session('S2', 'guilherme', '2026-12-08T10:00:00.000Z', [sessionExercise('barbell-bent-over-row', sets('2026-12-08T10:00:00.000Z', [42.5, 10], [40, 8]))]),
    );
    const summary = await h.ok<{ records: Array<{ kind: string }> }>(PEOPLE.guilherme, 'GetWorkoutSessionSummary', { sessionId: 'S2' });
    // Carga (42,5 > 40) e 1RM (56,5 > 53,5); volume (745 < 800) e repetições (10 = 10) não.
    expect(summary.records.map((r) => r.kind).sort()).toEqual(['max_estimated_1rm', 'max_load']);
  });

  it('[RF-SAU-EXECUCAO-007] C04 Volume com halteres', async () => {
    const h = await makeHarness();
    const when = '2026-12-08T10:00:00.000Z';
    await h.save(session('S1', 'guilherme', when, [sessionExercise('incline-dumbbell-press', sets(when, [14, 12], [14, 12], [14, 12]))]));
    expect((await h.ok<{ volumeKg: number }>(PEOPLE.guilherme, 'GetWorkoutSessionSummary', { sessionId: 'S1' })).volumeKg).toBe(1008);
  });

  it('[RF-SAU-EXECUCAO-009] C01 App fechado', async () => {
    const h = await makeHarness();
    const when = '2026-12-08T11:30:00.000Z';
    // A sessão em andamento é lida do lado de escrita (leitura consistente), com tudo o que já foi registrado.
    h.source.put(session('S-OPEN', 'guilherme', when, [sessionExercise('dumbbell-pullover', sets(when, [14, 12], [14, 12], [14, 12]))], { status: 'in_progress', finishedAt: null, durationMinutes: null, lastActivityAt: when }));
    const active = await h.ok<{ session: { sessionId: string; exercises: Array<{ sets: unknown[] }>; stale: boolean } }>(PEOPLE.guilherme, 'GetActiveWorkoutSession', { memberId: 'guilherme' });
    expect(active.session).toMatchObject({ sessionId: 'S-OPEN', stale: false });
    // The draft revision comes too: another browser resumes from it without stale-draft (cr01 SAU-008).
    expect(active.session).toMatchObject({ revision: expect.any(Number) });
    expect(active.session.exercises[0]?.sets).toHaveLength(3);
    expect((await h.ok<{ session: null }>(PEOPLE.guilherme, 'GetActiveWorkoutSession', { memberId: 'marina' })).session).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-011] C01 Pausar o treino: a retomada lê a pausa', async () => {
    const h = await makeHarness();
    const when = '2026-12-08T11:30:00.000Z';
    const read = async () => (await h.ok<{ session: object }>(PEOPLE.guilherme, 'GetActiveWorkoutSession', { memberId: 'guilherme' })).session;
    h.source.put(session('S-OPEN', 'guilherme', when, [], { status: 'in_progress', lastActivityAt: when, pausedSeconds: 60, pausedAt: when }));
    expect(await read()).toMatchObject({ pausedSeconds: 60, pausedAt: when });
    // A draft from before the pause existed.
    h.source.put(session('S-OPEN', 'guilherme', when, [], { status: 'in_progress', lastActivityAt: when }));
    expect(await read()).toMatchObject({ pausedSeconds: 0, pausedAt: null });
  });

  it('[RF-SAU-EXECUCAO-009] C03 Sessão esquecida', async () => {
    const h = await makeHarness();
    const when = '2026-12-08T05:59:00.000Z';
    h.source.put(session('S-OLD', 'guilherme', when, [], { status: 'in_progress', lastActivityAt: when }));
    expect((await h.ok<{ session: { stale: boolean } }>(PEOPLE.guilherme, 'GetActiveWorkoutSession', { memberId: 'guilherme' })).session.stale).toBe(true);
    h.clock.current = new Date(NOW.getTime() - 60 * 60 * 1000);
    expect((await h.ok<{ session: { stale: boolean } }>(PEOPLE.guilherme, 'GetActiveWorkoutSession', { memberId: 'guilherme' })).session.stale).toBe(false);
  });
});

describe('RF-SAU-TREINO-018 Planos de treino da família (leitura)', () => {
  interface Summary { planId: string; memberId: string; name: string; model: string; days: number; workouts: number; rests: number; positions: Array<Record<string, unknown>> }
  interface Plans { active: Summary | null; saved: Summary[]; freeWorkouts: Array<{ workoutId: string; name: string; exerciseCount: number; estimatedMinutes: number; lastSessionAt: string | null }> }
  const plans = (h: Harness, memberId: string, who: { userId: string } = PEOPLE.guilherme) => h.ok<Plans>(who, 'ListWorkoutPlans', { memberId });

  const family = (h: Harness) =>
    h.save(
      workout('WA', 'guilherme', 'Empurrar', [{ exerciseId: 'barbell-bench-press' }]),
      workout('WB', 'guilherme', 'Puxar', [{ exerciseId: 'barbell-bent-over-row' }]),
      workout('WL', 'guilherme', 'Pernas', [{ exerciseId: 'back-squat' }, { exerciseId: 'plank' }]),
      plan('P1', 'guilherme', { name: 'ABC com folga', cycle: ['WA', 'WB', null, 'WA', 'WB', null, 'WA', 'WB'].map((workoutId) => ({ workoutId })) }),
      plan('P2', 'guilherme', { name: 'Força em 5 dias', active: false, cycle: [{ workoutId: 'WL' }, { workoutId: null }], updatedAt: '2026-12-03T00:00:00.000Z' }),
      plan('PM', 'marina', { name: 'Semana ABC', model: 'weekly', active: false, days: WEEK.map((weekday) => ({ weekday, workoutId: weekday === 'mon' ? 'WM' : null })), updatedAt: '2026-12-04T00:00:00.000Z' }),
      plan('PT', THEO, { name: 'Plano do Theo', active: false, cycle: [{ workoutId: 'WT' }], updatedAt: '2026-12-05T00:00:00.000Z' }),
    );

  it('[RF-SAU-TREINO-018] C01 Tela de planos de treino', async () => {
    const h = await makeHarness();
    await family(h);
    const result = await plans(h, 'guilherme');
    expect(result.active).toMatchObject({ planId: 'P1', memberId: 'guilherme', name: 'ABC com folga', model: 'cycle', days: 8, workouts: 6, rests: 2 });
    expect(result.active?.positions.slice(0, 3)).toEqual([
      { workoutId: 'WA', workoutName: 'Empurrar', exerciseCount: 1 },
      { workoutId: 'WB', workoutName: 'Puxar', exerciseCount: 1 },
      { workoutId: null },
    ]);
    // Plano semanal guardado da Marina: os 7 dias, com o dia da semana.
    expect(result.saved.find((p) => p.planId === 'PM')?.positions[0]).toEqual({ weekday: 'mon', workoutId: 'WM' });
    // Planos guardados da família, do mais recente ao mais antigo, cada um com o dono e o resumo.
    expect(result.saved.map((p) => [p.planId, p.memberId, p.days, p.workouts, p.rests])).toEqual([
      ['PT', THEO, 1, 1, 0],
      ['PM', 'marina', 7, 1, 6],
      ['P2', 'guilherme', 2, 1, 1],
    ]);
    // Treinos livres: os do membro fora do plano ativo.
    expect(result.freeWorkouts).toEqual([{ workoutId: 'WL', name: 'Pernas', exerciseCount: 2, estimatedMinutes: expect.any(Number), lastSessionAt: null }]);
  });

  it('[RF-SAU-TREINO-018] C02 Arquivar o plano ativo', async () => {
    const h = await makeHarness();
    await family(h);
    await h.save(plan('P1', 'guilherme', { name: 'ABC com folga', active: false, cycle: [{ workoutId: 'WA' }, { workoutId: 'WB' }] }));
    const result = await plans(h, 'guilherme');
    expect(result.active).toBeNull();
    expect(result.freeWorkouts.map((w) => w.workoutId)).toEqual(['WA', 'WB', 'WL']);
    expect(result.saved.map((p) => p.planId)).toContain('P1');
  });

  it('[RF-SAU-TREINO-018] C06 Dependente', async () => {
    const h = await makeHarness();
    await family(h);
    // Os planos do Theo aparecem para os responsáveis; a Lia (dependente) vê só os dela e não pergunta pelos outros.
    expect((await plans(h, 'marina', PEOPLE.marina)).saved.map((p) => p.planId)).toContain('PT');
    expect(await h.refused(PEOPLE.lia, 'ListWorkoutPlans', { memberId: 'guilherme' })).toBe('dependent-own-data-only');
    expect((await plans(h, 'lia', PEOPLE.lia)).saved).toEqual([]);
  });
});
