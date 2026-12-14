import { describe, expect, it } from 'vitest';
import { restrictionsOf } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const set = (diet: string | null, restrictions: string[] = [], memberId: string = MEMBERS.marina) => ({ familyId: FAMILY, memberId, diet, restrictions });

describe('RF-ALI-RESTRICAO-001 Definir a dieta do membro', () => {
  it('[RF-ALI-RESTRICAO-001] C01 Escolher uma dieta', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'SetDietaryRestrictions', set('vegetarian'));
    expect(restrictionsOf(h, MEMBERS.marina)).toMatchObject({ diet: 'vegetarian', restrictions: [], excludedAllergens: [], changedBy: MEMBERS.marina });
    expect(h.eventTypes()).toEqual(['DietaryRestrictionsSet']);
    expect((await h.send(PEOPLE.marina, 'SetDietaryRestrictions', set('carnivore'))).body.code).toBe('unknown-diet');
  });

  it('[RF-ALI-RESTRICAO-001] C02 Uma dieta por vez', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'SetDietaryRestrictions', set('vegetarian'));
    await h.ok(PEOPLE.marina, 'SetDietaryRestrictions', set('vegan'));
    expect(restrictionsOf(h, MEMBERS.marina)).toMatchObject({ diet: 'vegan', version: 2 });
  });

  it('[RF-ALI-RESTRICAO-001] C03 Sem dieta', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'SetDietaryRestrictions', set('vegan'));
    await h.ok(PEOPLE.marina, 'SetDietaryRestrictions', set(null));
    expect(restrictionsOf(h, MEMBERS.marina)).toMatchObject({ diet: null });
  });
});
