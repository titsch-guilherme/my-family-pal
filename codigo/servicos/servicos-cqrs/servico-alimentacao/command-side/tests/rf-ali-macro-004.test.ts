import { describe, expect, it } from 'vitest';
import { grams, historyOf, targetsOf } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-MACRO-004 Alterar meta de macros', () => {
  it('[RF-ALI-MACRO-004] C01 Alteração', async () => {
    const h = await makeHarness();
    const body = (p: number) => ({ familyId: FAMILY, memberId: MEMBERS.guilherme, targets: grams(p, 300, 70) });
    await h.ok(PEOPLE.guilherme, 'SetMemberMacroTargets', body(160));
    await h.ok(PEOPLE.guilherme, 'SetMemberMacroTargets', body(170));
    expect(targetsOf(h, MEMBERS.guilherme)).toMatchObject({ proteinG: 170 });
    expect(h.store.records.get(`${FAMILY}#targets#${MEMBERS.guilherme}`)?.version).toBe(2);
    expect(historyOf(h, MEMBERS.guilherme)).toHaveLength(2);
  });
});
