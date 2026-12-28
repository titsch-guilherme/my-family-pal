import { describe, expect, it } from 'vitest';
import type { BodyAssessment, Goal, HealthProfile, ProgressEntry } from '../src/domain/model.ts';
import { PEOPLE, START, THEO, makeHarness, type Harness, type Persona } from './helpers.ts';

const weightGoal = (h: Harness, memberId = 'guilherme', who: Persona = PEOPLE.guilherme, initialValue = 86, targetValue = 78) =>
  h.ok<{ goalId: string; initialEntryId: string }>(who, 'CreateGoal', {
    memberId,
    type: 'body_weight',
    unit: 'kg',
    initialValue,
    targetValue,
    deadline: '2027-06-30',
  });

const record = (h: Harness, value: number, extra: object = {}, memberId = 'guilherme', who: Persona = PEOPLE.guilherme) =>
  h.ok<{ entryId: string; goalIds: string[]; reachedGoalIds: string[]; suggestCreateGoal: boolean }>(who, 'RecordProgress', {
    memberId,
    measureId: 'body-weight',
    value,
    ...extra,
  });

/** `data` of the last event of a type in the outbox. */
const eventData = (h: Harness, type: string) => h.repo.outbox.filter((e) => e.type === `mfp.health.${type}.v1`).at(-1)?.data;

const entries = (h: Harness, memberId: string) =>
  [...h.repo.docs.values()].filter((d): d is ProgressEntry => d.kind === 'ENTRY' && d.memberId === memberId);

