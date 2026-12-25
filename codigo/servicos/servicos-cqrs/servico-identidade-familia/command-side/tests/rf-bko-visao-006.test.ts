// What the timeline of the backoffice reads of the events of this service (RN-BKO-VISAO-006).
import { describe, expect, it } from 'vitest';
import { makeAdmin } from './admin-helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('[RF-BKO-VISAO-006] events of the family service for the timeline', () => {
  it('C01 say which person did it', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    await h.ok(PEOPLE.guilherme, 'RenameFamily', { familyId, name: 'Outra' });
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.FamilyRenamed.v1', actortype: 'user', actorid: PEOPLE.guilherme.userId });
  });

  it('C02 never say which operator it was: that is for the audit trail', async () => {
    const h = await makeHarness();
    await h.familyWithMembers();
    await makeAdmin(h).act('AdminBlockUser', { userId: PEOPLE.marina.userId });
    const event = h.repo.outbox.at(-1);
    expect(event).toMatchObject({ actortype: 'admin' });
    expect(event).not.toHaveProperty('actorid');
  });
});
