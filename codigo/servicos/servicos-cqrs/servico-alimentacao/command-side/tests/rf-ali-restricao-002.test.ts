import { describe, expect, it } from 'vitest';
import { restrictionsOf } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-RESTRICAO-002 Definir alergias e intolerâncias do membro', () => {
  it('[RF-ALI-RESTRICAO-002] C01 Marcar alergias', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'SetDietaryRestrictions', { familyId: FAMILY, memberId: MEMBERS.guilherme, restrictions: ['lactose-intolerance', 'allergy-peanut', 'gluten-intolerance'] });
    // Cada restrição exclui os alérgenos do ART-RESTRICOES (RN-ALI-RESTRICAO-002).
    expect(restrictionsOf(h, MEMBERS.guilherme)).toMatchObject({
      diet: null,
      restrictions: ['lactose-intolerance', 'allergy-peanut', 'gluten-intolerance'],
      excludedAllergens: ['milk', 'peanut', 'wheat', 'gluten-cereals'],
    });
    const unknown = await h.send(PEOPLE.guilherme, 'SetDietaryRestrictions', { familyId: FAMILY, memberId: MEMBERS.guilherme, restrictions: ['allergy-kiwi'] });
    expect(unknown.body.code).toBe('unknown-restriction');
  });

  it('[RF-ALI-RESTRICAO-002] C02 Salvar só quando muda', async () => {
    const h = await makeHarness();
    const body = { familyId: FAMILY, memberId: MEMBERS.guilherme, restrictions: ['allergy-peanut', 'allergy-peanut'] };
    await h.ok(PEOPLE.guilherme, 'SetDietaryRestrictions', body);
    expect(restrictionsOf(h, MEMBERS.guilherme)).toMatchObject({ restrictions: ['allergy-peanut'] });
  });
});
