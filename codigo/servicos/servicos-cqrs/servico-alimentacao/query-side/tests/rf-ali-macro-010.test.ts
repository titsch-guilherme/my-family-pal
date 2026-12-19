import type { CloudEvent } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { seedTargets } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

let n = 0;
const health = (type: string, data: Record<string, unknown>, time = '2026-12-01T10:00:00.000Z'): CloudEvent => ({
  specversion: '1.0',
  id: `H${(n += 1)}`,
  source: 'mfp/servico-saude',
  type: `mfp.health.${type}.v1`,
  time,
  datacontenttype: 'application/json',
  subject: `member/${String(data['memberId'])}`,
  familyid: FAMILY,
  aggregateid: String(data['memberId']),
  correlationid: 'corr-1',
  actortype: 'user',
  data,
});

const marinaProfile = (over: Record<string, unknown> = {}) =>
  health('HealthProfileUpdated', { memberId: MEMBERS.marina, updatedBy: MEMBERS.marina, updatedAt: '2026-12-01T10:00:00.000Z', sex: 'female', birthDate: '1991-03-20', heightCm: 165, activityLevel: 'moderate', restingEnergyKcal: null, ...over });
const weight = (entryId: string, kg: number, date: string, time = `${date}T08:00:00.000Z`) =>
  health('ProgressRecorded', { entryId, memberId: MEMBERS.marina, measureId: 'body-weight', performanceName: null, date, source: 'manual', goalIds: [], recordedBy: MEMBERS.marina, createdAt: time, bodyWeightKg: kg }, time);
const weightGoal = (goalId: string, targetKg: number, status = 'active') =>
  health('GoalCreated', { goalId, memberId: MEMBERS.marina, type: 'body_weight', measureId: 'body-weight', createdAt: '2026-12-02T10:00:00.000Z', targetBodyWeightKg: targetKg, status }, '2026-12-02T10:00:00.000Z');

const lose = { memberId: MEMBERS.marina, goal: 'lose', pacePercentPerWeek: '0.5', activityLevel: 'moderate' };

