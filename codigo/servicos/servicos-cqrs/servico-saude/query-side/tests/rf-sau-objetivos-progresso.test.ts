import { describe, expect, it } from 'vitest';
import { PEOPLE, THEO, cloudEvent, entry, goal, makeHarness, type Harness } from './helpers.ts';

interface GoalView { goalId: string; createdAt: string; statusChangedAt: string; title: string; currentValue: number; targetValue: number; percentComplete: number; remaining: number; targetReached: boolean; direction: string; deadline: string | null; status: string; entryCount: number }
interface HistoryItem { entryId: string; value: number; date: string; source: string; isGoalInitial: boolean; createdBy: string; createdAt: string; editedBy: string | null; editedAt: string | null; note?: string }

const weightGoal = async (h: Harness, values: Array<[number, string]> = [], memberId = 'guilherme', extra = {}) => {
  await h.save(goal('G1', memberId, { deadline: '2027-06-30', ...extra }), entry('G1-E0', memberId, 86, '2026-10-01', { source: 'goal_initial', goalIds: ['G1'] }));
  for (const [i, [value, date]] of values.entries()) await h.save(entry(`G1-E${i + 1}`, memberId, value, date, { goalIds: ['G1'] }));
};
const getGoal = (h: Harness, goalId = 'G1', who: { userId: string } = PEOPLE.guilherme) => h.ok<GoalView>(who, 'GetGoal', { goalId });
const history = (h: Harness, params: Record<string, string>, memberId = 'guilherme') =>
  h.ok<{ items: HistoryItem[]; targetValue: number | null }>(PEOPLE.guilherme, 'GetProgressHistory', { memberId, ...params });

describe('RF-SAU-OBJETIVO-001 Lista de objetivos', () => {
  it('[RF-SAU-OBJETIVO-001] C01 Lista', async () => {
    const h = await makeHarness();
    await weightGoal(h, [[82.4, '2026-12-07']]);
    await h.save(
      goal('G2', 'guilherme', { type: 'body_measure', measureId: 'circumference-waist', unit: 'cm', initialValue: 96, targetValue: 86, createdAt: '2026-10-02T10:00:00.000Z' }),
      entry('G2-E0', 'guilherme', 96, '2026-10-02', { measureId: 'circumference-waist', unit: 'cm', source: 'goal_initial', goalIds: ['G2'] }),
      entry('G2-E1', 'guilherme', 91, '2026-12-01', { measureId: 'circumference-waist', unit: 'cm', goalIds: ['G2'] }),
    );
    const { items } = await h.ok<{ items: GoalView[] }>(PEOPLE.guilherme, 'ListGoals', { memberId: 'guilherme' });
    expect(items.map((g) => [g.goalId, g.currentValue, g.targetValue, g.percentComplete])).toEqual([
      ['G1', 82.4, 78, 45],
      ['G2', 91, 86, 50],
    ]);
  });

  it('[RF-SAU-OBJETIVO-001] C02 Sem objetivos', async () => {
    const h = await makeHarness();
    expect((await h.ok<{ items: unknown[] }>(PEOPLE.guilherme, 'ListGoals', { memberId: 'guilherme' })).items).toEqual([]);
  });

  it('[RF-SAU-OBJETIVO-001] C03 Outro adulto', async () => {
    const h = await makeHarness();
    await weightGoal(h);
    expect((await h.ok<{ items: unknown[] }>(PEOPLE.marina, 'ListGoals', { memberId: 'guilherme' })).items).toHaveLength(1);
    expect(await h.refused(PEOPLE.marina, 'ListGoals', { memberId: THEO })).toBe('guardian-required');
  });

  it('[RF-SAU-OBJETIVO-001] C01 Lista: instantes de criação e da última mudança de estado (DEC-050)', async () => {
    const h = await makeHarness();
    await weightGoal(h, [], 'guilherme', { status: 'archived', statusChangedAt: '2026-10-02T18:05:00.000Z' });
    await h.save(goal('G2', 'guilherme', { createdAt: '2026-11-01T09:00:00.000Z', updatedAt: '2026-11-01T09:00:00.000Z' }));
    const { items } = await h.ok<{ items: GoalView[] }>(PEOPLE.guilherme, 'ListGoals', { memberId: 'guilherme' });
    expect(items.map((g) => [g.goalId, g.createdAt, g.statusChangedAt])).toEqual([
      ['G1', '2026-10-01T10:00:00.000Z', '2026-10-02T18:05:00.000Z'],
      // Objetivo gravado antes do campo existir: a mudança de estado é a criação.
      ['G2', '2026-11-01T09:00:00.000Z', '2026-11-01T09:00:00.000Z'],
    ]);
    expect(await getGoal(h)).toMatchObject({ status: 'archived', createdAt: '2026-10-01T10:00:00.000Z', statusChangedAt: '2026-10-02T18:05:00.000Z' });
  });

  it('arquivados ficam fora da lista principal (filtro por estado)', async () => {
    const h = await makeHarness();
    await weightGoal(h, [], 'guilherme', { status: 'archived' });
    expect((await h.ok<{ items: unknown[] }>(PEOPLE.guilherme, 'ListGoals', { memberId: 'guilherme', status: 'active' })).items).toEqual([]);
    expect((await h.ok<{ items: unknown[] }>(PEOPLE.guilherme, 'ListGoals', { memberId: 'guilherme', status: 'archived' })).items).toHaveLength(1);
  });
});

