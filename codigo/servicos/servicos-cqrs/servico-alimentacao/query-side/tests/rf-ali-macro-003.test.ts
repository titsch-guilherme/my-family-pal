import { describe, expect, it } from 'vitest';
import { grams, seedTargets } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-MACRO-003 Ver meta de macros', () => {
  it('[RF-ALI-MACRO-003] C01 Ver a própria meta', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.marina, grams(100, 200, 60));
    const r = await h.get(PEOPLE.marina, 'GetMemberMacroTargets', { memberId: MEMBERS.marina });
    expect(r.body).toEqual({ targets: { kcal: null, proteinG: 100, carbsG: 200, fatG: 60, mode: 'grams', percent: null, origin: 'manual' }, staleSuggestion: false, suggestionWeightKg: null, currentWeightKg: null, weightGoalTargetKg: null });
  });

  it('[RF-ALI-MACRO-003] C02 Sem meta', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.marina, 'GetMemberMacroTargets', { memberId: MEMBERS.marina })).body).toEqual({ targets: null, staleSuggestion: false, suggestionWeightKg: null, currentWeightKg: null, weightGoalTargetKg: null });
    await seedTargets(h.views, MEMBERS.marina, null, 2);
    expect((await h.get(PEOPLE.marina, 'GetMemberMacroTargets', { memberId: MEMBERS.marina })).body).toMatchObject({ targets: null });
  });
});
