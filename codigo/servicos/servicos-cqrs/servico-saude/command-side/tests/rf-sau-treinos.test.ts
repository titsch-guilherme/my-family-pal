import { describe, expect, it } from 'vitest';
import type { Plan, Session, Workout } from '../src/domain/model.ts';
import { EX, PEOPLE, THEO, makeHarness, type Harness, type Persona } from './helpers.ts';

const WEEK = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const weekly = (byDay: Partial<Record<(typeof WEEK)[number], string>>, time?: string) =>
  WEEK.map((weekday) => ({ weekday, workoutId: byDay[weekday] ?? null, ...(time && byDay[weekday] ? { time } : {}) }));

const abc = async (h: Harness, memberId = 'guilherme') => ({
  a: await h.simpleWorkout(memberId, 'Treino A', EX.bench),
  b: await h.simpleWorkout(memberId, 'Treino B', EX.squat),
  c: await h.simpleWorkout(memberId, 'Treino C', EX.row),
});

const cyclePlan = (h: Harness, ids: Array<string | null>, memberId = 'guilherme', planId?: string) =>
  h.created(PEOPLE.guilherme, 'SetWorkoutPlan', {
    memberId,
    ...(planId ? { planId } : {}),
    plan: { name: 'ABC com folga', model: 'cycle', cycle: ids.map((workoutId) => ({ workoutId })) },
  });

let sessionSeq = 0;
/** Quick log; answers the saved session (the contract answers only `aggregateId`). */
const quickLog = async (h: Harness, workoutId: string, performedAt: string, memberId = 'guilherme', who: Persona = PEOPLE.guilherme) => {
  const sessionId = await h.created(who, 'LogWorkoutSession', {
    memberId,
    sessionId: `S-${++sessionSeq}`,
    workoutId,
    performedAt,
    durationMinutes: 50,
  });
  const session = h.doc<Session>('SESSION', sessionId) as Session;
  return { sessionId, planPosition: session.planPosition };
};

describe('RF-SAU-TREINO-003 Criar treino', () => {
  it('[RF-SAU-TREINO-003] C01 Treino válido', async () => {
    const h = await makeHarness();
    const workoutId = await h.workoutA('guilherme');
    const workout = h.doc<Workout>('WORKOUT', workoutId);
    expect(workout).toMatchObject({ memberId: 'guilherme', name: 'Treino A — Peito e tríceps', createdBy: 'guilherme' });
    expect(workout?.exercises[0]).toMatchObject({ exerciseId: EX.bench, restSeconds: 90 });
    expect(workout?.exercises[0]?.sets).toEqual(Array.from({ length: 4 }, () => ({ reps: 10, loadKg: 60 })));
    expect(h.events()).toEqual(['WorkoutCreated']);
  });

  it('[RF-SAU-TREINO-003] C02 Exercício por duração', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', {
      memberId: 'guilherme',
      name: 'Core',
      exercises: [{ exerciseId: EX.plank, sets: [{ durationSeconds: 45 }, { durationSeconds: 45 }, { durationSeconds: 45 }] }],
    });
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises[0]?.sets).toEqual([{ durationSeconds: 45 }, { durationSeconds: 45 }, { durationSeconds: 45 }]);
    // Sem repetições nem duração a série não tem alvo.
    expect(await h.refused(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'Core', exercises: [{ exerciseId: EX.plank, sets: [{}] }] })).toBe('set-target-required');
  });

  it('[RF-SAU-TREINO-003] C03 Treino sem exercícios', async () => {
    const h = await makeHarness();
    // O contrato exige ao menos um exercício (minItems 1): recusado antes do domínio, nada é salvo.
    expect((await h.send(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'Vazio', exercises: [] })).status).toBe(400);
    expect(h.repo.docs.size).toBe(0);
  });

  it('[RF-SAU-TREINO-003] C04 Dependente com conta vinculada', async () => {
    const h = await makeHarness();
    await h.simpleWorkout('lia', 'Treino da Lia', EX.bench, PEOPLE.lia);
    expect(await h.refused(PEOPLE.lia, 'CreateWorkout', { memberId: 'marina', name: 'X', exercises: [{ exerciseId: EX.bench, sets: [{ reps: 5 }] }] }, 403)).toBe('dependent-own-data-only');
    expect(await h.refused(PEOPLE.lia, 'CreateWorkout', { memberId: THEO, name: 'X', exercises: [{ exerciseId: EX.bench, sets: [{ reps: 5 }] }] }, 403)).toBe('dependent-own-data-only');
  });

  const exercises = [{ exerciseId: EX.bench, sets: [{ reps: 10 }] }];

  it('[RF-SAU-TREINO-003] C06 Entra no plano por padrão (decidido em 2026-12-15, TRE-06)', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h);
    const planId = await cyclePlan(h, [a, b, c, null, a, b, c, null]);
    await quickLog(h, c, '2026-12-07T10:00:00.000Z');
    const before = h.doc<Plan>('PLAN', planId) as Plan;
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'Braços', exercises, placement: { cycle: 'end' } });
    const plan = h.doc<Plan>('PLAN', planId) as Plan;
    expect(plan.cycle).toHaveLength(9);
    expect(plan.cycle?.[8]).toEqual({ workoutId });
    // O que já foi feito não muda de lugar.
    expect(plan.lastPosition).toBe(before.lastPosition);
    expect(h.events().slice(-2)).toEqual(['WorkoutCreated', 'WorkoutPlanSet']);
    // Um plano por estrutura não tem dia da semana, e vai até 28 dias; nada é salvo quando o lugar é recusado.
    const saved = h.repo.docs.size;
    expect(await h.refused(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'X', exercises, placement: { weekday: 'mon' } })).toBe('plan-placement-invalid');
    await cyclePlan(h, Array.from({ length: 28 }, () => a), 'guilherme', planId);
    expect(await h.refused(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'X', exercises, placement: { cycle: 'end' } })).toBe('plan-cycle-full');
    expect(h.repo.docs.size).toBe(saved);
  });

  it('[RF-SAU-TREINO-003] C07 Dia da semana no plano semanal', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h, 'marina');
    const planId = await h.created(PEOPLE.marina, 'SetWorkoutPlan', { memberId: 'marina', plan: { name: 'Semana ABC', model: 'weekly', days: weekly({ mon: a, wed: b, fri: c }, '18:00') } });
    const place = (weekday: string) => h.created(PEOPLE.marina, 'CreateWorkout', { memberId: 'marina', name: 'Treino D', exercises, placement: { weekday } });
    const day = (weekday: string) => (h.doc<Plan>('PLAN', planId) as Plan).days?.find((d) => d.weekday === weekday);
    const onRest = await place('tue');
    expect(day('tue')).toMatchObject({ workoutId: onRest, time: null });
    // Num dia que já tem treino, o novo toma o lugar, no mesmo horário, e o antigo vira livre.
    const replacing = await place('wed');
    expect(day('wed')).toMatchObject({ workoutId: replacing, time: '18:00' });
    expect(h.doc<Workout>('WORKOUT', b)).toBeDefined();
    expect(await h.refused(PEOPLE.marina, 'CreateWorkout', { memberId: 'marina', name: 'X', exercises, placement: { cycle: 'end' } })).toBe('plan-placement-invalid');
  });

  it('[RF-SAU-TREINO-003] C08 Treino livre', async () => {
    const h = await makeHarness();
    const { a } = await abc(h);
    const planId = await cyclePlan(h, [a, null]);
    const before = h.doc<Plan>('PLAN', planId);
    await h.created(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'Braços', exercises });
    expect(h.doc<Plan>('PLAN', planId)).toEqual(before);
    expect(h.events().at(-1)).toBe('WorkoutCreated');
  });

  it('[RF-SAU-TREINO-003] C09 Sem plano de treino ativo', async () => {
    const h = await makeHarness();
    // O plano foi arquivado enquanto o treino era montado: o treino é salvo, livre.
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'Braços', exercises, placement: { cycle: 'end' } });
    expect(h.doc<Workout>('WORKOUT', workoutId)).toBeDefined();
    expect(h.events()).toEqual(['WorkoutCreated']);
  });
});

