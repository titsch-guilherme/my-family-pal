import { describe, expect, it } from 'vitest';
import { grams, seedTargets, seedVersion } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-MACRO-008 Histórico de alterações da meta', () => {
  it('[RF-ALI-MACRO-008] C01 Histórico', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.marina, grams(110, null, null), 3);
    await seedVersion(h.views, MEMBERS.marina, grams(100, null, null), '2026-12-01T10:00:00.000Z', MEMBERS.marina);
    await seedVersion(h.views, MEMBERS.marina, null, '2026-12-03T10:00:00.000Z', MEMBERS.marina);
    await seedVersion(h.views, MEMBERS.marina, grams(110, null, null), '2026-12-05T10:00:00.000Z', MEMBERS.guilherme);
    const r = await h.get<{ history: Array<{ targets: { proteinG: number }; changedBy: string; changedAt: string }> }>(PEOPLE.marina, 'GetMemberMacroTargets', {
      memberId: MEMBERS.marina,
      includeHistory: 'true',
    });
    expect(r.body.history.map((v) => [v.changedAt.slice(0, 10), v.targets.proteinG, v.changedBy])).toEqual([
      ['2026-12-05', 110, MEMBERS.guilherme],
      ['2026-12-01', 100, MEMBERS.marina],
    ]);
  });
});
