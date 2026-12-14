import { describe, expect, it } from 'vitest';
import { grams, historyOf, targetsOf } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-MACRO-005 Remover meta de macros', () => {
  it('[RF-ALI-MACRO-005] C01 Remoção', async () => {
    const h = await makeHarness();
    const ref = { familyId: FAMILY, memberId: MEMBERS.marina };
    await h.ok(PEOPLE.marina, 'SetMemberMacroTargets', { ...ref, targets: grams(120, 200, 60) });
    await h.ok(PEOPLE.marina, 'DeleteMemberMacroTargets', ref);
    expect(targetsOf(h, MEMBERS.marina)).toBeNull();
    expect(h.store.records.get(`${FAMILY}#targets#${MEMBERS.marina}`)?.version).toBe(2);
    expect(historyOf(h, MEMBERS.marina).map((v) => v.targets)).toEqual([expect.objectContaining({ proteinG: 120 }), null]);
    expect(h.eventTypes()).toEqual(['MacroTargetsSet', 'MacroTargetsDeleted']);
    const again = await h.send(PEOPLE.marina, 'DeleteMemberMacroTargets', ref);
    expect(again.status).toBe(404);
  });
});