describe('RF-SAU-OBJETIVO-002 Criar objetivo', () => {
  it('[RF-SAU-OBJETIVO-002] C01 Objetivo de peso', async () => {
    const h = await makeHarness();
    const { goalId, initialEntryId } = await weightGoal(h);
    expect(h.doc<Goal>('GOAL', goalId)).toMatchObject({ type: 'body_weight', measureId: 'body-weight', unit: 'kg', initialValue: 86, targetValue: 78, status: 'active', deadline: '2027-06-30', title: null });
    expect(h.doc<ProgressEntry>('ENTRY', initialEntryId)).toMatchObject({ value: 86, date: '2026-12-08', source: 'goal_initial', goalIds: [goalId] });
    expect(h.events()).toEqual(['ProgressRecorded', 'GoalCreated']);
  });

  it('[RF-SAU-OBJETIVO-002] C01 Objetivo de peso: a resposta traz aggregateId = goalId, também na repetição (DEC-050)', async () => {
    const h = await makeHarness();
    const body = { memberId: 'guilherme', type: 'body_weight', unit: 'kg', initialValue: 86, targetValue: 78, deadline: '2027-06-30' };
    const reply = await h.send<{ goalId: string; initialEntryId: string; status: string }>(PEOPLE.guilherme, 'CreateGoal', body, 'create-goal-0001');
    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ status: 'completed', aggregateId: reply.body.result.goalId, result: { status: 'active' } });
    expect(h.doc<Goal>('GOAL', reply.body.aggregateId as string)).toMatchObject({ status: 'active' });
    // Reenvio com a mesma Idempotency-Key: o mesmo objetivo, nada novo.
    const again = await h.send(PEOPLE.guilherme, 'CreateGoal', body, 'create-goal-0001');
    expect(again.body).toEqual(reply.body);
    expect([...h.repo.docs.values()].filter((d) => d.kind === 'GOAL')).toHaveLength(1);
  });

  it('[RF-SAU-OBJETIVO-002] C02 Medida corporal', async () => {
    const h = await makeHarness();
    const { goalId } = await h.ok<{ goalId: string }>(PEOPLE.guilherme, 'CreateGoal', { memberId: 'guilherme', type: 'body_measure', measureId: 'circumference-waist', unit: 'cm', initialValue: 96, targetValue: 86 });
    expect(h.doc<Goal>('GOAL', goalId)).toMatchObject({ measureId: 'circumference-waist', unit: 'cm' });
    expect(await h.refused(PEOPLE.guilherme, 'CreateGoal', { memberId: 'guilherme', type: 'body_measure', measureId: 'circumference-waist', unit: 'kg', initialValue: 96, targetValue: 86 })).toBe('unit-mismatch');
    expect(await h.refused(PEOPLE.guilherme, 'CreateGoal', { memberId: 'guilherme', type: 'body_measure', measureId: 'inventada', unit: 'cm', initialValue: 96, targetValue: 86 })).toBe('measure-not-found');
  });

  it('[RF-SAU-OBJETIVO-002] C03 Desempenho', async () => {
    const h = await makeHarness();
    const { goalId } = await h.ok<{ goalId: string }>(PEOPLE.guilherme, 'CreateGoal', { memberId: 'guilherme', type: 'performance', performanceName: 'Corrida 5 km', unit: 'min', initialValue: 36, targetValue: 28 });
    expect(h.doc<Goal>('GOAL', goalId)).toMatchObject({ measureId: null, performanceName: 'Corrida 5 km', unit: 'min' });
  });

  it('[RF-SAU-OBJETIVO-002] C04 Alvo igual ao valor atual', async () => {
    const h = await makeHarness();
    expect(await h.refused(PEOPLE.guilherme, 'CreateGoal', { memberId: 'guilherme', type: 'body_weight', unit: 'kg', initialValue: 80, targetValue: 80 })).toBe('target-equals-initial');
    expect(h.repo.docs.size).toBe(0);
  });

  it('[RF-SAU-OBJETIVO-002] C06 Outro objetivo da mesma medida', async () => {
    const h = await makeHarness();
    const first = await weightGoal(h);
    await h.ok(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 82.4 });
    const countingFor = (goalId: string) => entries(h, 'guilherme').filter((e) => e.goalIds.includes(goalId)).map((e) => e.value);
    // The same value stays in the new goal only: the point is not repeated in the first one.
    const same = await weightGoal(h, 'guilherme', PEOPLE.guilherme, 82.4, 76);
    expect(countingFor(first.goalId)).toEqual([86, 82.4]);
    expect(countingFor(same.goalId)).toEqual([82.4]);
    // Another value counts for every active goal of the measure, and for no closed one.
    await h.ok(PEOPLE.guilherme, 'UpdateGoal', { goalId: same.goalId, status: 'archived' });
    h.clock.current = new Date(h.clock.current.getTime() + 60_000);
    const other = await weightGoal(h, 'guilherme', PEOPLE.guilherme, 81, 75);
    expect(countingFor(first.goalId)).toEqual([86, 82.4, 81]);
    expect(countingFor(other.goalId)).toEqual([81]);
    expect(countingFor(same.goalId)).toEqual([82.4]);
    // It starts only the new one, and goes neither alone nor with the first.
    expect(h.doc<Goal>('GOAL', first.goalId)).toMatchObject({ initialEntryId: first.initialEntryId, initialValue: 86 });
    expect(await h.refused(PEOPLE.guilherme, 'DeleteProgressEntry', { entryId: other.initialEntryId })).toBe('initial-entry-not-deletable');
    await h.ok(PEOPLE.guilherme, 'DeleteGoal', { goalId: first.goalId });
    expect(countingFor(other.goalId)).toEqual([81]);
  });

  it('[RF-SAU-OBJETIVO-002] C06 Outro objetivo da mesma medida: outra medida e outra pessoa não contam', async () => {
    const h = await makeHarness();
    const { goalId } = await weightGoal(h);
    await weightGoal(h, 'marina', PEOPLE.marina, 60, 58);
    await h.ok(PEOPLE.guilherme, 'CreateGoal', { memberId: 'guilherme', type: 'body_measure', measureId: 'circumference-waist', unit: 'cm', initialValue: 96, targetValue: 86 });
    expect(entries(h, 'guilherme').filter((e) => e.goalIds.includes(goalId)).map((e) => e.value)).toEqual([86]);
    expect(entries(h, 'marina').every((e) => !e.goalIds.includes(goalId))).toBe(true);
  });

  it('[RF-SAU-OBJETIVO-002] C05 Dependente com conta vinculada', async () => {
    const h = await makeHarness();
    await weightGoal(h, 'lia', PEOPLE.lia, 40, 42);
    expect(await h.refused(PEOPLE.lia, 'CreateGoal', { memberId: 'marina', type: 'body_weight', unit: 'kg', initialValue: 60, targetValue: 58 }, 403)).toBe('dependent-own-data-only');
  });

  it('[RF-SAU-OBJETIVO-002] C01 Objetivo de peso: instantes de criação e de estado (DEC-050)', async () => {
    const h = await makeHarness();
    const { goalId, initialEntryId } = await weightGoal(h);
    const now = START.toISOString();
    expect(h.doc<Goal>('GOAL', goalId)).toMatchObject({ createdAt: now, statusChangedAt: now });
    expect(h.doc<ProgressEntry>('ENTRY', initialEntryId)).toMatchObject({ createdAt: now, editedAt: null });
    expect(eventData(h, 'GoalCreated')).toMatchObject({ goalId, createdAt: now });
    expect(eventData(h, 'ProgressRecorded')).toMatchObject({ entryId: initialEntryId, createdAt: now });
  });

  it('prazo no passado é recusado', async () => {
    const h = await makeHarness();
    expect(await h.refused(PEOPLE.guilherme, 'CreateGoal', { memberId: 'guilherme', type: 'body_weight', unit: 'kg', initialValue: 86, targetValue: 78, deadline: '2026-12-01' })).toBe('deadline-not-future');
  });
});

describe('RF-SAU-OBJETIVO-004 Editar objetivo', () => {
  it('[RF-SAU-OBJETIVO-004] C01 Alterar alvo', async () => {
    const h = await makeHarness();
    const { goalId } = await weightGoal(h);
    await record(h, 82.4);
    const before = entries(h, 'guilherme');
    await h.ok(PEOPLE.guilherme, 'UpdateGoal', { goalId, targetValue: 80 });
    expect(h.doc<Goal>('GOAL', goalId)?.targetValue).toBe(80);
    expect(entries(h, 'guilherme')).toEqual(before);
    expect(h.events().at(-1)).toBe('GoalUpdated');
  });

  it('[RF-SAU-OBJETIVO-004] C02 Tipo e unidade', async () => {
    const h = await makeHarness();
    const { goalId } = await weightGoal(h);
    // O contrato não aceita tipo, medida nem unidade na edição.
    expect((await h.send(PEOPLE.guilherme, 'UpdateGoal', { goalId, unit: 'lb' })).status).toBe(400);
    expect((await h.send(PEOPLE.guilherme, 'UpdateGoal', { goalId, type: 'performance' })).status).toBe(400);
    expect(h.doc<Goal>('GOAL', goalId)).toMatchObject({ type: 'body_weight', unit: 'kg' });
  });
});

