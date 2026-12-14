import { describe, expect, it } from 'vitest';
import { restrictionsOf } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const lia = { familyId: FAMILY, memberId: MEMBERS.lia, restrictions: ['allergy-peanut'] };

describe('RF-ALI-RESTRICAO-003 Restrições de um dependente', () => {
  it('[RF-ALI-RESTRICAO-003] C01 Responsável define', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'SetDietaryRestrictions', lia);
    expect(restrictionsOf(h, MEMBERS.lia)).toMatchObject({ restrictions: ['allergy-peanut'], changedBy: MEMBERS.guilherme });
  });

  it('[RF-ALI-RESTRICAO-003] C02 Outro adulto da família', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'SetDietaryRestrictions', lia);
    expect(restrictionsOf(h, MEMBERS.lia)).toMatchObject({ changedBy: MEMBERS.marina });
    const outsider = await h.send(PEOPLE.outsider, 'SetDietaryRestrictions', lia);
    expect(outsider.status).toBe(403);
  });
});
