import { describe, expect, it } from 'vitest';
import { seedRestrictions } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-RESTRICAO-001 Definir a dieta do membro', () => {
  it('[RF-ALI-RESTRICAO-001] C01 Escolher uma dieta', async () => {
    const h = await makeHarness();
    await seedRestrictions(h.views, MEMBERS.marina, [], [], 'vegetarian');
    expect((await h.get(PEOPLE.marina, 'GetDietaryRestrictions', { memberId: MEMBERS.marina })).body).toEqual({ diet: 'vegetarian', restrictions: [], excludedAllergens: [] });
  });

  it('[RF-ALI-RESTRICAO-001] C03 Sem dieta', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.marina, 'GetDietaryRestrictions', { memberId: MEMBERS.marina })).body).toEqual({ diet: null, restrictions: [], excludedAllergens: [] });
  });
});
