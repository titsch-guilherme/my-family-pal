// Robustness of the session commands found in the code review cr01 (SAU-001, -006, -009, -013, -015, -016, -017):
// the bodies the apps really build go through the real commands, and the rules hold under retries and races.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { Goal, Session } from '../src/domain/model.ts';
import { EX, PEOPLE, makeHarness, minutes } from './helpers.ts';

const FIXTURES = fileURLToPath(new URL('../../../../../contratos/health/fixtures/', import.meta.url));

interface Fixture {
  readonly body: { readonly sessionId: string; readonly exercises: ReadonlyArray<{ readonly sets: ReadonlyArray<unknown> }> };
  readonly expect: { readonly setCount: number };
}

const fixtures = readdirSync(FIXTURES)
  .filter((f) => f.startsWith('FinishWorkoutSession.') && f.endsWith('.json'))
  .map((f) => [f, JSON.parse(readFileSync(FIXTURES + f, 'utf8')) as Fixture] as const);

describe('RF-SAU-EXECUCAO-009 Corpo do Finish montado pelos apps', () => {
  it('os apps Android e iOS têm o corpo de exemplo publicado', () => {
    expect(fixtures.map(([f]) => f).sort()).toEqual(['FinishWorkoutSession.android.json', 'FinishWorkoutSession.ios.json']);
  });

  it.each(fixtures)('[RF-SAU-EXECUCAO-009] C02 o serviço salva o corpo de %s e conta as séries feitas', async (_name, fixture) => {
    const h = await makeHarness();
    const summary = await h.ok<{ setCount: number }>(PEOPLE.guilherme, 'FinishWorkoutSession', fixture.body);
    expect(summary.setCount).toBe(fixture.expect.setCount);
    expect(h.doc<Session>('SESSION', fixture.body.sessionId)).toMatchObject({ status: 'completed' });
  });

  it('[RF-SAU-EXECUCAO-009] C02 versão antiga do app, sem completedAt: as séries enviadas contam como feitas', async () => {
    const h = await makeHarness();
    const summary = await h.ok<{ setCount: number }>(PEOPLE.guilherme, 'FinishWorkoutSession', {
      memberId: 'guilherme',
      sessionId: 'S-OLD-APP',
      workoutId: null,
      startedAt: '2026-12-08T10:00:00.000Z',
      finishedAt: '2026-12-08T10:30:00.000Z',
      exercises: [{ exerciseId: EX.bench, sets: [{ setIndex: 0, reps: 10, loadKg: 60 }, { setIndex: 1, reps: 10, loadKg: 60 }] }],
    });
    expect(summary.setCount).toBe(2);
    const stored = h.doc<Session>('SESSION', 'S-OLD-APP') as Session;
    expect(stored.exercises[0]?.sets.every((s) => s.completedAt === '2026-12-08T10:30:00.000Z')).toBe(true);
  });

  it('[RF-SAU-EXECUCAO-008] C04 o rascunho do web sem nenhuma série feita continua sem salvar', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-WEB', workoutId: null });
    const code = await h.refused(PEOPLE.guilherme, 'FinishWorkoutSession', {
      memberId: 'guilherme',
      sessionId: 'S-WEB',
      workoutId: null,
      startedAt: h.clock.current.toISOString(),
      finishedAt: new Date(h.clock.current.getTime() + minutes(5)).toISOString(),
      exercises: [{ exerciseId: EX.bench, sets: [{ setIndex: 0, reps: 10, loadKg: 60 }] }],
    });
    expect(code).toBe('no-sets-done');
  });
});

describe('RF-SAU-EXECUCAO-007 Duração da sessão', () => {
  it('uma sessão esquecida por dias fica com no máximo 24 h (1440 min), o limite do contrato', async () => {
    const h = await makeHarness();
    const summary = await h.ok<{ durationMinutes: number }>(PEOPLE.guilherme, 'FinishWorkoutSession', {
      memberId: 'guilherme',
      sessionId: 'S-LONG',
      workoutId: null,
      startedAt: '2026-12-05T10:00:00.000Z',
      finishedAt: '2026-12-08T10:00:00.000Z',
      exercises: [{ exerciseId: EX.bench, sets: [{ setIndex: 0, reps: 10, loadKg: 60, completedAt: '2026-12-05T10:05:00.000Z' }] }],
    });
    expect(summary.durationMinutes).toBe(1440);
  });
});