describe('RF-SAU-TREINO-004 Editar treino', () => {
  it('[RF-SAU-TREINO-004] C01 Atualizar carga', async () => {
    const h = await makeHarness();
    const workoutId = await h.workoutA('guilherme');
    await quickLog(h, workoutId, '2026-12-07T18:00:00.000Z');
    const before = h.doc<Session>('SESSION', `S-${sessionSeq}`);
    const workout = h.doc<Workout>('WORKOUT', workoutId) as Workout;
    await h.ok(PEOPLE.guilherme, 'UpdateWorkout', {
      workoutId,
      name: workout.name,
      exercises: workout.exercises.map((e, i) => ({
        exerciseId: e.exerciseId,
        sets: i === 0 ? e.sets.map((s) => ({ ...s, loadKg: 62.5 })) : e.sets,
      })),
    });
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises[0]?.sets[0]?.loadKg).toBe(62.5);
    expect(h.doc<Session>('SESSION', `S-${sessionSeq}`)).toEqual(before);
    expect(h.events().at(-1)).toBe('WorkoutUpdated');
  });
});

describe('RF-SAU-TREINO-005 Excluir treino', () => {
  it('[RF-SAU-TREINO-005] C01 Exclusão', async () => {
    const h = await makeHarness();
    const { a, b } = await abc(h);
    const planId = await h.created(PEOPLE.guilherme, 'SetWorkoutPlan', {
      memberId: 'guilherme',
      plan: { name: 'Semana', model: 'weekly', days: weekly({ mon: a, wed: b }) },
    });
    await quickLog(h, a, '2026-12-07T18:00:00.000Z');
    const sessionId = `S-${sessionSeq}`;
    await h.ok(PEOPLE.guilherme, 'DeleteWorkout', { workoutId: a });
    expect(h.doc('WORKOUT', a)).toBeUndefined();
    expect(h.doc<Plan>('PLAN', planId)?.days?.find((d) => d.weekday === 'mon')?.workoutId).toBeNull();
    expect(h.doc<Session>('SESSION', sessionId)).toMatchObject({ workoutId: a, workoutName: 'Treino A' });
    expect(h.events().at(-1)).toBe('WorkoutDeleted');
  });
});

describe('RF-SAU-TREINO-006 Plano semanal', () => {
  it('[RF-SAU-TREINO-006] C01 Montar o plano', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h);
    const planId = await h.created(PEOPLE.guilherme, 'SetWorkoutPlan', {
      memberId: 'guilherme',
      plan: { name: 'Semana', model: 'weekly', days: weekly({ mon: a, wed: b, fri: c }) },
    });
    // A, –, B, –, C, –, –
    expect(h.doc<Plan>('PLAN', planId)?.days?.map((d) => d.workoutId)).toEqual([a, null, b, null, c, null, null]);
    expect(h.doc<Plan>('PLAN', planId)).toMatchObject({ model: 'weekly', active: true });
  });

  it('[RF-SAU-TREINO-006] C02 Próximo treino', async () => {
    const h = await makeHarness();
    const { b } = await abc(h);
    const planId = await h.created(PEOPLE.guilherme, 'SetWorkoutPlan', {
      memberId: 'guilherme',
      plan: { name: 'Semana', model: 'weekly', days: weekly({ wed: b }, '18:00') },
    });
    // O horário fica no dia do plano; "Próximo treino · amanhã 18:00" é calculado na leitura (query-side).
    expect(h.doc<Plan>('PLAN', planId)?.days?.find((d) => d.weekday === 'wed')).toEqual({ weekday: 'wed', workoutId: b, time: '18:00' });
  });

  it('[RF-SAU-TREINO-006] C03 Folga', async () => {
    const h = await makeHarness();
    const { a } = await abc(h);
    const planId = await h.created(PEOPLE.guilherme, 'SetWorkoutPlan', {
      memberId: 'guilherme',
      plan: { name: 'Semana', model: 'weekly', days: weekly({ mon: a }, '07:00') },
    });
    expect(h.doc<Plan>('PLAN', planId)?.days?.find((d) => d.weekday === 'sun')).toEqual({ weekday: 'sun', workoutId: null, time: null });
  });

  it('[RF-SAU-TREINO-006] C04 Sem lembrete', async () => {
    const h = await makeHarness();
    const { a } = await abc(h);
    h.repo.outbox.length = 0;
    await h.ok(PEOPLE.guilherme, 'SetWorkoutPlan', { memberId: 'guilherme', plan: { name: 'Semana', model: 'weekly', days: weekly({ mon: a }, '07:00') } });
    // Só o fato do plano; nenhum lembrete ou notificação é agendado nesta fase (SAU-P-03).
    expect(h.events()).toEqual(['WorkoutPlanSet']);
  });
});