describe('RF-SAU-OBJETIVO-003 Andamento do objetivo', () => {
  it('[RF-SAU-OBJETIVO-003] C01 Andamento', async () => {
    const h = await makeHarness();
    await weightGoal(h, [[84.1, '2026-11-01'], [82.4, '2026-12-07']]);
    expect(await getGoal(h)).toMatchObject({ currentValue: 82.4, targetValue: 78, percentComplete: 45, remaining: 4.4, direction: 'decrease', targetReached: false, entryCount: 3, title: '78 kg' });
    const chart = await history(h, { goalId: 'G1' });
    expect(chart.targetValue).toBe(78);
    expect(chart.items.map((i) => i.value)).toEqual([86, 84.1, 82.4]);
  });

  it('[RF-SAU-OBJETIVO-003] C02 Alvo ultrapassado', async () => {
    const h = await makeHarness();
    await weightGoal(h, [[77.5, '2026-12-07']]);
    expect(await getGoal(h)).toMatchObject({ percentComplete: 100, remaining: 0, targetReached: true, status: 'active' });
  });

  it('[RF-SAU-OBJETIVO-003] C03 Prazo', async () => {
    const h = await makeHarness();
    await weightGoal(h);
    // O prazo vem na leitura; os dias que faltam são contados no cliente a partir da data local.
    expect((await getGoal(h)).deadline).toBe('2027-06-30');
  });

  it('desempenho que aumenta: direção e título com o nome', async () => {
    const h = await makeHarness();
    await h.save(
      goal('GP', 'guilherme', { type: 'performance', measureId: null, performanceName: 'Barra fixa', unit: 'reps', initialValue: 5, targetValue: 10 }),
      entry('GP-E1', 'guilherme', 8, '2026-12-01', { measureId: null, performanceName: 'Barra fixa', unit: 'reps', goalIds: ['GP'] }),
    );
    expect(await getGoal(h, 'GP')).toMatchObject({ direction: 'increase', percentComplete: 60, remaining: 2, title: 'Barra fixa: 10 reps' });
  });
});

describe('RF-SAU-OBJETIVO-004 Alterar alvo (leitura)', () => {
  it('[RF-SAU-OBJETIVO-004] C01 Alterar alvo', async () => {
    const h = await makeHarness();
    await weightGoal(h, [[82.4, '2026-12-07']]);
    await h.save(goal('G1', 'guilherme', { targetValue: 80, deadline: '2027-06-30' }));
    // (86 − 82,4) ÷ (86 − 80) = 60%
    expect(await getGoal(h)).toMatchObject({ targetValue: 80, percentComplete: 60, remaining: 2.4, entryCount: 2 });
  });
});