describe('RF-SAU-EXECUCAO-010 Uma sessão em andamento por membro', () => {
  it('[RF-SAU-EXECUCAO-001] C04 dois inícios simultâneos do mesmo membro: só um vale', async () => {
    const h = await makeHarness();
    const replies = await Promise.all([
      h.send(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-A', workoutId: null }),
      h.send(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-B', workoutId: null }),
    ]);
    expect(replies.map((r) => r.status).sort()).toEqual([200, 409]);
    const inProgress = ['S-A', 'S-B'].filter((id) => h.doc<Session>('SESSION', id)?.status === 'in_progress');
    expect(inProgress).toHaveLength(1);
  });

  it('salvar ou descartar libera o membro para iniciar outra sessão', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-1', workoutId: null });
    expect(h.doc('ACTIVE', 'guilherme')).toMatchObject({ sessionId: 'S-1' });
    await h.ok(PEOPLE.guilherme, 'DiscardWorkoutSession', { sessionId: 'S-1' });
    expect(h.doc('ACTIVE', 'guilherme')).toBeUndefined();
    await h.ok(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-2', workoutId: null });
    await h.ok(PEOPLE.guilherme, 'FinishWorkoutSession', {
      memberId: 'guilherme',
      sessionId: 'S-2',
      workoutId: null,
      startedAt: h.clock.current.toISOString(),
      finishedAt: h.clock.current.toISOString(),
      exercises: [{ exerciseId: EX.bench, sets: [{ setIndex: 0, reps: 10, loadKg: 60, completedAt: h.clock.current.toISOString() }] }],
    });
    expect(h.doc('ACTIVE', 'guilherme')).toBeUndefined();
    await h.ok(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-3', workoutId: null });
  });
});

describe('RF-SAU-TREINO-007 Corrigir uma sessão salva', () => {
  const saved = async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'FinishWorkoutSession', {
      memberId: 'guilherme',
      sessionId: 'S-1',
      workoutId: null,
      startedAt: '2026-12-08T10:00:00.000Z',
      finishedAt: '2026-12-08T10:40:00.000Z',
      exercises: [{ exerciseId: EX.bench, sets: [{ setIndex: 0, reps: 10, loadKg: 60, completedAt: '2026-12-08T10:05:00.000Z' }] }],
    });
    return h;
  };

  it('a correção não deixa a sessão sem nenhuma série feita', async () => {
    const h = await saved();
    const code = await h.refused(PEOPLE.guilherme, 'UpdateWorkoutSession', {
      sessionId: 'S-1',
      exercises: [{ exerciseId: EX.bench, sets: [{ setIndex: 0, reps: 10, loadKg: 60 }] }],
    });
    expect(code).toBe('no-sets-done');
  });

  it('corrigir a data move início e fim juntos e avança a revisão', async () => {
    const h = await saved();
    await h.ok(PEOPLE.guilherme, 'UpdateWorkoutSession', { sessionId: 'S-1', performedAt: '2026-12-07T10:00:00.000Z' });
    expect(h.doc<Session>('SESSION', 'S-1')).toMatchObject({
      performedAt: '2026-12-07T10:00:00.000Z',
      startedAt: '2026-12-07T10:00:00.000Z',
      finishedAt: '2026-12-07T10:40:00.000Z',
      revision: 2,
    });
  });
});

describe('RF-SAU-EXERCICIO-004 Excluir exercício personalizado', () => {
  it('[RF-SAU-EXERCICIO-004] dependente não exclui, nem o que ele criou (RN-SAU-EXERCICIO-003)', async () => {
    const h = await makeHarness();
    const own = await h.created(PEOPLE.lia, 'CreateCustomExercise', {
      name: 'Caixote da Lia',
      primaryMuscles: ['quadriceps'],
      secondaryMuscles: [],
      equipment: 'other',
      logType: 'reps',
    });
    expect(await h.refused(PEOPLE.lia, 'DeleteCustomExercise', { exerciseId: own }, 403)).toBe('dependent-not-allowed');
    await h.ok(PEOPLE.guilherme, 'DeleteCustomExercise', { exerciseId: own });
  });
});

describe('RF-SAU-OBJETIVO-006 Corrigir o valor inicial pelo primeiro registro', () => {
  it('editar o registro inicial muda o valor inicial do objetivo', async () => {
    const h = await makeHarness();
    const goal = await h.ok<{ goalId: string; initialEntryId: string }>(PEOPLE.guilherme, 'CreateGoal', {
      memberId: 'guilherme',
      type: 'body_weight',
      unit: 'kg',
      initialValue: 90,
      targetValue: 80,
    });
    await h.ok(PEOPLE.guilherme, 'UpdateProgressEntry', { entryId: goal.initialEntryId, value: 92 });
    expect(h.doc<Goal>('GOAL', goal.goalId)).toMatchObject({ initialValue: 92 });
    expect(h.events()).toContain('GoalUpdated');
  });

  it('o valor inicial corrigido não pode ser igual ao alvo', async () => {
    const h = await makeHarness();
    const goal = await h.ok<{ goalId: string; initialEntryId: string }>(PEOPLE.guilherme, 'CreateGoal', {
      memberId: 'guilherme',
      type: 'body_weight',
      unit: 'kg',
      initialValue: 90,
      targetValue: 80,
    });
    expect(await h.refused(PEOPLE.guilherme, 'UpdateProgressEntry', { entryId: goal.initialEntryId, value: 80 })).toBe('target-equals-initial');
  });
});

describe('RF-SAU-EXECUCAO-016 Marcar a série por tempo com cronômetro ou contagem regressiva', () => {
  const started = async (exerciseId: string, durations: number[]) => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', {
      memberId: 'guilherme',
      name: 'Cardio e core',
      exercises: [{ exerciseId, sets: durations.map((durationSeconds) => ({ durationSeconds })), restSeconds: 60 }],
    });
    await h.ok(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-1', workoutId });
    const log = (setIndex: number, durationSeconds: number) =>
      h.send(PEOPLE.guilherme, 'LogWorkoutSet', { sessionId: 'S-1', exerciseIndex: 0, setIndex, durationSeconds });
    const done = () => h.doc<Session>('SESSION', 'S-1')?.exercises[0]?.sets.filter((s) => s.completedAt).map((s) => s.durationSeconds);
    return { h, log, done };
  };

  it('[RF-SAU-EXECUCAO-016] C02 Contagem chega ao fim', async () => {
    const { h, done } = await started(EX.plank, [30, 30, 30]);
    const result = await h.ok<{ restSeconds: number }>(PEOPLE.guilherme, 'LogWorkoutSet', { sessionId: 'S-1', exerciseIndex: 0, setIndex: 0, durationSeconds: 30 });
    expect(result.restSeconds).toBe(60);
    expect(done()).toEqual([30]);
  });

  it('[RF-SAU-EXECUCAO-016] C03 Parar antes do fim', async () => {
    const { log, done } = await started(EX.plank, [30, 30, 30]);
    expect((await log(0, 22)).status).toBeLessThan(300);
    expect(done()).toEqual([22]);
  });

  it('[RF-SAU-EXECUCAO-016] C05 Registrar com o cronômetro', async () => {
    const { log, done } = await started(EX.running, [1200]);
    expect((await log(0, 23 * 60 + 41)).status).toBeLessThan(300);
    expect(done()).toEqual([1421]);
    // Uma série vai de 1 s a 6 h (RN-SAU-EXECUCAO-017): uma corrida longa cabe, e o que passa disso é recusado.
    expect((await log(0, 21_600)).status).toBeLessThan(300);
    expect((await log(0, 21_601)).status).toBe(400);
    expect((await log(0, 0)).status).toBe(400);
    expect(done()).toEqual([21_600]);
  });

  it('[RF-SAU-EXECUCAO-016] C09 Digitar o tempo', async () => {
    const { log, done } = await started(EX.plank, [30, 30, 30]);
    expect((await log(0, 45)).status).toBeLessThan(300);
    expect(done()).toEqual([45]);
  });
});