describe('RF-SAU-TREINO-007 Registrar sessão rápida', () => {
  it('[RF-SAU-TREINO-007] C01 Registrar sessão', async () => {
    const h = await makeHarness();
    const workoutId = await h.workoutA('guilherme');
    const sessionId = await h.created(PEOPLE.guilherme, 'LogWorkoutSession', {
      memberId: 'guilherme',
      sessionId: 'S-QUICK',
      workoutId,
      performedAt: '2026-12-08T11:00:00.000Z',
      durationMinutes: 52,
    });
    expect(sessionId).toBe('S-QUICK');
    expect(h.doc<Session>('SESSION', 'S-QUICK')).toMatchObject({ recordedBy: 'guilherme', status: 'completed', mode: 'quick', workoutId, performedAt: '2026-12-08T11:00:00.000Z', durationMinutes: 52 });
    expect(h.lastEvent()).toMatchObject({ type: 'mfp.health.WorkoutSessionCompleted.v1', data: { mode: 'quick', durationMinutes: 52 } });
  });

  it('[RF-SAU-TREINO-007] C02 Sessão com ajustes', async () => {
    const h = await makeHarness();
    const workoutId = await h.workoutA('guilherme');
    await h.ok(PEOPLE.guilherme, 'LogWorkoutSession', {
      memberId: 'guilherme',
      sessionId: 'S-ADJ',
      workoutId,
      performedAt: '2026-12-08T11:00:00.000Z',
      exercises: [{ exerciseId: EX.bench, sets: [0, 1, 2, 3].map((setIndex) => ({ setIndex, reps: 10, loadKg: 65 })) }],
    });
    expect(h.doc<Session>('SESSION', 'S-ADJ')?.exercises[0]?.sets.every((s) => s.loadKg === 65 && s.completedAt)).toBe(true);
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises[0]?.sets[0]?.loadKg).toBe(60);
    // Corrigir a sessão depois também não mexe no treino.
    await h.ok(PEOPLE.guilherme, 'UpdateWorkoutSession', {
      sessionId: 'S-ADJ',
      exercises: [{ exerciseId: EX.bench, sets: [{ setIndex: 0, reps: 10, loadKg: 67.5 }] }],
    });
    expect(h.doc<Session>('SESSION', 'S-ADJ')?.exercises[0]?.sets).toHaveLength(1);
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises[0]?.sets[0]?.loadKg).toBe(60);
  });

  it('[RF-SAU-TREINO-007] C03 Dependente com conta vinculada', async () => {
    const h = await makeHarness();
    const workoutId = await h.simpleWorkout('lia', 'Treino da Lia', EX.bench, PEOPLE.lia);
    const result = await quickLog(h, workoutId, '2026-12-08T10:00:00.000Z', 'lia', PEOPLE.lia);
    expect(h.doc<Session>('SESSION', result.sessionId)).toMatchObject({ memberId: 'lia', recordedBy: 'lia' });
    const marinaWorkout = await h.simpleWorkout('marina', 'Treino M');
    expect(await h.refused(PEOPLE.lia, 'LogWorkoutSession', { memberId: 'marina', sessionId: 'S-X', workoutId: marinaWorkout, performedAt: '2026-12-08T10:00:00.000Z' }, 403)).toBe('dependent-own-data-only');
  });

  it('[RF-SAU-TREINO-007] C04 Registro rápido sem a execução (pedido de 2026-12-15, TRE-02)', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h);
    const planId = await cyclePlan(h, [a, b, c, null]);
    await quickLog(h, a, '2026-12-07T10:00:00.000Z');
    const { sessionId, planPosition } = await quickLog(h, b, '2026-12-08T11:14:00.000Z');
    expect(planPosition).toBe(1);
    expect(h.doc<Session>('SESSION', sessionId)).toMatchObject({ mode: 'quick', durationMinutes: 50, exercises: [] });
    expect(h.doc<Plan>('PLAN', planId)?.lastPosition).toBe(1);
  });

  it('[RF-SAU-TREINO-007] C05 Registro rápido de um dia anterior', async () => {
    const h = await makeHarness();
    const { a, b } = await abc(h);
    await cyclePlan(h, [a, b]);
    const yesterday = '2026-12-07T21:00:00.000Z';
    const { sessionId, planPosition } = await quickLog(h, a, yesterday);
    expect(planPosition).toBe(0);
    expect(h.doc<Session>('SESSION', sessionId)?.performedAt).toBe(yesterday);
    const log = (performedAt: string) => ({ memberId: 'guilherme', sessionId: 'S-OLD', workoutId: b, performedAt });
    expect(await h.refused(PEOPLE.guilherme, 'LogWorkoutSession', log('2026-12-09T12:00:00.000Z'))).toBe('future-date');
    // São Paulo (UTC-3): 8 November starts at 03:00Z. The whole day 30 days ago is accepted; the minute before is not.
    expect(await h.refused(PEOPLE.guilherme, 'LogWorkoutSession', log('2026-11-08T02:59:00.000Z'))).toBe('date-too-old');
    await h.ok(PEOPLE.guilherme, 'LogWorkoutSession', log('2026-11-08T03:00:00.000Z'));
  });

  it('data futura é recusada', async () => {
    const h = await makeHarness();
    expect(await h.refused(PEOPLE.guilherme, 'LogWorkoutSession', { memberId: 'guilherme', sessionId: 'S-F', workoutId: null, performedAt: '2026-12-09T12:00:00.000Z' })).toBe('future-date');
  });
});

describe('RF-SAU-TREINO-008 Treinos do dependente pelo responsável', () => {
  it('[RF-SAU-TREINO-008] C01 Responsável', async () => {
    const h = await makeHarness();
    const workoutId = await h.simpleWorkout(THEO, 'Treino do Theo');
    expect(h.doc<Workout>('WORKOUT', workoutId)).toMatchObject({ memberId: THEO, createdBy: 'guilherme' });
  });

  // Every active adult is guardian of the family's dependents (DIV-015, RN-IDF-MEMBRO-004).
  it('[RF-SAU-TREINO-008] C02 Membro adulto também é responsável', async () => {
    const h = await makeHarness();
    const create = { memberId: THEO, name: 'X', exercises: [{ exerciseId: EX.bench, sets: [{ reps: 5 }] }] };
    const workoutId = await h.created(PEOPLE.marina, 'CreateWorkout', create);
    expect(h.doc<Workout>('WORKOUT', workoutId)).toMatchObject({ memberId: THEO, createdBy: 'marina' });
    const { memberId: _m, ...update } = create;
    await h.ok(PEOPLE.marina, 'UpdateWorkout', { workoutId, ...update, name: 'Y' });
    await h.ok(PEOPLE.marina, 'DeleteWorkout', { workoutId });
  });

  it('[RF-SAU-TREINO-008] C03 Quem não é responsável', async () => {
    const h = await makeHarness();
    const create = { memberId: THEO, name: 'X', exercises: [{ exerciseId: EX.bench, sets: [{ reps: 5 }] }] };
    // Another dependent, with a linked account, does not reach Theo's workouts.
    expect(await h.refused(PEOPLE.lia, 'CreateWorkout', create, 403)).toBe('dependent-own-data-only');
    // Every active adult is guardian (DIV-015): besides dependents, only someone outside the family is refused.
    expect(await h.refused(PEOPLE.outsider, 'CreateWorkout', create, 403)).toBe('not-a-family-member');
    const workoutId = await h.simpleWorkout(THEO, 'Treino do Theo');
    const { memberId: _m, ...update } = create;
    expect(await h.refused(PEOPLE.outsider, 'UpdateWorkout', { workoutId, ...update }, 403)).toBe('not-a-family-member');
    expect(await h.refused(PEOPLE.outsider, 'DeleteWorkout', { workoutId }, 403)).toBe('not-a-family-member');
  });
});

describe('RF-SAU-TREINO-009 Adultos editam treinos uns dos outros', () => {
  it('[RF-SAU-TREINO-009] C01 Adulto edita o treino de outro adulto', async () => {
    const h = await makeHarness();
    const workoutId = await h.simpleWorkout('marina', 'Treino da Marina', EX.squat, PEOPLE.guilherme);
    expect(h.doc<Workout>('WORKOUT', workoutId)).toMatchObject({ memberId: 'marina', createdBy: 'guilherme', updatedBy: 'guilherme' });
    await h.ok(PEOPLE.marina, 'UpdateWorkout', { workoutId, name: 'Treino da Marina 2', exercises: [{ exerciseId: EX.squat, sets: [{ reps: 8 }] }] });
    expect(h.doc<Workout>('WORKOUT', workoutId)).toMatchObject({ createdBy: 'guilherme', updatedBy: 'marina' });
  });
});

