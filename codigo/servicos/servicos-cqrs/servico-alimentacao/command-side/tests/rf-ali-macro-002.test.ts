import { describe, expect, it } from 'vitest';
import { grams, historyOf, targetsOf } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const lia = (proteinG: number) => ({ familyId: FAMILY, memberId: MEMBERS.lia, targets: grams(proteinG) });

describe('RF-ALI-MACRO-002 Definir a meta de macros de um dependente', () => {
  it('[RF-ALI-MACRO-002] C01 Responsável define a meta', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'SetMemberMacroTargets', lia(30));
    expect(targetsOf(h, MEMBERS.lia)).toMatchObject({ proteinG: 30 });
  });

  it('[RF-ALI-MACRO-002] C02 Outro adulto da família', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'SetMemberMacroTargets', lia(30));
    expect(targetsOf(h, MEMBERS.lia)).toMatchObject({ proteinG: 30 });
  });

  it('[RF-ALI-MACRO-002] C03 Dependente com conta vinculada', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'SetMemberMacroTargets', lia(30));
    await h.ok(PEOPLE.lia, 'SetMemberMacroTargets', lia(35));
    expect(targetsOf(h, MEMBERS.lia)).toMatchObject({ proteinG: 35 });
    // O responsável vê a alteração com autor e data no histórico.
    expect(historyOf(h, MEMBERS.lia).map((v) => [v.targets.proteinG, v.changedBy])).toEqual([
      [30, MEMBERS.guilherme],
      [35, MEMBERS.lia],
    ]);
    const other = await h.send(PEOPLE.lia, 'SetMemberMacroTargets', { ...lia(30), memberId: MEMBERS.marina });
    expect(other.status).toBe(403);
  });
});
