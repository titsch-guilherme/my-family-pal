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
});