describe('RF-SAU-TREINO-010 Plano por estrutura (ciclo)', () => {
  it('[RF-SAU-TREINO-010] C01 Plano por estrutura com folgas', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h);
    const planId = await cyclePlan(h, [a, b, c, null, a, b, c, null]);
    const plan = h.doc<Plan>('PLAN', planId) as Plan;
    expect(plan).toMatchObject({ model: 'cycle', name: 'ABC com folga', days: null, lastPosition: null });
    expect(plan.cycle).toHaveLength(8);
    expect(plan.cycle?.filter((p) => p.workoutId !== null)).toHaveLength(6);
  });

  it('[RF-SAU-TREINO-010] C02 Exemplos de estrutura', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h);
    const d = await h.simpleWorkout('guilherme', 'Treino D', EX.curl);
    // Estruturas de exemplo: ABC, ABCD, AB com folgas; todas são ciclos de treinos e folgas.
    for (const structure of [[a, b, c], [a, b, c, d, null], [a, null, b, null]]) {
      const planId = await cyclePlan(h, structure);
      expect(h.doc<Plan>('PLAN', planId)?.cycle?.map((p) => p.workoutId)).toEqual(structure);
    }
    expect(await h.refused(PEOPLE.guilherme, 'SetWorkoutPlan', { memberId: 'guilherme', plan: { name: 'Só folga', model: 'cycle', cycle: [{ workoutId: null }] } })).toBe('plan-without-workouts');
  });

  it.each([
    ['A B C folga A B C folga', 8],
    ['A B C D folga A B C D folga', 10],
    ['A B C D E', 5],
  ])('[RF-SAU-TREINO-010] C03 ciclo de <tamanho> dias: %s -> %i posições', async (structure, size) => {
    const h = await makeHarness();
    const ids: Record<string, string> = {};
    for (const letter of ['A', 'B', 'C', 'D', 'E']) ids[letter] = await h.simpleWorkout('guilherme', `Treino ${letter}`);
    const planId = await cyclePlan(h, structure.split(' ').map((t) => (t === 'folga' ? null : (ids[t] as string))));
    expect(h.doc<Plan>('PLAN', planId)?.cycle).toHaveLength(size);
  });

  it('[RF-SAU-TREINO-010] C04 Próximo treino pula a folga', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h);
    const planId = await cyclePlan(h, [a, b, c, null, a, b, c, null]);
    await quickLog(h, a, '2026-12-05T10:00:00.000Z');
    await quickLog(h, b, '2026-12-06T10:00:00.000Z');
    const third = await quickLog(h, c, '2026-12-07T10:00:00.000Z');
    expect(third.planPosition).toBe(2); // posição 3 (base 1)
    expect(h.doc<Plan>('PLAN', planId)?.lastPosition).toBe(2);
    // Posição 4 é folga; a próxima sessão do Treino A cumpre a posição 5, não a 1.
    const next = await quickLog(h, a, '2026-12-08T10:00:00.000Z');
    expect(next.planPosition).toBe(4);
  });

  it('[RF-SAU-TREINO-010] C05 Dias livres', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h);
    const planId = await cyclePlan(h, [a, b, c, null]);
    await quickLog(h, a, '2026-12-05T10:00:00.000Z');
    // Três dias depois o plano continua em B: o tempo passado não pula posições.
    expect(h.doc<Plan>('PLAN', planId)?.lastPosition).toBe(0);
    expect((await quickLog(h, b, '2026-12-08T10:00:00.000Z')).planPosition).toBe(1);
  });

  it('[RF-SAU-TREINO-010] C06 Volta ao início', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h);
    await cyclePlan(h, [a, b, c, null]);
    await quickLog(h, a, '2026-12-01T10:00:00.000Z');
    await quickLog(h, b, '2026-12-02T10:00:00.000Z');
    expect((await quickLog(h, c, '2026-12-03T10:00:00.000Z')).planPosition).toBe(2);
    expect((await quickLog(h, a, '2026-12-05T10:00:00.000Z')).planPosition).toBe(0);
  });

  it('[RF-SAU-TREINO-010] C07 Reordenar o ciclo', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h);
    const planId = await cyclePlan(h, [a, b, c, null]);
    const done = await quickLog(h, a, '2026-12-05T10:00:00.000Z');
    const before = h.doc<Session>('SESSION', done.sessionId);
    await cyclePlan(h, [a, null, b, c], 'guilherme', planId);
    expect(h.doc<Plan>('PLAN', planId)?.cycle?.map((p) => p.workoutId)).toEqual([a, null, b, c]);
    expect(h.doc<Session>('SESSION', done.sessionId)).toEqual(before);
  });

  it.each([
    ['levar o treino feito para o fim', 'abc', 0, 'bca', 2],
    ['trazer outro treino para antes do feito', 'abc', 0, 'cab', 1],
    ['mover a folga', 'abc-', 2, 'a-bc', 3],
    ['reordenar com treinos repetidos', 'abab', 2, 'baba', 3],
    ['só tirar uma posição repetida antes da feita', 'abaca', 2, 'baca', 1],
    ['só acrescentar no começo', 'abc', 1, 'cabc', 2],
    ['tirar o treino feito passa ao anterior', 'abc', 1, 'ac', 0],
    ['tirar o primeiro, feito, passa ao último', 'abc', 0, 'bc', 1],
    ['trocar o treino feito por outro no lugar', 'abc', 1, 'adc', 1],
    ['nenhum treino do ciclo antigo', 'ab', 1, 'c', null],
    ['nada muda no ciclo', 'abca', 3, 'abca', 3],
    ['levar para o fim o treino feito que se repete', 'abac', 0, 'baca', 3],
    ['trazer para o começo o treino feito que se repete', 'abac', 2, 'aabc', 1],
    ['trocar no lugar o treino feito que se repete', 'abac', 2, 'abdc', 2],
    ['tirar a segunda vez do treino feito passa ao anterior', 'abac', 2, 'abc', 1],
    ['tirar a primeira vez do treino feito passa ao último', 'abac', 0, 'bac', 2],
  ])('[RF-SAU-TREINO-010] C07 Reordenar o ciclo: a última posição feita acompanha o treino (%s)', async (_, before, last, after, expected) => {
    const h = await makeHarness();
    const ids: Record<string, string | null> = { ...(await abc(h)), d: await h.simpleWorkout('guilherme', 'Treino D', EX.bench), '-': null };
    const cycle = (days: string) => [...days].map((day) => ids[day] ?? null);
    const planId = await cyclePlan(h, cycle(before));
    for (let position = 0; position <= last; position += 1) {
      const workoutId = cycle(before)[position];
      if (workoutId) await quickLog(h, workoutId, `2026-12-0${position + 1}T10:00:00.000Z`);
    }
    expect(h.doc<Plan>('PLAN', planId)?.lastPosition).toBe(last);
    await cyclePlan(h, cycle(after), 'guilherme', planId);
    expect(h.doc<Plan>('PLAN', planId)?.lastPosition).toBe(expected);
  });

  it('[RF-SAU-TREINO-010] C08 Trocar o modelo do plano', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h);
    const planId = await cyclePlan(h, [a, b, c, null]);
    // Mudar para semanal exige atribuir cada treino a um dia.
    expect(await h.refused(PEOPLE.guilherme, 'SetWorkoutPlan', { memberId: 'guilherme', planId, plan: { name: 'ABC', model: 'weekly' } })).toBe('plan-days-invalid');
    await h.ok(PEOPLE.guilherme, 'SetWorkoutPlan', { memberId: 'guilherme', planId, plan: { name: 'ABC', model: 'weekly', days: weekly({ mon: a, wed: b, fri: c }) } });
    expect(h.doc<Plan>('PLAN', planId)).toMatchObject({ model: 'weekly', cycle: null, active: true });
    for (const id of [a, b, c]) expect(h.doc('WORKOUT', id)).toBeDefined();
  });

  it('um novo plano desativa o anterior (um ativo por membro)', async () => {
    const h = await makeHarness();
    const { a } = await abc(h);
    const first = await cyclePlan(h, [a]);
    const second = await cyclePlan(h, [a, null]);
    expect(h.doc<Plan>('PLAN', first)?.active).toBe(false);
    expect(h.doc<Plan>('PLAN', second)?.active).toBe(true);
    expect(h.lastEvent()?.data).toMatchObject({ deactivatedPlanId: first });
  });
});