describe('RF-SAU-OBJETIVO-005 Concluir, arquivar e reativar', () => {
  it('[RF-SAU-OBJETIVO-005] C01 Alvo atingido', async () => {
    const h = await makeHarness();
    const { goalId } = await weightGoal(h);
    const reached = await record(h, 77.5);
    expect(reached.reachedGoalIds).toEqual([goalId]);
    // Só muda de estado se a pessoa aceitar.
    expect(h.doc<Goal>('GOAL', goalId)?.status).toBe('active');
    const done = await h.ok<{ status: string; targetReached: boolean }>(PEOPLE.guilherme, 'UpdateGoal', { goalId, status: 'completed' });
    expect(done).toMatchObject({ status: 'completed', targetReached: true });
  });

  it('[RF-SAU-OBJETIVO-005] C02 Arquivar', async () => {
    const h = await makeHarness();
    const { goalId } = await weightGoal(h);
    await record(h, 84);
    await h.ok(PEOPLE.guilherme, 'UpdateGoal', { goalId, status: 'archived' });
    expect(h.doc<Goal>('GOAL', goalId)?.status).toBe('archived');
    expect(entries(h, 'guilherme').filter((e) => e.goalIds.includes(goalId))).toHaveLength(2);
    // Arquivado não recebe novos registros.
    expect((await record(h, 83)).goalIds).toEqual([]);
  });

  it('[RF-SAU-OBJETIVO-005] C02 Arquivar: statusChangedAt marca a mudança de estado; editar o alvo não o move (DEC-050)', async () => {
    const h = await makeHarness();
    const { goalId } = await weightGoal(h);
    h.clock.current = new Date('2026-12-09T09:30:00.000Z');
    await h.ok(PEOPLE.guilherme, 'UpdateGoal', { goalId, status: 'archived' });
    expect(h.doc<Goal>('GOAL', goalId)).toMatchObject({ createdAt: START.toISOString(), statusChangedAt: '2026-12-09T09:30:00.000Z' });
    expect(eventData(h, 'GoalUpdated')).toMatchObject({ status: 'archived', statusChangedAt: '2026-12-09T09:30:00.000Z' });
    h.clock.current = new Date('2026-12-10T10:00:00.000Z');
    await h.ok(PEOPLE.guilherme, 'UpdateGoal', { goalId, title: 'Peso de verão' });
    expect(h.doc<Goal>('GOAL', goalId)).toMatchObject({ statusChangedAt: '2026-12-09T09:30:00.000Z', updatedAt: '2026-12-10T10:00:00.000Z' });
    expect(eventData(h, 'GoalUpdated')).toMatchObject({ statusChangedAt: '2026-12-09T09:30:00.000Z' });
  });

  it('[RF-SAU-OBJETIVO-005] C03 Reativar', async () => {
    const h = await makeHarness();
    const { goalId } = await weightGoal(h);
    await h.ok(PEOPLE.guilherme, 'UpdateGoal', { goalId, status: 'archived' });
    await h.ok(PEOPLE.guilherme, 'UpdateGoal', { goalId, status: 'active' });
    expect(h.doc<Goal>('GOAL', goalId)?.status).toBe('active');
    await h.ok(PEOPLE.guilherme, 'UpdateGoal', { goalId, status: 'completed' });
    await h.ok(PEOPLE.guilherme, 'UpdateGoal', { goalId, status: 'active' });
    expect(h.doc<Goal>('GOAL', goalId)?.status).toBe('active');
  });
});

describe('RF-SAU-OBJETIVO-006 Excluir objetivo', () => {
  it('[RF-SAU-OBJETIVO-006] C01 Objetivo sem registros além do inicial', async () => {
    const h = await makeHarness();
    const { goalId, initialEntryId } = await weightGoal(h);
    // Só o registro inicial: confirmação simples, decidida no cliente antes de enviar (GetGoal.entryCount = 1).
    await h.ok(PEOPLE.guilherme, 'DeleteGoal', { goalId });
    expect(h.lastEvent()?.data).toMatchObject({ deletedEntryCount: 1 });
    expect(h.doc('GOAL', goalId)).toBeUndefined();
    expect(h.doc('ENTRY', initialEntryId)).toBeUndefined();
  });

  it('[RF-SAU-OBJETIVO-006] C02 Objetivo com histórico', async () => {
    const h = await makeHarness();
    const { goalId } = await weightGoal(h);
    for (let i = 0; i < 11; i += 1) await record(h, 85 - i * 0.3, { date: `2026-11-${String(10 + i).padStart(2, '0')}` });
    // Com histórico: confirmação reforçada, decidida no cliente antes de enviar (GetGoal.entryCount > 1).
    await h.ok(PEOPLE.guilherme, 'DeleteGoal', { goalId });
    expect(entries(h, 'guilherme')).toHaveLength(0);
    expect(h.lastEvent()?.data).toMatchObject({ deletedEntryCount: 12 });
  });

  it('dependente não exclui objetivos', async () => {
    const h = await makeHarness();
    const { goalId } = await weightGoal(h, 'lia', PEOPLE.lia, 40, 42);
    expect(await h.refused(PEOPLE.lia, 'DeleteGoal', { goalId }, 403)).toBe('dependent-not-allowed');
  });
});

