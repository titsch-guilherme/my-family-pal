// What the operators do in this service stays in the trail: records are only added, each with the day it expires.
import { recordedTrail, yearsKept } from '@mfp/admin-kit/local';
import { describe, expect, it } from 'vitest';
import { makeAdminHarness } from './admin-helpers.ts';
import { FAMILY, PEOPLE } from './helpers.ts';
import { RECIPE } from './recipe-helpers.ts';

const setup = async () => {
  const { trail, writes } = recordedTrail();
  const { ok, confirm, routes } = await makeAdminHarness(undefined, trail);
  const { recipeId } = await ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', RECIPE);
  await confirm('bia', 'AdminUpdateRecipe', { familyId: FAMILY, recipeId, name: 'Outra receita' });
  return { routes, writes };
};

describe('[RF-BKO-AUDIT-003] the trail cannot be changed and expires', () => {
  it('C01 has no operation on the trail, and only adds records to it', async () => {
    const { routes, writes } = await setup();
    expect(routes).not.toMatch(/audit/i);
    expect(writes.length).toBeGreaterThan(0);
    for (const { command, condition } of writes) expect([command, condition]).toEqual(['PutCommand', 'attribute_not_exists(PK)']);
  });

  it('C02 marks each record to be deleted after 2 years', async () => {
    const { writes } = await setup();
    expect(writes.map(yearsKept)).toEqual(writes.map(() => 2));
    expect(writes.length).toBeGreaterThan(0);
  });
});