describe('RF-SAU-TREINO-011 Alvo por série', () => {
  const row = (sets: object[]) => ({ memberId: 'guilherme', name: 'Costas', exercises: [{ exerciseId: EX.row, sets }] });

  it('[RF-SAU-TREINO-011] C01 Séries diferentes', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', row([13, 9, 11, 11].map((reps) => ({ reps, loadKg: 40 }))));
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises[0]?.sets.map((s) => s.reps)).toEqual([13, 9, 11, 11]);
  });

  it('[RF-SAU-TREINO-011] C02 Séries iguais', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', row([0, 1, 2].map(() => ({ reps: 12, loadKg: 14 }))));
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises[0]?.sets).toEqual([0, 1, 2].map(() => ({ reps: 12, loadKg: 14 })));
  });

  it('[RF-SAU-TREINO-011] C03 Ajuste em lote', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', row([0, 1, 2].map(() => ({ reps: 12, loadKg: 14 }))));
    // "Aplicar às séries seguintes" é montado no cliente; o service guarda o alvo de cada série recebido.
    const { memberId: _m, ...update } = row([0, 1, 2].map(() => ({ reps: 12, loadKg: 16 })));
    await h.ok(PEOPLE.guilherme, 'UpdateWorkout', { workoutId, ...update });
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises[0]?.sets.map((s) => s.loadKg)).toEqual([16, 16, 16]);
  });
});

describe('RF-SAU-TREINO-012 Reordenar exercícios', () => {
  const ex = (exerciseId: string, supersetGroup: number | null = null) => ({ exerciseId, sets: [{ reps: 10 }], supersetGroup });

  it('[RF-SAU-TREINO-012] C01 Arrastar', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'Costas', exercises: [ex('crunch'), ex(EX.pullUp)] });
    await h.ok(PEOPLE.guilherme, 'UpdateWorkout', { workoutId, name: 'Costas', exercises: [ex(EX.pullUp), ex('crunch')] });
    const workout = h.doc<Workout>('WORKOUT', workoutId) as Workout;
    expect(workout.exercises.map((e) => e.exerciseId)).toEqual([EX.pullUp, 'crunch']);
    expect(workout.exercises.map((e) => e.sets)).toEqual([[{ reps: 10 }], [{ reps: 10 }]]);
  });

  it('[RF-SAU-TREINO-012] C02 Reordenar sem arrastar (acessibilidade)', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'Costas', exercises: [ex('crunch'), ex(EX.pullUp), ex(EX.row)] });
    // "Mover para baixo" no primeiro: o mesmo UpdateWorkout com a nova ordem.
    await h.ok(PEOPLE.guilherme, 'UpdateWorkout', { workoutId, name: 'Costas', exercises: [ex(EX.pullUp), ex('crunch'), ex(EX.row)] });
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises.map((e) => e.exerciseId)).toEqual([EX.pullUp, 'crunch', EX.row]);
  });

  it('[RF-SAU-TREINO-012] C03 Superset se move junto', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', {
      memberId: 'guilherme',
      name: 'Braços',
      exercises: [ex(EX.bench), ex(EX.curl, 1), ex(EX.pushdown, 1)],
    });
    await h.ok(PEOPLE.guilherme, 'UpdateWorkout', { workoutId, name: 'Braços', exercises: [ex(EX.curl, 1), ex(EX.pushdown, 1), ex(EX.bench)] });
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises.map((e) => [e.exerciseId, e.supersetGroup])).toEqual([[EX.curl, 1], [EX.pushdown, 1], [EX.bench, null]]);
    // Separar o grupo é recusado: um superset fica sempre junto.
    expect(await h.refused(PEOPLE.guilherme, 'UpdateWorkout', { workoutId, name: 'Braços', exercises: [ex(EX.curl, 1), ex(EX.bench), ex(EX.pushdown, 1)] })).toBe('superset-not-consecutive');
  });
});

describe('RF-SAU-TREINO-013 Superset', () => {
  const arms = (curlGroup: number | null, pushdownGroup: number | null) => ({
    memberId: 'guilherme',
    name: 'Braços',
    exercises: [
      { exerciseId: EX.curl, sets: [{ reps: 10, loadKg: 30 }], restSeconds: 60, supersetGroup: curlGroup },
      { exerciseId: EX.pushdown, sets: [{ reps: 12, loadKg: 20 }], restSeconds: 90, supersetGroup: pushdownGroup },
    ],
  });

  it('[RF-SAU-TREINO-013] C01 Criar superset', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', arms(7, 7));
    // O grupo é renumerado a partir de 1.
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises.map((e) => e.supersetGroup)).toEqual([1, 1]);
    expect(await h.refused(PEOPLE.guilherme, 'CreateWorkout', arms(1, null))).toBe('superset-size');
  });

  it('[RF-SAU-TREINO-013] C02 Desfazer superset', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', arms(1, 1));
    const { memberId: _m, ...update } = arms(null, null);
    await h.ok(PEOPLE.guilherme, 'UpdateWorkout', { workoutId, ...update });
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises.map((e) => [e.exerciseId, e.supersetGroup])).toEqual([[EX.curl, null], [EX.pushdown, null]]);
  });

  it('[RF-SAU-TREINO-013] C03 Descanso do superset', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', arms(1, 1));
    await h.ok(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-SS', workoutId });
    const curl = await h.ok<{ restSeconds: number }>(PEOPLE.guilherme, 'LogWorkoutSet', { sessionId: 'S-SS', exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 30 });
    const pushdown = await h.ok<{ restSeconds: number }>(PEOPLE.guilherme, 'LogWorkoutSet', { sessionId: 'S-SS', exerciseIndex: 1, setIndex: 0, reps: 12, loadKg: 20 });
    expect(curl.restSeconds).toBe(0);
    expect(pushdown.restSeconds).toBe(150); // 1:00 + 1:30
  });
});

