import { describe, expect, it } from 'vitest';
import { makeAdmin } from './admin-helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const setup = async () => {
  const h = await makeHarness();
  const { familyId } = await h.familyWithMembers();
  const invite = await h.ok<{ url: string; inviteId: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
  return { h, familyId, invite, target: { familyId, inviteId: invite.inviteId }, inviteToken: h.tokenOf(invite.url), admin: makeAdmin(h) };
};

describe('[RF-BKO-ACAO-004] cancel a pending invite', () => {
  it('[RF-BKO-ACAO-004] C01 Cancelar: the invited person leaves the pending ones and the link no longer works', async () => {
    const { h, familyId, invite, target, inviteToken, admin } = await setup();
    const { preview, done } = await admin.act('AdminRevokeInvite', target);
    expect(preview.body.result).toMatchObject({ target: { type: 'member', id: invite.memberId, label: 'Pedro' }, recentPasskeyRequired: false });
    expect(done.status).toBe(200);
    expect(h.member(familyId, invite.memberId)).toBeUndefined();
    expect(h.eventTypes().at(-1)).toBe('InviteRevoked');
    expect(await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken })).toMatchObject({ body: { code: 'invite-unavailable' } });
    expect(admin.trail.records.at(-1)).toMatchObject({ operation: 'AdminRevokeInvite', familyId, result: 'done', changes: [{ field: 'invite', before: 'pending', after: 'revoked' }, { field: 'inviteId', before: null, after: target.inviteId }] });
  });

  it('[RF-BKO-ACAO-004] C02 Convite já aceito: is refused with a code of its own, and who accepted stays', async () => {
    const { h, familyId, invite, target, inviteToken, admin } = await setup();
    await h.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken });
    expect((await admin.act('AdminRevokeInvite', target)).done).toMatchObject({ status: 409, body: { code: 'invite-already-used' } });
    expect(h.member(familyId, invite.memberId)).toMatchObject({ status: 'active' });
  });

  it('[RF-BKO-ACAO-004] refuses an invite cancelled before and one that does not exist', async () => {
    const { familyId, target, admin } = await setup();
    await admin.act('AdminRevokeInvite', target);
    expect((await admin.act('AdminRevokeInvite', target)).done).toMatchObject({ status: 409, body: { code: 'invite-not-revocable' } });
    expect((await admin.act('AdminRevokeInvite', { familyId, inviteId: 'I-NONE' })).done).toMatchObject({ status: 404, body: { code: 'invite-not-found' } });
  });
});
