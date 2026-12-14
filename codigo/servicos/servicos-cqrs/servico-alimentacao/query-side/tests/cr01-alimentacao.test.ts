// cr01 ALI-011 (DEC-338): foods and recipes are authorized on the family directory, as the rest of the service.
import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, exampleDirectory, makeHarness } from './helpers.ts';

describe('cr01 ALI-011: catalog and recipes read the directory, not the token', () => {
  it('a member removed from the family stops reading at once, even with a token that still says member', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.marina, 'SearchFoods', {})).status).toBe(200);
    const stored = await h.views.getDirectory(FAMILY);
    const directory = exampleDirectory();
    await h.views.putDirectory({ ...directory, members: directory.members.filter((m) => m.memberId !== MEMBERS.marina) }, stored!.version);
    for (const name of ['SearchFoods', 'SearchRecipes']) {
      const reply = await h.get(PEOPLE.marina, name, {});
      expect(reply.status).toBe(403);
      expect(reply.body.code).toBe('not-a-family-member');
    }
    expect((await h.get(PEOPLE.marina, 'GetFood', { foodId: 'x' })).status).toBe(403);
    expect((await h.get(PEOPLE.marina, 'GetRecipe', { recipeId: 'x' })).status).toBe(403);
    expect((await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode: '0000000000000' })).status).toBe(403);
  });

  it('an adult who became a dependent cannot create from an unknown barcode, whatever the token says', async () => {
    const h = await makeHarness();
    const stored = await h.views.getDirectory(FAMILY);
    const directory = exampleDirectory();
    await h.views.putDirectory({ ...directory, members: directory.members.map((m) => (m.memberId === MEMBERS.marina ? { ...m, kind: 'dependent' as const } : m)) }, stored!.version);
    expect((await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode: '0000000000000' })).body).toEqual({ foodId: null, canCreate: false });
  });
});
