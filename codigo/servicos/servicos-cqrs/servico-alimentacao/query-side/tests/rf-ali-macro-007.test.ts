import { describe, expect, it } from 'vitest';
import { grams, seedTargets } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-MACRO-007 Visibilidade da meta entre membros', () => {
  it('[RF-ALI-MACRO-007] C01 Adulto vê a meta de outro adulto', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.marina, grams(100, 200, 60));
    expect((await h.get(PEOPLE.guilherme, 'GetMemberMacroTargets', { memberId: MEMBERS.marina })).body).toMatchObject({ targets: { proteinG: 100 } });
  });

  it('[RF-ALI-MACRO-007] C02 Dependente', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.lia, grams(30, null, null));
    expect((await h.get(PEOPLE.guilherme, 'GetMemberMacroTargets', { memberId: MEMBERS.lia })).body).toMatchObject({ targets: { proteinG: 30 } });
    expect((await h.get(PEOPLE.marina, 'GetMemberMacroTargets', { memberId: MEMBERS.lia })).body).toMatchObject({ targets: { proteinG: 30 } });
    expect((await h.get(PEOPLE.lia, 'GetMemberMacroTargets', { memberId: MEMBERS.marina })).status).toBe(403);
  });
});