describe('RF-ALI-MACRO-010 Calcular uma meta sugerida a partir do objetivo de peso', () => {
  it('[RF-ALI-MACRO-010] C01 Perder peso', async () => {
    const h = await makeHarness();
    for (const e of [marinaProfile(), weight('E1', 72, '2026-12-05')]) await h.container.project(e);
    const r = await h.get(PEOPLE.marina, 'CalculateSuggestedMacroTargets', { ...lose, targetWeightKg: '68' });
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({
      suggested: { kcal: 1800, carbsG: 203, proteinG: 113, fatG: 60, mode: 'percent', percent: { carbs: 45, protein: 25, fat: 30 }, origin: 'suggested' },
      explanation: { maintenanceKcal: 2190, adjustmentKcal: -396, floorApplied: false, factor: 1.55 },
      missingProfile: [],
    });
  });

  it('[RF-ALI-MACRO-010] C02 Usar a sugestão: só calcula; a meta muda com SetMemberMacroTargets de origem "suggested"', async () => {
    const h = await makeHarness();
    for (const e of [marinaProfile(), weight('E1', 72, '2026-12-05')]) await h.container.project(e);
    await h.get(PEOPLE.marina, 'CalculateSuggestedMacroTargets', { ...lose, targetWeightKg: '68' });
    expect((await h.get(PEOPLE.marina, 'GetMemberMacroTargets', { memberId: MEMBERS.marina })).body).toMatchObject({ targets: null });
  });

  it('[RF-ALI-MACRO-010] C03 Objetivo de peso já existe', async () => {
    const h = await makeHarness();
    for (const e of [marinaProfile(), weight('E1', 72, '2026-12-05'), weightGoal('G1', 68)]) await h.container.project(e);
    const r = await h.get(PEOPLE.marina, 'CalculateSuggestedMacroTargets', { memberId: MEMBERS.marina });
    expect(r.body).toEqual({ missingProfile: [], prefill: { goal: 'lose', currentWeightKg: 72, targetWeightKg: 68, hasWeightGoal: true, weightGoalTitle: null, activityLevel: 'moderate', restingKcal: null }, problem: null });
  });

  it('[RF-ALI-MACRO-010] C03 O nome que o membro deu ao objetivo vem junto, e uma atualização sem o campo o mantém (DEC-746)', async () => {
    const h = await makeHarness();
    const renamed = health('GoalCreated', { goalId: 'G1', memberId: MEMBERS.marina, type: 'body_weight', measureId: 'body-weight', createdAt: '2026-12-02T10:00:00.000Z', targetBodyWeightKg: 68, title: 'Voltar aos 68 kg' }, '2026-12-02T10:00:00.000Z');
    const older = health('GoalUpdated', { goalId: 'G1', memberId: MEMBERS.marina, status: 'active', statusChangedAt: '2026-12-02T10:00:00.000Z', targetBodyWeightKg: 68 }, '2026-12-03T10:00:00.000Z');
    for (const e of [marinaProfile(), weight('E1', 72, '2026-12-05'), renamed, older]) await h.container.project(e);
    const r = await h.get(PEOPLE.marina, 'CalculateSuggestedMacroTargets', { memberId: MEMBERS.marina });
    expect(r.body).toMatchObject({ prefill: { hasWeightGoal: true, targetWeightKg: 68, weightGoalTitle: 'Voltar aos 68 kg' } });
  });

  it('[RF-ALI-MACRO-010] C04 Gasto em repouso informado', async () => {
    const h = await makeHarness();
    const r = await h.get(PEOPLE.guilherme, 'CalculateSuggestedMacroTargets', { memberId: MEMBERS.guilherme, goal: 'maintain', activityLevel: 'moderate', restingKcal: '1750' });
    expect(r.body).toMatchObject({ suggested: { kcal: 2710 }, explanation: { bmrKcal: 1750 }, missingProfile: [] });
  });

  it('[RF-ALI-MACRO-010] C06 Manter o peso', async () => {
    const h = await makeHarness();
    for (const e of [marinaProfile(), weight('E1', 72, '2026-12-05')]) await h.container.project(e);
    const r = await h.get(PEOPLE.marina, 'CalculateSuggestedMacroTargets', { memberId: MEMBERS.marina, goal: 'maintain', activityLevel: 'moderate' });
    expect(r.body).toMatchObject({ suggested: { kcal: 2190, percent: { carbs: 50, protein: 20, fat: 30 } }, explanation: { adjustmentKcal: 0 } });
  });

  it('[RF-ALI-MACRO-010] C07 Piso de segurança', async () => {
    const h = await makeHarness();
    for (const e of [marinaProfile({ heightCm: 150, activityLevel: 'sedentary' }), weight('E1', 50, '2026-12-05')]) await h.container.project(e);
    const r = await h.get(PEOPLE.marina, 'CalculateSuggestedMacroTargets', { ...lose, pacePercentPerWeek: '1', activityLevel: 'sedentary', targetWeightKg: '45' });
    expect(r.body).toMatchObject({ suggested: { kcal: 1200 }, explanation: { floorApplied: true } });
  });

  it('[RF-ALI-MACRO-010] C08 Falta altura, sexo ou idade', async () => {
    const h = await makeHarness();
    for (const e of [marinaProfile({ heightCm: null }), weight('E1', 72, '2026-12-05')]) await h.container.project(e);
    const r = await h.get(PEOPLE.marina, 'CalculateSuggestedMacroTargets', { ...lose, targetWeightKg: '68' });
    expect(r.body).toMatchObject({ missingProfile: ['height'] });
    expect(r.body).not.toHaveProperty('suggested');
    // Informed only for the account, the height makes the calculation.
    expect((await h.get(PEOPLE.marina, 'CalculateSuggestedMacroTargets', { ...lose, targetWeightKg: '68', heightCm: '165' })).body).toMatchObject({ suggested: { kcal: 1800 } });
  });

  it('[RF-ALI-MACRO-010] C09 Dependente', async () => {
    const h = await makeHarness();
    const r = await h.get(PEOPLE.guilherme, 'CalculateSuggestedMacroTargets', { memberId: MEMBERS.lia, goal: 'maintain', activityLevel: 'light', restingKcal: '1200' });
    expect(r.status).toBe(422);
    expect(r.body.code).toBe('no-suggestion-for-dependents');
  });

  it('alvo incompatível com o objetivo (RN-ALI-MACRO-014)', async () => {
    const h = await makeHarness();
    for (const e of [marinaProfile(), weight('E1', 72, '2026-12-05')]) await h.container.project(e);
    expect((await h.get(PEOPLE.marina, 'CalculateSuggestedMacroTargets', { ...lose, targetWeightKg: '75' })).body).toMatchObject({ problem: 'target-not-below-current' });
  });

  it('a cópia da Saúde: o último peso vale, a exclusão volta ao anterior e quem sai leva a cópia (DEC-744)', async () => {
    const h = await makeHarness();
    for (const e of [weight('E1', 72, '2026-12-05'), weight('E2', 71, '2026-12-07')]) await h.container.project(e);
    const prefill = async () => ((await h.get(PEOPLE.marina, 'CalculateSuggestedMacroTargets', { memberId: MEMBERS.marina })).body as { prefill: { currentWeightKg: number | null } }).prefill.currentWeightKg;
    expect(await prefill()).toBe(71);
    await h.container.project(health('ProgressEntryDeleted', { entryId: 'E2', memberId: MEMBERS.marina }, '2026-12-08T09:00:00.000Z'));
    expect(await prefill()).toBe(72);
    // An older redelivery of the deleted entry does not bring it back.
    await h.container.project(weight('E2', 71, '2026-12-07'));
    expect(await prefill()).toBe(72);
    await h.container.project({ ...health('MemberLeft', { memberId: MEMBERS.marina }, '2026-12-08T10:00:00.000Z'), type: 'mfp.family.MemberLeft.v1' });
    expect(await h.views.getHealth(FAMILY, MEMBERS.marina)).toBeUndefined();
  });
});

