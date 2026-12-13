import { describe, expect, it } from 'vitest';
import { grams, targetsOf } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const set = (targets: object, memberId: string = MEMBERS.guilherme) => ({ familyId: FAMILY, memberId, targets });

describe('RF-ALI-MACRO-001 Definir a própria meta de macros', () => {
  it('[RF-ALI-MACRO-001] C01 Meta completa', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'SetMemberMacroTargets', set(grams(160, 300, 70)));
    // As calorias são derivadas na leitura (160×4 + 300×4 + 70×9 = 2.470), nunca guardadas no modo gramas.
    expect(targetsOf(h, MEMBERS.guilherme)).toEqual({ kcal: null, proteinG: 160, carbsG: 300, fatG: 70, mode: 'grams', percent: null, origin: 'manual' });
    expect(h.store.outbox[0]).toMatchObject({ type: 'mfp.nutrition.MacroTargetsSet.v1', data: { memberId: MEMBERS.guilherme, origin: 'manual' } });
  });

  it('[RF-ALI-MACRO-001] C02 Meta parcial', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'SetMemberMacroTargets', set(grams(160)));
    expect(targetsOf(h, MEMBERS.guilherme)).toMatchObject({ proteinG: 160, carbsG: null, fatG: null });
  });

  it('[RF-ALI-MACRO-001] C03 Valor inválido', async () => {
    const h = await makeHarness();
    expect((await h.send(PEOPLE.guilherme, 'SetMemberMacroTargets', set(grams(-1)))).status).toBe(400);
    const blank = await h.send(PEOPLE.guilherme, 'SetMemberMacroTargets', set(grams(null)));
    expect(blank.status).toBe(422);
    expect(blank.body.code).toBe('macro-required');
    expect(targetsOf(h, MEMBERS.guilherme)).toBeUndefined();
  });
});
