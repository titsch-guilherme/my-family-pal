import { describe, expect, it } from 'vitest';
import { PEOPLE, THEO, assessment, cloudEvent, entry, goal, makeHarness, type Harness } from './helpers.ts';

interface GoalView { goalId: string; createdAt: string; statusChangedAt: string; title: string; currentValue: number; targetValue: number; percentComplete: number; remaining: number; targetReached: boolean; direction: string; deadline: string | null; status: string; entryCount: number }
interface HistoryItem { entryId: string; value: number; date: string; source: string; isGoalInitial: boolean; goalIds?: string[]; createdBy: string; createdAt: string; editedBy: string | null; editedAt: string | null; note?: string }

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
    // Every active adult is guardian (DIV-015): Marina also reads the dependent's goals.
    expect((await h.ok<{ items: unknown[] }>(PEOPLE.marina, 'ListGoals', { memberId: THEO })).items).toEqual([]);
    expect(await h.refused(PEOPLE.outsider, 'ListGoals', { memberId: THEO })).toBe('not-a-family-member');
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

  it('[RF-SAU-OBJETIVO-002] C06 Outro objetivo da mesma medida: o valor inicial conta para os dois e só inicia o seu', async () => {
    const h = await makeHarness();
    await weightGoal(h);
    await h.save(goal('G2', 'guilherme', { initialValue: 81, targetValue: 75 }), entry('G2-E0', 'guilherme', 81, '2026-12-08', { source: 'goal_initial', goalIds: ['G2', 'G1'] }));
    const flags = async (query: object) =>
      (await history(h, query as Record<string, string>)).items.map((i) => [i.entryId, i.isGoalInitial, 'isOtherGoalInitial' in i]);
    expect((await getGoal(h)).currentValue).toBe(81);
    expect(await flags({ goalId: 'G1' })).toEqual([['G1-E0', true, false], ['G2-E0', false, true]]);
    expect((await flags({ goalId: 'G2' })).at(-1)).toEqual(['G2-E0', true, false]);
    expect(await flags({ measureId: 'body-weight' })).toEqual([['G1-E0', true, false], ['G2-E0', true, false]]);
  });

  it('[RF-SAU-OBJETIVO-002] C06 Outro objetivo da mesma medida: o histórico do membro diz para quais objetivos cada registro conta (DIV-2336)', async () => {
    const h = await makeHarness();
    await weightGoal(h, [[82.4, '2026-12-07']]);
    // G2 nasceu com o valor do último registro, então a partida dele não conta para G1, nem depois de corrigida para 81.
    await h.save(
      goal('G2', 'guilherme', { initialValue: 81, targetValue: 75 }),
      entry('G2-E0', 'guilherme', 81, '2026-12-08', { source: 'goal_initial', goalIds: ['G2'], editedBy: 'guilherme', editedAt: '2026-12-08T11:15:00.000Z' }),
      entry('H1', 'guilherme', 180, '2026-12-08', { measureId: 'height', unit: 'cm', goalIds: [] }),
    );
    const goalIds = async (query: Record<string, string>) => (await history(h, query)).items.map((i) => [i.entryId, i.goalIds]);
    expect((await getGoal(h)).currentValue).toBe(82.4);
    expect(new Map((await goalIds({})) as [string, string[]][])).toEqual(new Map([['G1-E0', ['G1']], ['G1-E1', ['G1']], ['G2-E0', ['G2']], ['H1', []]]));
    expect(await goalIds({ measureId: 'body-weight' })).toEqual([['G1-E0', ['G1']], ['G1-E1', ['G1']], ['G2-E0', ['G2']]]);
    expect((await history(h, { goalId: 'G1' })).items.some((i) => 'goalIds' in i)).toBe(false);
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

  it('[RF-SAU-OBJETIVO-006] a contagem é a dos registros que a exclusão apaga: sem os da avaliação e os de outro objetivo (DIV-2080)', async () => {
    const h = await makeHarness();
    await weightGoal(h, [[84, '2026-11-01']]);
    await h.save(
      entry('A1-E1', 'guilherme', 83, '2026-11-15', { source: 'assessment', assessmentId: 'A1', goalIds: ['G1'] }),
      entry('G2-E1', 'guilherme', 82, '2026-12-01', { goalIds: ['G1', 'G2'] }),
    );
    // The latest entry still counts for the progress, whoever it belongs to.
    expect(await getGoal(h)).toMatchObject({ currentValue: 82, entryCount: 2 });
  });

  it('[RF-SAU-PROGRESSO-005] Só o membro: todos os registros (visão das medidas do web, DEC-193)', async () => {
    const h = await makeHarness();
    await h.save(entry('E1', 'guilherme', 78.1, '2026-12-01'), entry('E2', 'guilherme', 77.4, '2026-12-05'), entry('ET', THEO, 54.2, '2026-12-08'));
    expect((await history(h, {})).items.map((i) => i.entryId)).toEqual(['E1', 'E2']);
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

interface AssessmentLine { assessmentId: string; date: string; protocolId: string | null; measureCount: number; estimatedBodyFatPercent: number | null }

const skinfold = (id: string, assessmentId: string, measureId: string, value: number, date: string) =>
  entry(id, 'guilherme', value, date, { measureId, unit: 'mm', source: 'assessment', assessmentId });

/** 3 dobras de 1 dez (com gordura estimada de 14,2%) e circunferências livres de 5 dez, já projetadas. */
const twoAssessments = async (h: Harness) => {
  const memberId = 'guilherme';
  await h.save(
    skinfold('A1-E1', 'A1', 'skinfold-chest', 12, '2026-12-01'),
    skinfold('A1-E2', 'A1', 'skinfold-abdominal', 22.5, '2026-12-01'),
    skinfold('A1-E3', 'A1', 'skinfold-thigh', 15, '2026-12-01'),
    entry('A1-E4', memberId, 14.2, '2026-12-01', { measureId: 'body-fat', unit: 'percent', source: 'estimated_from_skinfolds', assessmentId: 'A1' }),
    entry('A2-E1', memberId, 92, '2026-12-05', { measureId: 'circumference-waist', unit: 'cm', source: 'assessment', assessmentId: 'A2' }),
    entry('A2-E2', memberId, 101, '2026-12-05', { measureId: 'circumference-hip', unit: 'cm', source: 'assessment', assessmentId: 'A2' }),
    assessment('A1', memberId, '2026-12-01', ['A1-E1', 'A1-E2', 'A1-E3', 'A1-E4'], { protocolId: 'jackson-pollock-3-male', hasEstimate: true }),
    assessment('A2', memberId, '2026-12-05', ['A2-E1', 'A2-E2']),
  );
};
const listAssessments = (h: Harness, memberId = 'guilherme', who: { userId: string } = PEOPLE.guilherme) =>
  h.ok<{ items: AssessmentLine[] }>(who, 'ListBodyAssessments', { memberId });

describe('RF-SAU-PROGRESSO-007 Lista das avaliações corporais (QRY-ListBodyAssessments, DEC-050)', () => {
  it('[RF-SAU-PROGRESSO-007] C01 Avaliação de 3 dobras: entra em Medidas com protocolo, medidas e gordura estimada', async () => {
    const h = await makeHarness();
    await twoAssessments(h);
    const { items } = await listAssessments(h);
    expect(items.find((a) => a.assessmentId === 'A1')).toEqual({
      assessmentId: 'A1',
      date: '2026-12-01',
      protocolId: 'jackson-pollock-3-male',
      measureCount: 3,
      estimatedBodyFatPercent: 14.2,
    });
  });

  it('[RF-SAU-PROGRESSO-007] C03 Circunferências: avaliação livre sem gordura estimada; a mais recente primeiro', async () => {
    const h = await makeHarness();
    await twoAssessments(h);
    const { items } = await listAssessments(h);
    expect(items.map((a) => a.assessmentId)).toEqual(['A2', 'A1']);
    expect(items[0]).toEqual({ assessmentId: 'A2', date: '2026-12-05', protocolId: null, measureCount: 2, estimatedBodyFatPercent: null });
  });

  it('sem avaliações, a lista vem vazia', async () => {
    const h = await makeHarness();
    await h.save(entry('E1', 'guilherme', 82.4, '2026-12-01'));
    expect((await listAssessments(h)).items).toEqual([]);
  });

  it('excluir um registro ou a avaliação atualiza a lista', async () => {
    const h = await makeHarness();
    await twoAssessments(h);
    // Excluir só o registro estimado: a avaliação fica, sem gordura estimada.
    h.source.delete('familia-guilherme', 'ENTRY', 'A1-E4');
    h.source.put({ ...assessment('A1', 'guilherme', '2026-12-01', ['A1-E1', 'A1-E2', 'A1-E3'], { protocolId: 'jackson-pollock-3-male', hasEstimate: true }), version: 9 });
    await h.container.project(cloudEvent('mfp.health.ProgressEntryDeleted.v1', { entryId: 'A1-E4', memberId: 'guilherme' }));
    expect((await listAssessments(h)).items.find((a) => a.assessmentId === 'A1')).toMatchObject({ measureCount: 3, estimatedBodyFatPercent: null });
    // Excluir a avaliação inteira: some da lista.
    for (const id of ['A2-E1', 'A2-E2']) h.source.delete('familia-guilherme', 'ENTRY', id);
    h.source.delete('familia-guilherme', 'ASSESSMENT', 'A2');
    await h.container.project(cloudEvent('mfp.health.BodyAssessmentDeleted.v1', { assessmentId: 'A2', memberId: 'guilherme', deletedEntryIds: ['A2-E1', 'A2-E2'] }));
    expect((await listAssessments(h)).items.map((a) => a.assessmentId)).toEqual(['A1']);
  });

  it('quem lê: outro adulto sim; adulto sem relação com o dependente e dependente de outro, não', async () => {
    const h = await makeHarness();
    await twoAssessments(h);
    await h.save(
      entry('L1-E1', 'lia', 68, '2026-12-06', { measureId: 'circumference-waist', unit: 'cm', source: 'assessment', assessmentId: 'L1' }),
      assessment('L1', 'lia', '2026-12-06', ['L1-E1']),
    );
    expect((await listAssessments(h, 'guilherme', PEOPLE.marina)).items).toHaveLength(2);
    expect((await listAssessments(h, 'lia', PEOPLE.lia)).items.map((a) => a.assessmentId)).toEqual(['L1']);
    expect(await h.refused(PEOPLE.lia, 'ListBodyAssessments', { memberId: 'guilherme' })).toBe('dependent-own-data-only');
    // Every active adult is guardian (DIV-015).
    expect((await listAssessments(h, THEO, PEOPLE.marina)).items).toEqual([]);
    expect(await h.refused(PEOPLE.outsider, 'ListBodyAssessments', { memberId: THEO })).toBe('not-a-family-member');
  });
});
