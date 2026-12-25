// The foods of a family for the operators (RF-BKO-API-005): the family's own queries.
import AdminGetFood from '@mfp/contracts/nutrition/admin/queries/AdminGetFood.v1.json' with { type: 'json' };
import AdminSearchFoods from '@mfp/contracts/nutrition/admin/queries/AdminSearchFoods.v1.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';
import { REASON, makeAdminHarness } from './admin-helpers.ts';
import { FAMILY, PEOPLE, familyFood } from './helpers.ts';

const setup = async () => {
  const h = await makeAdminHarness();
  await h.views.putFamilyFoodIfNewer(familyFood());
  await h.views.putFamilyFoodIfNewer(familyFood({ foodId: 'F-TEAM', name: 'Pão da equipe', createdBy: 'mfp-team' }));
  return h;
};

describe('management queries of the foods of a family', () => {
  it('[RF-BKO-API-005] answers what the app answers, base items included, and records who looked and why', async () => {
    const { get, ask, trail } = await setup();
    const params: Record<string, string> = { text: 'arroz' };
    const search = await ask(AdminSearchFoods, params);
    expect(search.status, JSON.stringify(search.body)).toBe(200);
    expect(search.body.items.length).toBeGreaterThan(0);
    expect(search.body).toEqual((await get(PEOPLE.marina, 'SearchFoods', params)).body);
    for (const foodId of ['F-TEAM', search.body.items[0].foodId as string]) {
      const { status, body } = await ask(AdminGetFood, { foodId });
      expect(status, JSON.stringify(body)).toBe(200);
      expect(body).toEqual((await get(PEOPLE.marina, 'GetFood', { foodId })).body);
    }
    expect(trail.records.at(-1)).toMatchObject({ operation: 'AdminGetFood', operatorId: 'leo', familyId: FAMILY, reason: REASON, result: 'done' });
  });

  it('shows the team as the author, to the family too', async () => {
    const { get } = await setup();
    expect((await get(PEOPLE.marina, 'GetFood', { foodId: 'F-TEAM' })).body).toMatchObject({ createdBy: 'Equipe My Family Pal' });
  });

  it('waits for a version, and refuses the curator and an unknown family', async () => {
    const { ask } = await setup();
    expect(await ask(AdminGetFood, { foodId: 'F-TEAM', minVersion: '2' })).toMatchObject({ status: 409, body: { code: 'projection-behind' } });
    expect((await ask(AdminSearchFoods, { text: 'pao' }, { as: 'caio' })).status).toBe(403);
    expect(await ask(AdminSearchFoods, { text: 'pao', familyId: 'nope' })).toMatchObject({ status: 404, body: { code: 'family-not-found' } });
  });
});