describe('RF-SAU-TREINO-014 Trocar exercício do treino', () => {
  it('[RF-SAU-TREINO-014] C01 Sugestões de troca', async () => {
    const h = await makeHarness();
    const workoutId = await h.simpleWorkout('guilherme', 'Costas', EX.row);
    // A lista de sugestões vem de QRY-SearchExercises (similarTo, query-side); trocar por qualquer exercício da biblioteca é aceito.
    await h.ok(PEOPLE.guilherme, 'UpdateWorkout', { workoutId, name: 'Costas', exercises: [{ exerciseId: 'lat-pulldown', sets: [{ reps: 10 }] }] });
    expect(await h.refused(PEOPLE.guilherme, 'UpdateWorkout', { workoutId, name: 'Costas', exercises: [{ exerciseId: 'nao-existe', sets: [{ reps: 10 }] }] })).toBe('exercise-not-found');
  });

  it('[RF-SAU-TREINO-014] C02 Troca mantém as séries', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', {
      memberId: 'guilherme',
      name: 'Costas',
      exercises: [{ exerciseId: EX.row, sets: [0, 1, 2, 3].map(() => ({ reps: 10, loadKg: 40 })), restSeconds: 120 }],
    });
    // O cliente envia o novo exercício com as mesmas séries e repetições e sem carga (equipamento mudou).
    await h.ok(PEOPLE.guilherme, 'UpdateWorkout', {
      workoutId,
      name: 'Costas',
      exercises: [{ exerciseId: EX.oneArmRow, sets: [0, 1, 2, 3].map(() => ({ reps: 10 })), restSeconds: 120 }],
    });
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises[0]).toEqual({ exerciseId: EX.oneArmRow, sets: [0, 1, 2, 3].map(() => ({ reps: 10 })), restSeconds: 120, supersetGroup: null });
  });
});

describe('RF-SAU-TREINO-015 Descanso e duração estimada', () => {
  it('[RF-SAU-TREINO-015] C01 Descanso padrão', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', {
      memberId: 'guilherme',
      name: 'A',
      exercises: [{ exerciseId: EX.bench, sets: [{ reps: 10 }] }, { exerciseId: EX.row, sets: [{ reps: 10 }], restSeconds: 45 }],
    });
    expect(h.doc<Workout>('WORKOUT', workoutId)?.exercises.map((e) => e.restSeconds)).toEqual([90, 45]);
  });

  it('[RF-SAU-TREINO-015] C02 Duração estimada', async () => {
    const h = await makeHarness();
    const ids = ['barbell-bench-press', 'incline-dumbbell-press', 'cable-crossover', 'triceps-rope-pushdown', 'overhead-dumbbell-triceps-extension', 'bench-dip', 'plank'];
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', {
      memberId: 'guilherme',
      name: 'Peito',
      exercises: ids.map((exerciseId) => ({ exerciseId, sets: [0, 1, 2].map(() => (exerciseId === 'plank' ? { durationSeconds: 45 } : { reps: 10 })) })),
    });
    // Sem duração informada, a lista calcula na leitura (query-side, RN-SAU-TREINO-015); o treino guarda o necessário.
    const workout = h.doc<Workout>('WORKOUT', workoutId) as Workout;
    expect(workout.estimatedMinutes).toBeNull();
    expect(workout.exercises).toHaveLength(7);
    expect(workout.exercises.every((e) => e.sets.length === 3 && e.restSeconds === 90)).toBe(true);
  });
});

describe('RF-SAU-TREINO-016 Copiar treino ou plano', () => {
  const strengthPlan = async (h: Harness) => {
    const ids = [];
    for (const name of ['Empurrar', 'Puxar', 'Pernas', 'Ombros', 'Braços']) ids.push(await h.workoutA('guilherme').then(async (id) => {
      const w = h.doc<Workout>('WORKOUT', id) as Workout;
      await h.ok(PEOPLE.guilherme, 'UpdateWorkout', { workoutId: id, name, exercises: w.exercises.map(({ exerciseId, sets }) => ({ exerciseId, sets })) });
      return id;
    }));
    const planId = await h.created(PEOPLE.guilherme, 'SetWorkoutPlan', {
      memberId: 'guilherme',
      plan: { name: 'Força em 5 dias', model: 'cycle', cycle: [...ids.map((workoutId) => ({ workoutId })), { workoutId: null }, { workoutId: null }] },
    });
    return { ids, planId };
  };

  it('[RF-SAU-TREINO-016] C01 Copiar para outro adulto', async () => {
    const h = await makeHarness();
    const { ids, planId } = await strengthPlan(h);
    await quickLog(h, ids[0] as string, '2026-12-07T10:00:00.000Z');
    const reply = await h.send<{ workoutIds: string[]; planId: string }>(PEOPLE.guilherme, 'CopyWorkout', { scope: 'plan', sourceId: planId, targetMemberId: 'marina' });
    expect(reply.body.result.workoutIds).toHaveLength(5);
    // A cópia é o agregado novo (DEC-050): o plano copiado.
    expect(reply.body.aggregateId).toBe(reply.body.result.planId);
    expect(h.doc<Plan>('PLAN', reply.body.result.planId)).toMatchObject({ memberId: 'marina', copiedFrom: planId });
    const copies = [...h.repo.docs.values()].filter((d) => d.memberId === 'marina');
    expect(copies.filter((d) => d.kind === 'WORKOUT')).toHaveLength(5);
    expect(copies.filter((d) => d.kind === 'SESSION')).toHaveLength(0);
    const plan = copies.find((d): d is Plan => d.kind === 'PLAN') as Plan;
    expect(plan).toMatchObject({ name: 'Força em 5 dias', active: true, copiedFrom: planId, lastPosition: null });
    expect(plan.cycle?.every((p) => p.workoutId === null || h.doc<Workout>('WORKOUT', p.workoutId)?.memberId === 'marina')).toBe(true);
    expect(copies.filter((d): d is Workout => d.kind === 'WORKOUT').every((w) => w.copiedFromMemberId === 'guilherme')).toBe(true);
    expect(h.lastEvent()).toMatchObject({ type: 'mfp.health.WorkoutCopied.v1', data: { sourceMemberId: 'guilherme', targetMemberId: 'marina' } });
  });

  it('[RF-SAU-TREINO-016] C02 Copiar para um dependente', async () => {
    const h = await makeHarness();
    const workoutId = await h.workoutA('guilherme');
    const reply = await h.send<{ workoutIds: string[]; planId: null }>(PEOPLE.guilherme, 'CopyWorkout', { scope: 'workout', sourceId: workoutId, targetMemberId: THEO });
    expect(reply.body).toMatchObject({ aggregateId: reply.body.result.workoutIds[0], result: { planId: null } });
    const copy = h.doc<Workout>('WORKOUT', reply.body.result.workoutIds[0] as string) as Workout;
    expect(copy.memberId).toBe(THEO);
    expect(copy.exercises.flatMap((e) => e.sets).every((s) => s.loadKg === undefined && s.reps !== undefined)).toBe(true);
  });

  it('[RF-SAU-TREINO-016] C03 Cópia independente', async () => {
    const h = await makeHarness();
    const workoutId = await h.workoutA('guilherme');
    const { workoutIds } = await h.ok<{ workoutIds: string[] }>(PEOPLE.guilherme, 'CopyWorkout', { scope: 'workout', sourceId: workoutId, targetMemberId: 'marina' });
    const before = h.doc<Workout>('WORKOUT', workoutIds[0] as string);
    await h.ok(PEOPLE.guilherme, 'UpdateWorkout', { workoutId, name: 'Mudou', exercises: [{ exerciseId: EX.squat, sets: [{ reps: 5, loadKg: 100 }] }] });
    expect(h.doc<Workout>('WORKOUT', workoutIds[0] as string)).toEqual(before);
  });

  it('[RF-SAU-TREINO-016] C04 Sem permissão', async () => {
    const h = await makeHarness();
    const own = await h.simpleWorkout('lia', 'Treino da Lia', EX.bench, PEOPLE.lia);
    expect(await h.refused(PEOPLE.lia, 'CopyWorkout', { scope: 'workout', sourceId: own, targetMemberId: 'marina' }, 403)).toBe('dependent-own-data-only');
    await h.ok(PEOPLE.lia, 'CopyWorkout', { scope: 'workout', sourceId: own, targetMemberId: 'lia' });
    const theirs = await h.simpleWorkout('guilherme', 'Treino G');
    expect(await h.refused(PEOPLE.lia, 'CopyWorkout', { scope: 'workout', sourceId: theirs, targetMemberId: 'lia' }, 403)).toBe('dependent-own-data-only');
    // Every active adult is guardian (DIV-015): an adult member copies to the dependent; outsiders never.
    await h.ok(PEOPLE.marina, 'CopyWorkout', { scope: 'workout', sourceId: theirs, targetMemberId: THEO });
    expect(await h.refused(PEOPLE.outsider, 'CopyWorkout', { scope: 'workout', sourceId: theirs, targetMemberId: THEO }, 403)).toBe('not-a-family-member');
  });
});

