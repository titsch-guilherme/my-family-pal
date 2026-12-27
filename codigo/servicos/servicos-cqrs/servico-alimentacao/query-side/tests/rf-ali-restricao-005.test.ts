import { describe, expect, it } from 'vitest';
import { seedRestrictions } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, familyFood, makeHarness } from './helpers.ts';

// The screen writes the warning (DEC-115); the service answers what it is made of: the allergens of the food and the
// ones the member excludes.
const read = async (allergens: string[]) => {
  const h = await makeHarness([familyFood({ foodId: 'F-FOOD', name: 'Iogurte natural integral', allergens })]);
  await seedRestrictions(h.views, MEMBERS.guilherme, ['lactose-intolerance'], ['milk']);
  const food = (await h.get<{ allergens: string[] }>(PEOPLE.guilherme, 'GetFood', { foodId: 'F-FOOD' })).body;
  const member = (await h.get<{ restrictions: string[]; excludedAllergens: string[] }>(PEOPLE.guilherme, 'GetDietaryRestrictions', { memberId: MEMBERS.guilherme })).body;
  return { food, member, conflicts: food.allergens.filter((a) => member.excludedAllergens.includes(a)) };
};

describe('RF-ALI-RESTRICAO-005 Avisos de restrição no alimento', () => {
  it('[RF-ALI-RESTRICAO-005] C01 Detalhe do alimento', async () => {
    const { member, conflicts } = await read(['milk']);
    expect(member.restrictions).toEqual(['lactose-intolerance']);
    expect(conflicts).toEqual(['milk']);
  });

  it('[RF-ALI-RESTRICAO-005] C03 Alimento sem informação', async () => {
    const { food, conflicts } = await read([]);
    expect(food.allergens).toEqual([]);
    expect(conflicts).toEqual([]);
  });
});
