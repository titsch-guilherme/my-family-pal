import { describe, expect, it } from 'vitest';
import { grams, historyOf, targetsOf } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-MACRO-006 Adulto vê e edita a meta de outro adulto (sem delegação)', () => {
  it('[RF-ALI-MACRO-006] C01 Adulto edita a meta de outro adulto', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'SetMemberMacroTargets', { familyId: FAMILY, memberId: MEMBERS.marina, targets: grams(110) });
    expect(targetsOf(h, MEMBERS.marina)).toMatchObject({ proteinG: 110 });
    expect(historyOf(h, MEMBERS.marina)[0]).toMatchObject({ changedBy: MEMBERS.guilherme });
  });
});