describe('RF-SAU-TREINO-017 Tirar um treino do plano de treino', () => {
  /** Empurrar 1, Puxar 1, Pernas 1, Folga, Empurrar 2, Puxar 2, Pernas 2, Folga. */
  const pushPullLegs = async (h: Harness) => {
    const ids: string[] = [];
    for (const name of ['Empurrar 1', 'Puxar 1', 'Pernas 1', 'Empurrar 2', 'Puxar 2', 'Pernas 2']) ids.push(await h.simpleWorkout('guilherme', name));
    const [e1, p1, l1, e2, p2, l2] = ids as [string, string, string, string, string, string];
    const planId = await cyclePlan(h, [e1, p1, l1, null, e2, p2, l2, null]);
    return { planId, e1, p1, l1, e2, p2, l2 };
  };

  it('[RF-SAU-TREINO-017] C01 Tirar do plano por estrutura', async () => {
    const h = await makeHarness();
    const { planId, l1, e2 } = await pushPullLegs(h);
    await quickLog(h, l1, '2026-12-07T10:00:00.000Z');
    expect(await h.created(PEOPLE.guilherme, 'RemoveWorkoutFromPlan', { planId, position: 2 })).toBe(planId);
    const plan = h.doc<Plan>('PLAN', planId) as Plan;
    // O ciclo fica com 7 dias, renumerados: a folga passa a ser o Dia 3.
    expect(plan.cycle?.map((p) => p.workoutId)).toHaveLength(7);
    expect(plan.cycle?.[2]?.workoutId).toBeNull();
    expect(plan.cycle?.[3]?.workoutId).toBe(e2);
    // O treino continua, com as sessões, como treino livre.
    expect(h.doc<Workout>('WORKOUT', l1)).toBeDefined();
    expect([...h.repo.docs.values()].filter((d): d is Session => d.kind === 'SESSION' && d.workoutId === l1)).toHaveLength(1);
    expect(h.lastEvent()).toMatchObject({ type: 'mfp.health.WorkoutPlanSet.v1', data: { planId, deactivatedPlanId: null } });
  });

  it('[RF-SAU-TREINO-017] C02 Tirar do plano semanal', async () => {
    const h = await makeHarness();
    const b = await h.simpleWorkout('marina', 'B — Pernas e glúteos', EX.squat, PEOPLE.marina);
    const a = await h.simpleWorkout('marina', 'A — Peito', EX.bench, PEOPLE.marina);
    const planId = await h.created(PEOPLE.marina, 'SetWorkoutPlan', { memberId: 'marina', plan: { name: 'Semana', model: 'weekly', days: weekly({ mon: a, wed: b }) } });
    await h.ok(PEOPLE.marina, 'RemoveWorkoutFromPlan', { planId, weekday: 'wed' });
    const plan = h.doc<Plan>('PLAN', planId) as Plan;
    expect(plan.days).toHaveLength(7);
    expect(plan.days?.find((d) => d.weekday === 'wed')?.workoutId).toBeNull();
    expect(plan.days?.find((d) => d.weekday === 'mon')?.workoutId).toBe(a);
    expect(h.doc<Workout>('WORKOUT', b)).toBeDefined();
    // Dia sem treino não tem o que tirar.
    expect(await h.refused(PEOPLE.marina, 'RemoveWorkoutFromPlan', { planId, weekday: 'thu' })).toBe('plan-weekday-invalid');
  });

  it('[RF-SAU-TREINO-017] C03 Último treino do ciclo', async () => {
    const h = await makeHarness();
    const { a } = await abc(h);
    const planId = await cyclePlan(h, [a, null]);
    expect(await h.refused(PEOPLE.guilherme, 'RemoveWorkoutFromPlan', { planId, position: 0 })).toBe('plan-needs-a-workout');
    expect(await h.refused(PEOPLE.guilherme, 'RemoveWorkoutFromPlan', { planId, position: 1 })).toBe('plan-position-invalid');
    // O app oferece arquivar o plano no lugar.
    await h.ok(PEOPLE.guilherme, 'ArchiveWorkoutPlan', { planId });
    expect(h.doc<Plan>('PLAN', planId)?.active).toBe(false);
  });

  it('[RF-SAU-TREINO-017] C04 O próximo continua certo', async () => {
    const h = await makeHarness();
    const { planId, e1, p1, l1 } = await pushPullLegs(h);
    await quickLog(h, e1, '2026-12-06T10:00:00.000Z');
    await quickLog(h, p1, '2026-12-07T10:00:00.000Z');
    expect(h.doc<Plan>('PLAN', planId)?.lastPosition).toBe(1);
    await h.ok(PEOPLE.guilherme, 'RemoveWorkoutFromPlan', { planId, position: 0 });
    // O último feito (Puxar 1) passou para o índice 0; o próximo é o Pernas 1.
    expect(h.doc<Plan>('PLAN', planId)?.lastPosition).toBe(0);
    expect((await quickLog(h, l1, '2026-12-08T10:00:00.000Z')).planPosition).toBe(1);
  });

  it('tirar a posição do último feito passa para a anterior', async () => {
    const h = await makeHarness();
    const { planId, e1, p1 } = await pushPullLegs(h);
    await quickLog(h, e1, '2026-12-06T10:00:00.000Z');
    await quickLog(h, p1, '2026-12-07T10:00:00.000Z');
    await h.ok(PEOPLE.guilherme, 'RemoveWorkoutFromPlan', { planId, position: 1 });
    expect(h.doc<Plan>('PLAN', planId)?.lastPosition).toBe(0);
    // Só o plano ativo; e só quem pode mexer nos treinos do membro.
    await h.ok(PEOPLE.guilherme, 'ArchiveWorkoutPlan', { planId });
    expect(await h.refused(PEOPLE.guilherme, 'RemoveWorkoutFromPlan', { planId, position: 0 }, 409)).toBe('plan-not-active');
    expect(await h.refused(PEOPLE.lia, 'RemoveWorkoutFromPlan', { planId, position: 0 }, 403)).toBe('dependent-own-data-only');
    expect(await h.refused(PEOPLE.guilherme, 'RemoveWorkoutFromPlan', { planId: 'nao-existe', position: 0 }, 404)).toBe('plan-not-found');
  });
});

