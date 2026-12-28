// What the timeline of the backoffice reads of the events of this service (RN-BKO-VISAO-006). The timeline keeps only
// these fields: the values an event carries for the food service are dropped there.
import { describe, expect, it } from 'vitest';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';

describe('[RF-BKO-VISAO-006] events of the health service for the timeline', () => {
  it('C01 say what happened, when, in which family, to whom and who did it', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 78.1 });
    expect(h.lastEvent()).toMatchObject({
      type: 'mfp.health.ProgressRecorded.v1', time: expect.stringMatching(/Z$/), familyid: FAMILY, actortype: 'user', actorid: PEOPLE.guilherme.userId, data: { memberId: 'guilherme' },
    });
  });

  it('C03 carry the name the filter goes by, and the member it is about', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 78.1 });
    const { type, data } = h.lastEvent()!;
    expect([type.split('.').slice(1, 3), (data as { memberId: string }).memberId]).toEqual([['health', 'ProgressRecorded'], 'guilherme']);
  });

  it('C04 say outside the data that something was recorded, never what', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 78.1 });
    const { data: _data, ...rest } = h.lastEvent()!;
    expect(JSON.stringify(rest)).not.toMatch(/78\.1|body-weight/);
  });
});

it('an event of the MCP server of the members says so, and with which AI client (ADR-0084 §8)', async () => {
  const h = await makeHarness();
  h.headers['x-dev-actor'] = JSON.stringify({ userId: PEOPLE.guilherme.userId, memberships: { [FAMILY]: 'admin' }, mcpClient: 'Claude' });
  await h.ok(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 78.1 });
  expect(h.lastEvent()).toMatchObject({ actortype: 'user', actorid: PEOPLE.guilherme.userId, actorvia: 'mcp', actorclient: 'Claude' });
});