describe('RF-SAU-OBJETIVO-007 Objetivos do dependente', () => {
  it('[RF-SAU-OBJETIVO-007] C01 Responsável cria o objetivo', async () => {
    const h = await makeHarness();
    const { goalId } = await h.ok<{ goalId: string }>(PEOPLE.guilherme, 'CreateGoal', { memberId: THEO, type: 'body_weight', unit: 'kg', title: 'Ganhar massa: 56 kg', initialValue: 52, targetValue: 56 });
    expect(h.doc<Goal>('GOAL', goalId)).toMatchObject({ memberId: THEO, createdBy: 'guilherme', title: 'Ganhar massa: 56 kg', status: 'active' });
    // Every active adult is guardian (DIV-015).
    const byMarina = await h.ok<{ goalId: string }>(PEOPLE.marina, 'CreateGoal', { memberId: THEO, type: 'performance', performanceName: 'Corrida', unit: 'min', initialValue: 30, targetValue: 25 });
    expect(h.doc<Goal>('GOAL', byMarina.goalId)).toMatchObject({ memberId: THEO, createdBy: 'marina' });
  });

  it('[RF-SAU-OBJETIVO-007] C02 Aviso de saúde', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'CreateGoal', { memberId: THEO, type: 'body_weight', unit: 'kg', initialValue: 52, targetValue: 56 });
    // O aviso é texto fixo do cliente (catálogo); o service não interpreta saúde nem envia valores nos eventos.
    expect(JSON.stringify(h.repo.outbox.map((e) => e.data))).not.toMatch(/52|56/);
  });

  it('[RF-SAU-OBJETIVO-007] C03 Dependente com conta vinculada', async () => {
    const h = await makeHarness();
    const { goalId } = await h.ok<{ goalId: string }>(PEOPLE.guilherme, 'CreateGoal', { memberId: 'lia', type: 'body_weight', unit: 'kg', initialValue: 40, targetValue: 42 });
    await h.ok(PEOPLE.lia, 'UpdateGoal', { goalId, title: 'Meu objetivo', targetValue: 43 });
    expect(h.doc<Goal>('GOAL', goalId)).toMatchObject({ title: 'Meu objetivo', targetValue: 43 });
  });
});

describe('RF-SAU-PROGRESSO-001 Registrar progresso', () => {
  it('[RF-SAU-PROGRESSO-001] C01 Registro válido', async () => {
    const h = await makeHarness();
    const { goalId } = await weightGoal(h);
    await record(h, 82.8, { date: '2026-12-01' });
    const result = await record(h, 82.4);
    expect(result).toMatchObject({ goalIds: [goalId], reachedGoalIds: [], suggestCreateGoal: false });
    expect(h.doc<ProgressEntry>('ENTRY', result.entryId)).toMatchObject({ value: 82.4, date: '2026-12-08', source: 'manual', createdBy: 'guilherme' });
  });

  it('[RF-SAU-PROGRESSO-001] C02 Data futura', async () => {
    const h = await makeHarness();
    expect(await h.refused(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 82, date: '2026-12-09' })).toBe('future-date');
  });

  it('[RF-SAU-PROGRESSO-001] C03 Valor inválido', async () => {
    const h = await makeHarness();
    for (const value of [0, -1, '']) {
      expect((await h.send(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value })).status).toBe(400);
    }
    const { value: _v, ...withoutValue } = { memberId: 'guilherme', measureId: 'body-weight', value: 1 };
    expect((await h.send(PEOPLE.guilherme, 'RecordProgress', withoutValue)).status).toBe(400);
    expect(h.repo.docs.size).toBe(0);
  });

  it('[RF-SAU-PROGRESSO-001] C04 Registro em data anterior', async () => {
    const h = await makeHarness();
    const { goalId } = await weightGoal(h);
    const old = await record(h, 84.9, { date: '2026-11-24' });
    expect(h.doc<ProgressEntry>('ENTRY', old.entryId)).toMatchObject({ date: '2026-11-24', goalIds: [goalId] });
    // O valor atual continua sendo o de data mais recente (o inicial, de hoje): o alvo não é dado como atingido.
    expect(old.reachedGoalIds).toEqual([]);
  });

  it('[RF-SAU-PROGRESSO-001] C05 Alvo atingido', async () => {
    const h = await makeHarness();
    const { goalId } = await weightGoal(h);
    expect((await record(h, 78)).reachedGoalIds).toEqual([goalId]);
  });
});

