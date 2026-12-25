// Recipes of a family for the operators (RF-BKO-API-004): the family's own queries.
import AdminGetRecipe from '@mfp/contracts/nutrition/admin/queries/AdminGetRecipe.v1.json' with { type: 'json' };
import AdminSearchRecipes from '@mfp/contracts/nutrition/admin/queries/AdminSearchRecipes.v1.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';
import { REASON, makeAdminHarness } from './admin-helpers.ts';
import { FAMILY, PEOPLE } from './helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

const setup = async () => {
  const h = await makeAdminHarness();
  await seedRecipes(h.views, recipe({ recipeId: 'R-TEAM', name: 'Arroz integral', createdBy: 'mfp-team' }), recipe({ recipeId: 'R-MARINA' }));
  return h;
};

describe('management queries of the recipes of a family', () => {
  it('[RF-BKO-API-004] C02 Criar receita em nome da equipe: the family sees the team as the author', async () => {
    const { get } = await setup();
    expect((await get(PEOPLE.marina, 'GetRecipe', { recipeId: 'R-TEAM' })).body).toMatchObject({ name: 'Arroz integral', createdBy: 'Equipe My Family Pal' });
    expect((await get(PEOPLE.marina, 'GetRecipe', { recipeId: 'R-MARINA' })).body).toMatchObject({ createdBy: 'M-MARINA' });
  });

  it('[RF-BKO-API-004] answers what the app answers, and records who looked and why', async () => {
    const { get, ask, trail } = await setup();
    for (const [mirror, name, params] of [[AdminGetRecipe, 'GetRecipe', { recipeId: 'R-MARINA' }], [AdminSearchRecipes, 'SearchRecipes', { text: 'frango' }]] as const) {
      const { status, body } = await ask(mirror, params as unknown as Record<string, string>);
      expect(status, JSON.stringify(body)).toBe(200);
      expect(body).toEqual((await get(PEOPLE.marina, name, params as unknown as Record<string, string>)).body);
      expect(trail.records.at(-1)).toMatchObject({ operation: mirror.title, operatorId: 'leo', target: { type: 'family', id: FAMILY }, familyId: FAMILY, reason: REASON, result: 'done' });
    }
  });

  it('waits for the version of a command the operator just ran', async () => {
    const { ask } = await setup();
    expect(await ask(AdminGetRecipe, { recipeId: 'R-MARINA', minVersion: '2' })).toMatchObject({ status: 409, body: { code: 'projection-behind' } });
    expect(await ask(AdminSearchRecipes, { versions: 'recipe/R-MARINA:2' })).toMatchObject({ status: 409, body: { code: 'projection-behind' } });
  });

  it('refuses without a reason, for the catalog curator, and for a family that does not exist', async () => {
    const { ask } = await setup();
    expect((await ask(AdminGetRecipe, { recipeId: 'R-MARINA' }, { reason: null })).status).toBe(400);
    expect((await ask(AdminSearchRecipes, {}, { as: 'caio' })).status).toBe(403);
    expect(await ask(AdminSearchRecipes, { familyId: 'no-such-family' })).toMatchObject({ status: 404, body: { code: 'family-not-found' } });
    expect(await ask(AdminGetRecipe, { recipeId: 'nope' })).toMatchObject({ status: 404, body: { code: 'recipe-not-found' } });
  });
});