describe('RF-ALI-MACRO-012 Avisar quando a meta sugerida ficou antiga', () => {
  it('[RF-ALI-MACRO-012] C01 Peso mudou', async () => {
    const h = await makeHarness();
    for (const e of [weight('E1', 72, '2026-12-05'), weightGoal('G1', 68)]) await h.container.project(e);
    // Saved on 7 December with the 72 kg of then.
    await seedTargets(h.views, MEMBERS.marina, { kcal: 1800, proteinG: 113, carbsG: 203, fatG: 60, mode: 'percent', percent: { carbs: 45, protein: 25, fat: 30 }, origin: 'suggested' });
    const before = await h.get(PEOPLE.marina, 'GetMemberMacroTargets', { memberId: MEMBERS.marina });
    expect(before.body).toMatchObject({ staleSuggestion: false, suggestionWeightKg: 72, currentWeightKg: 72 });
    await h.container.project(weight('E2', 70, '2026-12-08'));
    const after = await h.get(PEOPLE.marina, 'GetMemberMacroTargets', { memberId: MEMBERS.marina });
    expect(after.body).toMatchObject({ staleSuggestion: true, suggestionWeightKg: 72, currentWeightKg: 70, weightGoalTargetKg: 68, targets: { kcal: 1800 } });
  });

  it('[RF-ALI-MACRO-012] C02 Meta manual', async () => {
    const h = await makeHarness();
    for (const e of [weight('E1', 72, '2026-12-05'), weight('E2', 60, '2026-12-08')]) await h.container.project(e);
    await seedTargets(h.views, MEMBERS.guilherme, { kcal: 2200, proteinG: 138, carbsG: 248, fatG: 73, mode: 'grams', percent: null, origin: 'manual' });
    expect((await h.get(PEOPLE.guilherme, 'GetMemberMacroTargets', { memberId: MEMBERS.guilherme })).body).toMatchObject({ staleSuggestion: false, suggestionWeightKg: null });
  });
});
