// What the timeline of the backoffice reads of the events of this service (RN-BKO-VISAO-006).
import { describe, expect, it } from 'vitest';
import { grams } from './diary-helpers.ts';
import { BOLO, FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { setTargets } from './menu-helpers.ts';

describe('[RF-BKO-VISAO-006] events of the food service for the timeline', () => {
  it('C01 say what happened, when, in which family and who did it', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'CreateFood', BOLO);
    expect(h.store.outbox).toMatchObject([
      { type: 'mfp.nutrition.FoodCreated.v1', time: expect.stringMatching(/Z$/), familyid: FAMILY, actortype: 'user', actorid: PEOPLE.guilherme.userId },
    ]);
  });

  it('C04 say that the targets of a member changed, without the numbers', async () => {
    const h = await makeHarness();
    await setTargets(h, MEMBERS.guilherme, grams(137, 211, 73));
    const event = h.store.outbox.find((e) => e.type.includes('MacroTargetsSet'));
    expect(event).toMatchObject({ actorid: PEOPLE.guilherme.userId, data: { memberId: MEMBERS.guilherme } });
    expect(JSON.stringify(event)).not.toMatch(/proteinG|carbsG|fatG|\b(137|211|73)\b/);
  });

  it('C03 carry the name the filter goes by, and the member it is about', async () => {
    const h = await makeHarness();
    await setTargets(h, MEMBERS.guilherme, grams(137, 211, 73));
    await h.ok(PEOPLE.guilherme, 'CreateFood', BOLO);
    expect(h.store.outbox.map(({ type, data }) => [type.split('.').slice(1, 3), (data as { memberId?: string }).memberId])).toEqual([
      [['nutrition', 'MacroTargetsSet'], MEMBERS.guilherme],
      [['nutrition', 'FoodCreated'], undefined],
    ]);
  });
});

it('an event of the MCP server of the members says so, and with which AI client (ADR-0084 §8)', async () => {
  const h = await makeHarness();
  const actor = JSON.stringify({ userId: PEOPLE.guilherme.userId, memberships: { [FAMILY]: 'admin' }, mcpClient: 'Claude' });
  expect((await h.send(PEOPLE.guilherme, 'CreateFood', BOLO, { 'x-dev-actor': actor })).status).toBe(200);
  await h.ok(PEOPLE.guilherme, 'CreateFood', { ...BOLO, name: 'Bolo de fubá' });
  const [byMcp, byApp] = h.store.outbox;
  expect(byMcp).toMatchObject({ actortype: 'user', actorid: PEOPLE.guilherme.userId, actorvia: 'mcp', actorclient: 'Claude' });
  expect(byApp).not.toHaveProperty('actorvia');
});