describe('RF-SAU-TREINO-018 Planos de treino da família: arquivar, escolher e excluir', () => {
  it('[RF-SAU-TREINO-018] C02 Arquivar o plano ativo', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h);
    const planId = await cyclePlan(h, [a, b, c, null]);
    expect(await h.created(PEOPLE.guilherme, 'ArchiveWorkoutPlan', { planId })).toBe(planId);
    expect(h.doc<Plan>('PLAN', planId)).toMatchObject({ active: false, cycle: [{ workoutId: a }, { workoutId: b }, { workoutId: c }, { workoutId: null }] });
    expect([a, b, c].every((id) => h.doc<Workout>('WORKOUT', id))).toBe(true);
    expect(h.lastEvent()).toMatchObject({ type: 'mfp.health.WorkoutPlanArchived.v1', data: { planId, memberId: 'guilherme' } });
    expect(await h.refused(PEOPLE.guilherme, 'ArchiveWorkoutPlan', { planId }, 409)).toBe('plan-not-active');
  });

  it('[RF-SAU-TREINO-018] C03 Escolher um plano guardado próprio', async () => {
    const h = await makeHarness();
    const { a, b, c } = await abc(h);
    const strength = await cyclePlan(h, [a, b, c, null]);
    await quickLog(h, a, '2026-12-06T10:00:00.000Z');
    const other = await cyclePlan(h, [c, null]);
    expect(h.doc<Plan>('PLAN', strength)?.active).toBe(false);
    const reply = await h.send<{ planId: string; copied: boolean }>(PEOPLE.guilherme, 'ChooseWorkoutPlan', { memberId: 'guilherme', planId: strength });
    expect(reply.body).toMatchObject({ aggregateId: strength, result: { planId: strength, copied: false } });
    // Volta com os mesmos treinos e o histórico; o que estava ativo vai para os guardados.
    expect(h.doc<Plan>('PLAN', strength)).toMatchObject({ active: true, lastPosition: 0, cycle: [{ workoutId: a }, { workoutId: b }, { workoutId: c }, { workoutId: null }] });
    expect(h.doc<Plan>('PLAN', other)?.active).toBe(false);
    expect(h.lastEvent()).toMatchObject({ type: 'mfp.health.WorkoutPlanSet.v1', data: { planId: strength, deactivatedPlanId: other } });
  });

  it('[RF-SAU-TREINO-018] C04 Escolher o plano guardado de outra pessoa', async () => {
    const h = await makeHarness();
    const ma = await h.simpleWorkout('marina', 'A', EX.bench, PEOPLE.marina);
    const mb = await h.simpleWorkout('marina', 'B', EX.squat, PEOPLE.marina);
    const abcMarina = await h.created(PEOPLE.marina, 'SetWorkoutPlan', { memberId: 'marina', plan: { name: 'Semana ABC', model: 'weekly', days: weekly({ mon: ma, wed: mb }) } });
    await h.ok(PEOPLE.marina, 'ArchiveWorkoutPlan', { planId: abcMarina });
    const before = h.doc<Plan>('PLAN', abcMarina);
    const { a } = await abc(h);
    const mine = await cyclePlan(h, [a, null]);
    const { planId, copied } = await h.ok<{ planId: string; copied: boolean }>(PEOPLE.guilherme, 'ChooseWorkoutPlan', { memberId: 'guilherme', planId: abcMarina });
    expect(copied).toBe(true);
    expect(planId).not.toBe(abcMarina);
    const copy = h.doc<Plan>('PLAN', planId) as Plan;
    expect(copy).toMatchObject({ memberId: 'guilherme', name: 'Semana ABC', active: true, copiedFrom: abcMarina });
    expect(copy.days?.filter((d) => d.workoutId).every((d) => h.doc<Workout>('WORKOUT', d.workoutId as string)?.memberId === 'guilherme')).toBe(true);
    expect(h.doc<Plan>('PLAN', mine)?.active).toBe(false);
    // O plano da Marina não muda.
    expect(h.doc<Plan>('PLAN', abcMarina)).toEqual(before);
  });

  it('[RF-SAU-TREINO-018] C05 Excluir um plano guardado', async () => {
    const h = await makeHarness();
    const { a, b } = await abc(h);
    const planId = await cyclePlan(h, [a, b, null]);
    await quickLog(h, a, '2026-12-06T10:00:00.000Z');
    expect(await h.refused(PEOPLE.guilherme, 'DeleteWorkoutPlan', { planId }, 409)).toBe('plan-active');
    await h.ok(PEOPLE.guilherme, 'ArchiveWorkoutPlan', { planId });
    expect(await h.created(PEOPLE.guilherme, 'DeleteWorkoutPlan', { planId })).toBe(planId);
    expect(h.doc<Plan>('PLAN', planId)).toBeUndefined();
    expect(h.doc<Workout>('WORKOUT', a)).toBeDefined();
    expect([...h.repo.docs.values()].filter((d) => d.kind === 'SESSION')).toHaveLength(1);
    expect(h.lastEvent()).toMatchObject({ type: 'mfp.health.WorkoutPlanDeleted.v1', data: { planId, memberId: 'guilherme' } });
  });

  it('[RF-SAU-TREINO-018] C06 Dependente', async () => {
    const h = await makeHarness();
    const theo = await h.simpleWorkout(THEO, 'Treino do Theo');
    const planId = await cyclePlan(h, [theo, null], THEO);
    await h.ok(PEOPLE.marina, 'ArchiveWorkoutPlan', { planId });
    // A Lia (dependente) não mexe nem escolhe o plano do Theo.
    expect(await h.refused(PEOPLE.lia, 'DeleteWorkoutPlan', { planId }, 403)).toBe('dependent-own-data-only');
    expect(await h.refused(PEOPLE.lia, 'ChooseWorkoutPlan', { memberId: 'lia', planId }, 403)).toBe('dependent-own-data-only');
    await h.ok(PEOPLE.guilherme, 'ChooseWorkoutPlan', { memberId: THEO, planId });
    expect(h.doc<Plan>('PLAN', planId)?.active).toBe(true);
  });
});
