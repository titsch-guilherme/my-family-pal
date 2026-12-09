import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-CONVITE-007 Cancelar convite', () => {
  it('[RF-IDF-CONVITE-007] Cancelar convite', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ inviteId: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    const byMember = await h.send(PEOPLE.marina, 'RevokeInvite', { familyId, inviteId: invite.inviteId });
    expect(byMember.status).toBe(403);
    await h.ok(PEOPLE.guilherme, 'RevokeInvite', { familyId, inviteId: invite.inviteId });
    expect(h.member(familyId, invite.memberId)).toBeUndefined();
    expect(h.repo.outbox.at(-1)).toMatchObject({
      type: 'mfp.family.InviteRevoked.v1',
      data: { inviteId: invite.inviteId, type: 'join', targetMemberId: invite.memberId },
    });
    const twice = await h.send(PEOPLE.guilherme, 'RevokeInvite', { familyId, inviteId: invite.inviteId });
    expect(twice.body.code).toBe('invite-not-revocable');
  });

  it('[RF-IDF-CONVITE-007] Link cancelado aberto depois', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ inviteId: string; url: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    await h.ok(PEOPLE.guilherme, 'RevokeInvite', { familyId, inviteId: invite.inviteId });
    const opened = await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(opened.body.code).toBe('invite-unavailable');
  });
});
