import { describe, expect, it } from 'vitest';
import { makeAdmin } from './admin-helpers.ts';
import { PEOPLE, days, makeHarness } from './helpers.ts';

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  const invite = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId: ids.familyId, invitedName: 'Pedro' });
  return { h, ids, inviteToken: h.tokenOf(invite.url), admin: makeAdmin(h) };
};

describe('[RF-BKO-ACAO-002] block and unblock a family', () => {
  it('[RF-BKO-ACAO-002] C01 Bloquear a família: every account of it loses the access, and no invite can be accepted', async () => {
    const { h, ids, inviteToken, admin } = await setup();
    const { preview, done } = await admin.act('AdminBlockFamily', { familyId: ids.familyId });
    expect(preview.body.result).toMatchObject({ target: { type: 'family', id: ids.familyId, label: 'Família de Guilherme' } });
    expect(done.status).toBe(200);
    const now = h.clock.now().toISOString();
    expect(h.family(ids.familyId)).toMatchObject({ block: { since: now, by: 'Bia', reasonCategory: 'abuse' } });
    const accounts = [PEOPLE.guilherme.userId, PEOPLE.marina.userId];
    expect([...admin.signedOut].sort()).toEqual([...accounts].sort());
    for (const userId of accounts) expect(h.repo.users.get(userId)).toMatchObject({ sessionsEndedAt: now });
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.FamilyBlocked.v1', familyid: ids.familyId, data: { familyId: ids.familyId } });
    expect(admin.trail.records.at(-1)).toMatchObject({ target: { type: 'family', id: ids.familyId }, familyId: ids.familyId, result: 'done' });

    for (const [who, name, body] of [
      [PEOPLE.guilherme, 'RenameFamily', { familyId: ids.familyId, name: 'Casa' }],
      [PEOPLE.marina, 'LeaveFamily', { familyId: ids.familyId }],
      [PEOPLE.marina, 'UpdateMyPreferences', { firstStepsDismissed: { value: true, updatedAt: now } }],
    ] as const) {
      expect(await h.send(who, name, body), name).toMatchObject({ status: 403, body: { code: 'account-blocked' } });
    }
    expect(await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken })).toMatchObject({ body: { code: 'invite-unavailable' } });
    expect(h.repo.users.get(PEOPLE.pedro.userId)?.sessionsEndedAt).toBeUndefined();
  });

  it('[RF-BKO-ACAO-002] C02 Desbloquear a família: the members come back, except who is blocked individually, and so do the valid invites', async () => {
    const { h, ids, inviteToken, admin } = await setup();
    await admin.act('AdminBlockUser', { userId: PEOPLE.marina.userId });
    await admin.act('AdminBlockFamily', { familyId: ids.familyId });
    expect((await admin.act('AdminUnblockFamily', { familyId: ids.familyId })).done.status).toBe(200);
    await h.ok(PEOPLE.guilherme, 'RenameFamily', { familyId: ids.familyId, name: 'Casa' });
    expect(await h.send(PEOPLE.marina, 'LeaveFamily', { familyId: ids.familyId })).toMatchObject({ status: 403, body: { code: 'account-blocked' } });
    await h.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken });
  });

  it('[RF-BKO-ACAO-002] C02 an invite that expired during the block does not come back', async () => {
    const { h, ids, inviteToken, admin } = await setup();
    await admin.act('AdminBlockFamily', { familyId: ids.familyId });
    h.clock.current = new Date(h.clock.current.getTime() + days(8));
    await admin.act('AdminUnblockFamily', { familyId: ids.familyId });
    expect(await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken })).toMatchObject({ body: { code: 'invite-unavailable' } });
  });

  it('[RF-BKO-ACAO-002] refuses what is already so and a family that does not exist', async () => {
    const { ids, admin } = await setup();
    expect((await admin.act('AdminUnblockFamily', { familyId: ids.familyId })).done).toMatchObject({ status: 409, body: { code: 'not-blocked' } });
    await admin.act('AdminBlockFamily', { familyId: ids.familyId });
    expect((await admin.act('AdminBlockFamily', { familyId: ids.familyId })).done).toMatchObject({ status: 409, body: { code: 'already-blocked' } });
    expect((await admin.act('AdminBlockFamily', { familyId: 'F-NONE' })).done).toMatchObject({ status: 404, body: { code: 'family-not-found' } });
  });

  it('[RF-BKO-ACAO-002] a member who changes the family at the same moment does not undo the block', async () => {
    const { h, ids, admin } = await setup();
    h.repo.beforeNextCommit = () => {
      const family = h.family(ids.familyId)!;
      h.repo.families.set(ids.familyId, { ...family, name: 'Casa', version: family.version + 1 });
    };
    expect((await admin.act('AdminBlockFamily', { familyId: ids.familyId })).done.status).toBe(200);
    expect(h.family(ids.familyId)).toMatchObject({ name: 'Casa', block: { by: 'Bia' } });
  });
});