describe('RF-SAU-PROGRESSO-003 Corrigir registro', () => {
  it('[RF-SAU-PROGRESSO-003] C01 Correção', async () => {
    const h = await makeHarness();
    await weightGoal(h);
    const { entryId } = await record(h, 28.4);
    await h.ok(PEOPLE.marina, 'UpdateProgressEntry', { entryId, value: 82.4 });
    expect(h.doc<ProgressEntry>('ENTRY', entryId)).toMatchObject({ value: 82.4, createdBy: 'guilherme', editedBy: 'marina' });
    expect(h.events().at(-1)).toBe('ProgressEntryUpdated');
  });

  it('[RF-SAU-PROGRESSO-003] C01 Correção mantém o instante de criação e guarda o da edição (RN-SAU-PROGRESSO-006)', async () => {
    const h = await makeHarness();
    const { entryId } = await record(h, 28.4);
    const createdAt = START.toISOString();
    h.clock.current = new Date('2026-12-09T07:42:00.000Z');
    await h.ok(PEOPLE.marina, 'UpdateProgressEntry', { entryId, value: 82.4, date: '2026-12-07' });
    expect(h.doc<ProgressEntry>('ENTRY', entryId)).toMatchObject({
      date: '2026-12-07',
      createdBy: 'guilherme',
      createdAt,
      editedBy: 'marina',
      editedAt: '2026-12-09T07:42:00.000Z',
    });
    expect(eventData(h, 'ProgressEntryUpdated')).toMatchObject({ entryId, memberId: 'guilherme', editedBy: 'marina', createdAt, editedAt: '2026-12-09T07:42:00.000Z' });
  });

  it('[RF-SAU-PROGRESSO-003] C02 Dependente com conta vinculada', async () => {
    const h = await makeHarness();
    const { entryId } = await record(h, 40.2, {}, 'lia', PEOPLE.lia);
    expect(await h.refused(PEOPLE.lia, 'UpdateProgressEntry', { entryId, value: 40.5 }, 403)).toBe('dependent-not-allowed');
    await h.ok(PEOPLE.guilherme, 'UpdateProgressEntry', { entryId, value: 40.5 });
  });
});

describe('RF-SAU-PROGRESSO-004 Excluir registro', () => {
  it('[RF-SAU-PROGRESSO-004] C01 Exclusão confirmada', async () => {
    const h = await makeHarness();
    await weightGoal(h);
    const { entryId } = await record(h, 83.1, { date: '2026-12-07' });
    await h.ok(PEOPLE.guilherme, 'DeleteProgressEntry', { entryId });
    expect(h.doc('ENTRY', entryId)).toBeUndefined();
    expect(h.events().at(-1)).toBe('ProgressEntryDeleted');
  });

  it('[RF-SAU-PROGRESSO-004] C02 Registro inicial', async () => {
    const h = await makeHarness();
    const { initialEntryId } = await weightGoal(h);
    expect(await h.refused(PEOPLE.guilherme, 'DeleteProgressEntry', { entryId: initialEntryId })).toBe('initial-entry-not-deletable');
    // Editar continua possível.
    await h.ok(PEOPLE.guilherme, 'UpdateProgressEntry', { entryId: initialEntryId, value: 86.5 });
  });
});

describe('RF-SAU-PROGRESSO-005 Registro sem objetivo', () => {
  it('[RF-SAU-PROGRESSO-005] C01 Registro só no histórico', async () => {
    const h = await makeHarness();
    const result = await record(h, 77.4);
    expect(result).toMatchObject({ goalIds: [], suggestCreateGoal: true });
    expect(h.doc<ProgressEntry>('ENTRY', result.entryId)).toMatchObject({ measureId: 'body-weight', value: 77.4, goalIds: [] });
  });

  it('[RF-SAU-PROGRESSO-005] C02 Objetivo criado depois', async () => {
    const h = await makeHarness();
    const old = await record(h, 78.1, { date: '2026-12-01' });
    await record(h, 77.4);
    // O valor inicial sugerido (77,4) é lido do histórico (query-side); o histórico da medida continua com os anteriores.
    const { goalId } = await weightGoal(h, 'guilherme', PEOPLE.guilherme, 77.4, 74);
    expect(h.doc<ProgressEntry>('ENTRY', old.entryId)).toMatchObject({ goalIds: [] });
    expect(entries(h, 'guilherme').filter((e) => e.measureId === 'body-weight')).toHaveLength(3);
    expect(h.doc<Goal>('GOAL', goalId)?.measureId).toBe('body-weight');
  });

  it('[RF-SAU-PROGRESSO-005] C03 Com objetivo ativo da mesma medida', async () => {
    const h = await makeHarness();
    const first = await weightGoal(h, 'guilherme', PEOPLE.guilherme, 86, 78);
    const second = await weightGoal(h, 'guilherme', PEOPLE.guilherme, 86, 82);
    const result = await record(h, 77.4);
    expect(result.goalIds.sort()).toEqual([first.goalId, second.goalId].sort());
  });
});