describe('RF-SAU-PROGRESSO (leitura)', () => {
  it('[RF-SAU-PROGRESSO-001] C01 Registro válido', async () => {
    const h = await makeHarness();
    await weightGoal(h, [[82.8, '2026-12-01']]);
    await h.save(entry('E-NEW', 'guilherme', 82.4, '2026-12-08', { goalIds: ['G1'] }));
    expect(await getGoal(h)).toMatchObject({ currentValue: 82.4, percentComplete: 45 });
  });

  it('[RF-SAU-PROGRESSO-001] C04 Registro em data anterior', async () => {
    const h = await makeHarness();
    await weightGoal(h, [[82.4, '2026-12-07']]);
    await h.save(entry('E-OLD', 'guilherme', 84.9, '2026-11-24', { goalIds: ['G1'] }));
    expect((await getGoal(h)).currentValue).toBe(82.4);
    expect((await history(h, { goalId: 'G1' })).items.map((i) => i.date)).toEqual(['2026-10-01', '2026-11-24', '2026-12-07']);
  });

  it('[RF-SAU-PROGRESSO-002] C01 Gráfico', async () => {
    const h = await makeHarness();
    const weeks = ['2026-10-20', '2026-10-27', '2026-11-03', '2026-11-10', '2026-11-17', '2026-11-24', '2026-12-01'];
    await weightGoal(h, weeks.map((date, i) => [85 - i * 0.5, date] as [number, string]));
    const chart = await history(h, { goalId: 'G1', from: '2026-10-08' });
    expect(chart.items).toHaveLength(7);
    expect(chart.items.map((i) => i.date)).toEqual(weeks);
    expect(chart.targetValue).toBe(78);
  });

  it('[RF-SAU-PROGRESSO-002] C02 Lista', async () => {
    const h = await makeHarness();
    await weightGoal(h);
    await h.save(entry('E1', 'guilherme', 84, '2026-12-01', { goalIds: ['G1'], note: 'em jejum', createdBy: 'marina' }));
    const items = (await history(h, { goalId: 'G1' })).items;
    expect(items[0]).toMatchObject({ value: 86, source: 'manual', isGoalInitial: true, createdBy: 'guilherme' });
    expect(items[1]).toMatchObject({ value: 84, date: '2026-12-01', note: 'em jejum', createdBy: 'marina', editedBy: null, isGoalInitial: false });
  });

  it('[RF-SAU-PROGRESSO-002] C03 Poucos dados', async () => {
    const h = await makeHarness();
    await weightGoal(h);
    expect((await history(h, { goalId: 'G1' })).items).toHaveLength(1);
  });

  it('[RF-SAU-PROGRESSO-003] C01 Correção', async () => {
    const h = await makeHarness();
    await weightGoal(h, [[28.4, '2026-12-07']]);
    expect((await getGoal(h)).percentComplete).toBe(100);
    await h.save(entry('G1-E1', 'guilherme', 82.4, '2026-12-07', { goalIds: ['G1'], editedBy: 'marina' }));
    expect(await getGoal(h)).toMatchObject({ currentValue: 82.4, percentComplete: 45 });
    expect((await history(h, { goalId: 'G1' })).items.at(-1)).toMatchObject({ value: 82.4, editedBy: 'marina' });
  });

  it('[RF-SAU-PROGRESSO-003] C01 Correção: o histórico mantém o instante de criação e mostra o da edição (RN-SAU-PROGRESSO-006)', async () => {
    const h = await makeHarness();
    await weightGoal(h);
    await h.save(entry('E1', 'guilherme', 82.4, '2026-12-01', { goalIds: ['G1'], createdBy: 'marina', createdAt: '2026-12-01T07:42:00.000Z' }));
    expect((await history(h, { goalId: 'G1' })).items.at(-1)).toMatchObject({ createdBy: 'marina', createdAt: '2026-12-01T07:42:00.000Z', editedBy: null, editedAt: null });
    await h.save(entry('E1', 'guilherme', 82.1, '2026-12-01', { goalIds: ['G1'], createdBy: 'marina', createdAt: '2026-12-01T07:42:00.000Z', editedBy: 'guilherme', editedAt: '2026-12-08T11:15:00.000Z' }));
    expect((await history(h, { goalId: 'G1' })).items.at(-1)).toMatchObject({
      value: 82.1,
      createdBy: 'marina',
      createdAt: '2026-12-01T07:42:00.000Z',
      editedBy: 'guilherme',
      editedAt: '2026-12-08T11:15:00.000Z',
    });
  });

  it('[RF-SAU-PROGRESSO-006] C01 Responsável registra: autor e instante de criação no histórico', async () => {
    const h = await makeHarness();
    await h.save(entry('ET', THEO, 54.2, '2026-12-08', { createdBy: 'guilherme', createdAt: '2026-12-08T07:42:00.000Z' }));
    expect((await history(h, { measureId: 'body-weight' }, THEO)).items).toEqual([
      expect.objectContaining({ entryId: 'ET', createdBy: 'guilherme', createdAt: '2026-12-08T07:42:00.000Z', editedAt: null }),
    ]);
  });

  it('[RF-SAU-PROGRESSO-004] C01 Exclusão confirmada', async () => {
    const h = await makeHarness();
    await weightGoal(h, [[83.1, '2026-12-07']]);
    h.source.delete('familia-guilherme', 'ENTRY', 'G1-E1');
    await h.container.project(cloudEvent('mfp.health.ProgressEntryDeleted.v1', { entryId: 'G1-E1', memberId: 'guilherme' }));
    expect(await getGoal(h)).toMatchObject({ currentValue: 86, percentComplete: 0, entryCount: 1 });
  });

  it('[RF-SAU-PROGRESSO-005] C02 Objetivo criado depois', async () => {
    const h = await makeHarness();
    await h.save(entry('E1', 'guilherme', 78.1, '2026-12-01'), entry('E2', 'guilherme', 77.4, '2026-12-05'));
    // Valor inicial sugerido: o registro mais recente da medida.
    expect((await history(h, { measureId: 'body-weight' })).items.at(-1)?.value).toBe(77.4);
    await h.save(
      goal('G9', 'guilherme', { initialValue: 77.4, targetValue: 74, createdAt: '2026-12-08T12:00:00.000Z' }),
      entry('G9-E0', 'guilherme', 77.4, '2026-12-08', { source: 'goal_initial', goalIds: ['G9'] }),
    );
    expect((await history(h, { goalId: 'G9' })).items.map((i) => i.entryId)).toEqual(['E1', 'E2', 'G9-E0']);
  });

  it('[RF-SAU-PROGRESSO-007] C06 Conta para os objetivos', async () => {
    const h = await makeHarness();
    await h.save(
      goal('GW', 'guilherme', { type: 'body_measure', measureId: 'circumference-waist', unit: 'cm', initialValue: 96, targetValue: 86 }),
      entry('GW-E0', 'guilherme', 96, '2026-10-01', { measureId: 'circumference-waist', unit: 'cm', source: 'goal_initial', goalIds: ['GW'] }),
      entry('A1-E1', 'guilherme', 92, '2026-12-08', { measureId: 'circumference-waist', unit: 'cm', source: 'assessment', assessmentId: 'A1', goalIds: ['GW'] }),
    );
    expect(await getGoal(h, 'GW')).toMatchObject({ currentValue: 92, percentComplete: 40 });
    expect((await history(h, { goalId: 'GW' })).items.at(-1)).toMatchObject({ source: 'assessment', assessmentId: 'A1' });
  });

  it('dependente com conta vê só o próprio progresso', async () => {
    const h = await makeHarness();
    await weightGoal(h, [], 'lia');
    expect((await getGoal(h, 'G1', PEOPLE.lia)).goalId).toBe('G1');
    expect(await h.refused(PEOPLE.lia, 'GetProgressHistory', { memberId: 'guilherme', measureId: 'body-weight' })).toBe('dependent-own-data-only');
  });
});
