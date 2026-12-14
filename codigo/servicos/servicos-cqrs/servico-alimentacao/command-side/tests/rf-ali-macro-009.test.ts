import { describe, expect, it } from 'vitest';
import { targetsOf } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const percent = (kcal: number, carbs: number, protein: number, fat: number) => ({
  familyId: FAMILY,
  memberId: MEMBERS.marina,
  targets: { kcal, proteinG: null, carbsG: null, fatG: null, mode: 'percent', percent: { carbs, protein, fat } },
});

describe('RF-ALI-MACRO-009 Definir a meta por calorias e distribuição em %', () => {
  it('[RF-ALI-MACRO-009] C01 Meta por calorias', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'SetMemberMacroTargets', percent(2000, 50, 20, 30));
    expect(targetsOf(h, MEMBERS.marina)).toEqual({ kcal: 2000, carbsG: 250, proteinG: 100, fatG: 67, mode: 'percent', percent: { carbs: 50, protein: 20, fat: 30 }, origin: 'manual' });
  });

  it('[RF-ALI-MACRO-009] C02 Soma diferente de 100%', async () => {
    const h = await makeHarness();
    const r = await h.send(PEOPLE.marina, 'SetMemberMacroTargets', percent(2000, 50, 25, 30));
    expect(r.status).toBe(422);
    expect(r.body.code).toBe('percent-not-100');
    expect((await h.send(PEOPLE.marina, 'SetMemberMacroTargets', percent(700, 50, 20, 30))).status).toBe(400);
  });

  it('[RF-ALI-MACRO-009] C03 Mudar só as calorias', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'SetMemberMacroTargets', percent(2000, 50, 20, 30));
    await h.ok(PEOPLE.marina, 'SetMemberMacroTargets', percent(1800, 50, 20, 30));
    expect(targetsOf(h, MEMBERS.marina)).toMatchObject({ kcal: 1800, carbsG: 225, proteinG: 90, fatG: 60 });
  });

  it('[RF-ALI-MACRO-009] C04 Trocar de modo', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'SetMemberMacroTargets', percent(2000, 50, 20, 30));
    await h.ok(PEOPLE.marina, 'SetMemberMacroTargets', { familyId: FAMILY, memberId: MEMBERS.marina, targets: { proteinG: 100, carbsG: 250, fatG: 67, mode: 'grams' } });
    expect(targetsOf(h, MEMBERS.marina)).toEqual({ kcal: null, proteinG: 100, carbsG: 250, fatG: 67, mode: 'grams', percent: null, origin: 'manual' });
  });
});
