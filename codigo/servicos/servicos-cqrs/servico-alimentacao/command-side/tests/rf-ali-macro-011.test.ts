import { describe, expect, it } from 'vitest';
import { targetsOf } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-MACRO-011 Restaurar a distribuição padrão', () => {
  it('[RF-ALI-MACRO-011] C01 Restaurar', async () => {
    const h = await makeHarness();
    const body = (percent: object, origin: string) => ({ familyId: FAMILY, memberId: MEMBERS.marina, targets: { kcal: 2000, proteinG: null, carbsG: null, fatG: null, mode: 'percent', percent, origin } });
    await h.ok(PEOPLE.marina, 'SetMemberMacroTargets', body({ carbs: 40, protein: 30, fat: 30 }, 'manual'));
    // A tela manda a distribuição padrão (50/20/30) com a origem `default_split`.
    await h.ok(PEOPLE.marina, 'SetMemberMacroTargets', body({ carbs: 50, protein: 20, fat: 30 }, 'default_split'));
    expect(targetsOf(h, MEMBERS.marina)).toMatchObject({ percent: { carbs: 50, protein: 20, fat: 30 }, origin: 'default_split' });
    expect(h.store.outbox.at(-1)).toMatchObject({ data: { origin: 'default_split' } });
  });
});
