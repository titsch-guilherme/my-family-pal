import { describe, expect, it } from 'vitest';
import { TODAY, entry, seedEntries, seedRestrictions } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-RESTRICAO-003 Restrições de um dependente', () => {
  it('[RF-ALI-RESTRICAO-003] C01 Responsável define', async () => {
    const h = await makeHarness();
    await seedRestrictions(h.views, MEMBERS.lia, ['allergy-peanut'], ['peanut']);
    expect((await h.get(PEOPLE.guilherme, 'GetDietaryRestrictions', { memberId: MEMBERS.lia })).body).toMatchObject({ restrictions: ['allergy-peanut'], excludedAllergens: ['peanut'] });
    // O diário da Lia avisa nos registros com amendoim (RN-ALI-DIARIO-012), com a restrição atual.
    await seedEntries(h.views, entry({ memberId: MEMBERS.lia, allergens: ['peanut', 'milk'] }));
    const day = await h.get<{ entries: Array<{ warnings: string[] }> }>(PEOPLE.guilherme, 'GetFoodDiary', { memberId: MEMBERS.lia, date: TODAY });
    expect(day.body.entries[0]?.warnings).toEqual(['allergen:peanut']);
  });

  it('[RF-ALI-RESTRICAO-003] C02 Outro adulto da família', async () => {
    const h = await makeHarness();
    await seedRestrictions(h.views, MEMBERS.lia, ['allergy-peanut'], ['peanut']);
    expect((await h.get(PEOPLE.marina, 'GetDietaryRestrictions', { memberId: MEMBERS.lia })).status).toBe(200);
    expect((await h.get(PEOPLE.lia, 'GetDietaryRestrictions', { memberId: MEMBERS.marina })).status).toBe(403);
  });
});