describe('RF-SAU-PROGRESSO-006 Quem registra', () => {
  it('[RF-SAU-PROGRESSO-006] C01 Responsável registra', async () => {
    const h = await makeHarness();
    const { entryId } = await record(h, 54.2, {}, THEO, PEOPLE.guilherme);
    expect(h.doc<ProgressEntry>('ENTRY', entryId)).toMatchObject({ memberId: THEO, createdBy: 'guilherme' });
  });

  it('[RF-SAU-PROGRESSO-006] C01 Responsável registra: autor e instante de criação em UTC (DEC-050)', async () => {
    const h = await makeHarness();
    h.clock.current = new Date('2026-12-01T07:42:00.000Z');
    const { entryId } = await record(h, 54.2, {}, THEO, PEOPLE.guilherme);
    expect(h.doc<ProgressEntry>('ENTRY', entryId)).toMatchObject({ createdBy: 'guilherme', createdAt: '2026-12-01T07:42:00.000Z', editedBy: null, editedAt: null });
    expect(eventData(h, 'ProgressRecorded')).toMatchObject({ entryId, recordedBy: 'guilherme', createdAt: '2026-12-01T07:42:00.000Z' });
  });

  it('[RF-SAU-PROGRESSO-006] C02 Dependente com conta registra o próprio', async () => {
    const h = await makeHarness();
    const { entryId } = await record(h, 40.2, {}, 'lia', PEOPLE.lia);
    expect(h.doc<ProgressEntry>('ENTRY', entryId)).toMatchObject({ memberId: 'lia', createdBy: 'lia' });
  });

  it('[RF-SAU-PROGRESSO-006] C03 Dependente não registra de outro', async () => {
    const h = await makeHarness();
    expect(await h.refused(PEOPLE.lia, 'RecordProgress', { memberId: THEO, measureId: 'body-weight', value: 40 }, 403)).toBe('dependent-own-data-only');
    expect(await h.refused(PEOPLE.lia, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 80 }, 403)).toBe('dependent-own-data-only');
  });

  it('[RF-SAU-PROGRESSO-006] C04 Quem não é da família', async () => {
    const h = await makeHarness();
    // Every active adult of the family is guardian (DIV-015): the adult without relation is outside the family.
    expect(await h.refused(PEOPLE.outsider, 'RecordProgress', { memberId: THEO, measureId: 'body-weight', value: 54 }, 403)).toBe('not-a-family-member');
    await h.ok(PEOPLE.marina, 'RecordProgress', { memberId: THEO, measureId: 'body-weight', value: 54 });
  });
});

const JP3 = [
  { measureId: 'skinfold-chest', value: 12 },
  { measureId: 'skinfold-abdominal', value: 22.5 },
  { measureId: 'skinfold-thigh', value: 15 },
];

const JP7 = ['skinfold-chest', 'skinfold-midaxillary', 'skinfold-triceps', 'skinfold-subscapular', 'skinfold-abdominal', 'skinfold-suprailiac', 'skinfold-thigh'].map((measureId) => ({ measureId, value: 10 }));

const assess = (h: Harness, body: object, memberId = 'guilherme', who: Persona = PEOPLE.guilherme) =>
  h.ok<{ entryIds: string[]; estimatedBodyFatPercent: number | null; reachedGoalIds: string[]; missingProfile: string[] }>(who, 'RecordBodyAssessment', {
    memberId,
    assessmentId: 'A-1',
    date: '2026-12-08',
    ...body,
  });

describe('RF-SAU-PROGRESSO-007 Avaliação física', () => {
  it('[RF-SAU-PROGRESSO-007] C01 Avaliação de 3 dobras', async () => {
    const h = await makeHarness();
    const result = await assess(h, { protocolId: 'jackson-pollock-3-male', measures: JP3 });
    expect(result.entryIds).toHaveLength(3);
    for (const id of result.entryIds) expect(h.doc<ProgressEntry>('ENTRY', id)).toMatchObject({ assessmentId: 'A-1', date: '2026-12-08', source: 'assessment', unit: 'mm' });
    expect(h.doc<BodyAssessment>('ASSESSMENT', 'A-1')).toMatchObject({ protocolId: 'jackson-pollock-3-male', hasEstimate: false });
    expect(h.events()).toEqual(['ProgressRecorded', 'ProgressRecorded', 'ProgressRecorded', 'BodyAssessmentRecorded']);
    // Repetir o mesmo assessmentId não duplica.
    await h.ok(PEOPLE.guilherme, 'RecordBodyAssessment', { memberId: 'guilherme', assessmentId: 'A-1', date: '2026-12-08', protocolId: 'jackson-pollock-3-male', measures: JP3 });
    expect(entries(h, 'guilherme')).toHaveLength(3);
  });

  it('[RF-SAU-PROGRESSO-007] C02 Avaliação de 7 dobras', async () => {
    const h = await makeHarness();
    const ids = ['skinfold-chest', 'skinfold-midaxillary', 'skinfold-triceps', 'skinfold-subscapular', 'skinfold-abdominal', 'skinfold-suprailiac', 'skinfold-thigh'];
    const result = await assess(h, { protocolId: 'jackson-pollock-7', measures: ids.map((measureId) => ({ measureId, value: 10 })) });
    expect(result.entryIds).toHaveLength(7);
    expect(await h.refused(PEOPLE.guilherme, 'RecordBodyAssessment', { memberId: 'guilherme', assessmentId: 'A-2', date: '2026-12-08', protocolId: 'jackson-pollock-7', measures: JP3 })).toBe('protocol-incomplete');
  });

  it('[RF-SAU-PROGRESSO-007] C03 Circunferências', async () => {
    const h = await makeHarness();
    const reply = await h.send(PEOPLE.guilherme, 'RecordBodyAssessment', {
      memberId: 'guilherme', assessmentId: 'A-1', date: '2026-12-08', protocolId: 'circumferences-full',
      measures: [{ measureId: 'circumference-waist', value: 92 }],
    });
    expect(reply.status).toBe(422);
    expect(reply.body.errors).toHaveLength(15); // as 16 circunferências; faltam 15
    // Avaliação livre com só as preenchidas.
    const free = await assess(h, { protocolId: null, measures: [{ measureId: 'circumference-waist', value: 92 }, { measureId: 'circumference-arm-relaxed-right', value: 36 }] });
    expect(free.entryIds).toHaveLength(2);
  });

  it('[RF-SAU-PROGRESSO-007] C04 Protocolo incompleto', async () => {
    const h = await makeHarness();
    const reply = await h.send(PEOPLE.guilherme, 'RecordBodyAssessment', {
      memberId: 'guilherme', assessmentId: 'A-1', date: '2026-12-08', protocolId: 'jackson-pollock-3-male', measures: JP3.slice(0, 2),
    });
    expect(reply.status).toBe(422);
    expect(reply.body.code).toBe('protocol-incomplete');
    expect(reply.body.errors?.map((e) => e.pointer)).toEqual(['/measures/skinfold-thigh']);
    expect(h.repo.docs.size).toBe(0);
  });

  it('[RF-SAU-PROGRESSO-007] C05 Medida fora do limite', async () => {
    const h = await makeHarness();
    expect(await h.refused(PEOPLE.guilherme, 'RecordBodyAssessment', {
      memberId: 'guilherme', assessmentId: 'A-1', date: '2026-12-08', protocolId: 'jackson-pollock-3-male',
      measures: [{ measureId: 'skinfold-chest', value: 120 }, ...JP3.slice(1)],
    })).toBe('measure-out-of-range');
    expect(await h.refused(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'circumference-waist', value: 300 })).toBe('measure-out-of-range');
  });

  it('[RF-SAU-PROGRESSO-007] C06 Conta para os objetivos', async () => {
    const h = await makeHarness();
    const { goalId } = await h.ok<{ goalId: string }>(PEOPLE.guilherme, 'CreateGoal', { memberId: 'guilherme', type: 'body_measure', measureId: 'circumference-waist', unit: 'cm', initialValue: 96, targetValue: 86 });
    const result = await assess(h, { protocolId: null, measures: [{ measureId: 'circumference-waist', value: 92 }] });
    expect(h.doc<ProgressEntry>('ENTRY', result.entryIds[0] as string)?.goalIds).toEqual([goalId]);
  });

  it('excluir a avaliação apaga os registros dela', async () => {
    const h = await makeHarness();
    const result = await assess(h, { protocolId: 'jackson-pollock-3-male', measures: JP3 });
    await h.ok(PEOPLE.guilherme, 'DeleteBodyAssessment', { assessmentId: 'A-1' });
    for (const id of result.entryIds) expect(h.doc('ENTRY', id)).toBeUndefined();
    expect(h.events().slice(-4)).toEqual(['ProgressEntryDeleted', 'ProgressEntryDeleted', 'ProgressEntryDeleted', 'BodyAssessmentDeleted']);
  });
});

describe('RF-SAU-PROGRESSO-008 Gordura corporal estimada', () => {
  type Answer = { entryIds: string[]; estimatedBodyFatPercent: number | null; reachedGoalIds: string[]; missingProfile: string[] };
  /** A man aged 30 on the assessment date (2026-12-08). */
  const MAN_30 = { sex: 'male', birthDate: '1996-03-14' };
  const profileOf = (h: Harness, memberId = 'guilherme') => h.doc<HealthProfile>('PROFILE', memberId);

  it('[RF-SAU-PROGRESSO-008] C01 Estimativa a partir de 3 dobras', async () => {
    const h = await makeHarness();
    const result = await assess(h, { protocolId: 'jackson-pollock-3-male', measures: JP3, estimateInputs: MAN_30 });
    expect(result).toMatchObject({ estimatedBodyFatPercent: 14.9, missingProfile: [] });
    expect(h.doc<BodyAssessment>('ASSESSMENT', 'A-1')?.hasEstimate).toBe(true);
    const estimate = entries(h, 'guilherme').find((e) => e.measureId === 'body-fat-percentage');
    expect(estimate).toMatchObject({ value: 14.9, unit: 'percent', source: 'estimated_from_skinfolds', assessmentId: 'A-1' });
  });

  it('[RF-SAU-PROGRESSO-008] C01 Estimativa a partir de 3 dobras: reenvio da mesma avaliação devolve a mesma resposta', async () => {
    const h = await makeHarness();
    const body = { protocolId: 'jackson-pollock-3-male', measures: JP3, estimateInputs: MAN_30 };
    const first = await assess(h, body);
    // Reenvio offline com outra chave de idempotência: o service responde pelo que já salvou, no formato do contrato.
    const again = await assess(h, body);
    expect(again).toEqual(first);
    expect(again.estimatedBodyFatPercent).toBe(14.9);
  });

  it('[RF-SAU-PROGRESSO-008] C01 Estimativa a partir de 3 dobras: the age is the one on the assessment date', async () => {
    const h = await makeHarness();
    // Born 1996-12-09: 29 on 2026-12-08 (the day before the birthday), so the estimate differs from the 30-year one.
    const result = await assess(h, { protocolId: 'jackson-pollock-3-male', measures: JP3, estimateInputs: { sex: 'male', birthDate: '1996-12-09' } });
    expect(result.estimatedBodyFatPercent).toBe(14.8);
  });

  it('[RF-SAU-PROGRESSO-008] C02 Falta sexo ou data de nascimento', async () => {
    const h = await makeHarness();
    // Empty profile and nothing informed: the skinfolds are saved without the estimate and the answer says what is missing.
    const result = await h.ok<Answer>(PEOPLE.guilherme, 'RecordBodyAssessment', { memberId: 'guilherme', assessmentId: 'A-1', date: '2026-12-08', protocolId: 'jackson-pollock-3-male', measures: JP3 });
    expect(result).toMatchObject({ estimatedBodyFatPercent: null, missingProfile: ['sex', 'birthDate'] });
    expect(result.entryIds).toHaveLength(3);
    expect(h.doc<BodyAssessment>('ASSESSMENT', 'A-1')?.hasEstimate).toBe(false);
    expect(profileOf(h)).toBeUndefined();
    // What the person informs before calculating is kept in the health profile, in the same transaction.
    const informed = await assess(h, { assessmentId: 'A-2', protocolId: 'jackson-pollock-3-male', measures: JP3, estimateInputs: MAN_30 });
    expect(informed).toMatchObject({ estimatedBodyFatPercent: 14.9, missingProfile: [] });
    expect(profileOf(h)).toMatchObject({ sex: 'male', birthDate: '1996-03-14', heightCm: null, updatedBy: 'guilherme' });
    expect(h.events().slice(-1)).toEqual(['BodyAssessmentRecorded']);
    expect(h.events()).toContain('HealthProfileUpdated');
  });

  it('[RF-SAU-PROGRESSO-008] C02 Falta sexo ou data de nascimento: only the missing one is named', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'UpdateHealthProfile', { memberId: 'guilherme', sex: 'male' });
    const result = await assess(h, { protocolId: 'jackson-pollock-3-male', measures: JP3 });
    expect(result).toMatchObject({ estimatedBodyFatPercent: null, missingProfile: ['birthDate'] });
    // A free assessment (no skinfold protocol) never names a missing profile.
    const free = await assess(h, { assessmentId: 'A-2', protocolId: null, measures: [{ measureId: 'circumference-waist', value: 92 }] });
    expect(free.missingProfile).toEqual([]);
  });

  it('[RF-SAU-PROGRESSO-008] C02 Falta sexo ou data de nascimento: under 18 on the assessment date is refused (B10)', async () => {
    const h = await makeHarness();
    const reply = await h.send(PEOPLE.guilherme, 'RecordBodyAssessment', {
      memberId: 'guilherme', assessmentId: 'A-1', date: '2026-12-08', protocolId: 'jackson-pollock-3-male', measures: JP3,
      estimateInputs: { sex: 'male', birthDate: '2008-12-09' },
    });
    expect(reply.status).toBe(422);
    expect(reply.body.code).toBe('estimate-adult-only');
    expect(h.repo.docs.size).toBe(0);
    // The old shape (age instead of birth date) is out of the contract.
    expect((await h.send(PEOPLE.guilherme, 'RecordBodyAssessment', { memberId: 'guilherme', assessmentId: 'A-1', date: '2026-12-08', protocolId: 'jackson-pollock-3-male', measures: JP3, estimateInputs: { sex: 'male', ageYears: 30 } })).status).toBe(400);
  });

  it('[RF-SAU-PROGRESSO-008] C03 Perfil de saúde já preenchido', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'UpdateHealthProfile', { memberId: 'guilherme', sex: 'male', birthDate: '1996-03-14', heightCm: 178 });
    // Without estimateInputs the stored profile is used.
    const fromProfile = await assess(h, { protocolId: 'jackson-pollock-3-male', measures: JP3 });
    expect(fromProfile).toMatchObject({ estimatedBodyFatPercent: 14.9, missingProfile: [] });
    // A change made in the assessment step is kept in the profile; the other fields stay.
    await assess(h, { assessmentId: 'A-2', protocolId: 'jackson-pollock-7', measures: JP7, estimateInputs: { sex: 'female', birthDate: '1990-01-20' } });
    expect(profileOf(h)).toMatchObject({ sex: 'female', birthDate: '1990-01-20', heightCm: 178 });
  });

  it('[RF-SAU-PROGRESSO-008] C04 Dependente', async () => {
    const h = await makeHarness();
    const result = await assess(h, { protocolId: 'jackson-pollock-3-male', measures: JP3, estimateInputs: { sex: 'male', birthDate: '2000-01-01' } }, THEO);
    expect(result).toMatchObject({ estimatedBodyFatPercent: null, missingProfile: [] });
    expect(h.doc<BodyAssessment>('ASSESSMENT', 'A-1')?.hasEstimate).toBe(false);
    expect(result.entryIds).toHaveLength(3);
    // Dependents have no health profile: nothing is kept.
    expect(profileOf(h, THEO)).toBeUndefined();
  });

  it('[RF-SAU-PROGRESSO-008] C05 Sempre estimado', async () => {
    const h = await makeHarness();
    await assess(h, { protocolId: 'jackson-pollock-3-male', measures: JP3, estimateInputs: MAN_30 });
    // O valor calculado fica marcado como estimado na origem; nenhuma interpretação de saúde é gravada.
    const estimate = entries(h, 'guilherme').find((e) => e.measureId === 'body-fat-percentage') as ProgressEntry;
    expect(estimate.source).toBe('estimated_from_skinfolds');
    expect(Object.keys(estimate)).not.toContain('classification');
    // The measures stay out of the events; only the profile goes, for the suggested target (DEC-744).
    const events = h.repo.outbox;
    expect(JSON.stringify(events.filter((e) => !e.type.includes('HealthProfileUpdated')).map((e) => e.data))).not.toMatch(/1996|"sex"|birthDate|14\.9/);
  });
});
