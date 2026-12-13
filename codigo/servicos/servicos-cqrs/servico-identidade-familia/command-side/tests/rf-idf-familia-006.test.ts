import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-FAMILIA-006 Remover membro adulto', () => {
  it('[RF-IDF-FAMILIA-006] Remover adulto ativo', async () => {
    const h = await makeHarness();
    const { familyId, marinaId } = await h.familyWithMembers();
    await h.ok(PEOPLE.guilherme, 'RemoveMember', { familyId, memberId: marinaId });
    expect(h.member(familyId, marinaId)).toBeUndefined();
    expect(h.repo.users.get(PEOPLE.marina.userId)?.familyId).toBeUndefined();
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.MemberRemoved.v1', data: { memberId: marinaId, kind: 'adult' } });
    // Marina loses access on the next request, on any device.
    const next = await h.send(PEOPLE.marina, 'RenameFamily', { familyId, name: 'x' });
    expect(next.status).toBe(403);
    expect(next.body.code).toBe('not-a-family-member');
  });

  it('[RF-IDF-FAMILIA-006] Não remove a si mesmo', async () => {
    const h = await makeHarness();
    const { familyId, guilhermeId } = await h.familyWithMembers();
    const refused = await h.send(PEOPLE.guilherme, 'RemoveMember', { familyId, memberId: guilhermeId });
    expect(refused.status).toBe(422);
    expect(refused.body.code).toBe('cannot-remove-self');
  });

  it('[RF-IDF-FAMILIA-006] Remover administrador mantendo ao menos um (decidido em 2026-12-07, PQ-024)', async () => {
    const h = await makeHarness();
    const { familyId, marinaId, guilhermeId } = await h.familyWithMembers();
    await h.ok(PEOPLE.guilherme, 'ChangeMemberRole', { familyId, memberId: marinaId, role: 'admin' });
    await h.ok(PEOPLE.marina, 'RemoveMember', { familyId, memberId: guilhermeId });
    expect(h.member(familyId, guilhermeId)).toBeUndefined();
    expect(h.member(familyId, marinaId)?.role).toBe('admin');
  });

  it('[RF-IDF-FAMILIA-006] Membro pendente', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ memberId: string; inviteId: string; url: string }>(PEOPLE.guilherme, 'CreateInvite', {
      familyId,
      invitedName: 'Pedro',
    });
    await h.ok(PEOPLE.guilherme, 'RemoveMember', { familyId, memberId: invite.memberId });
    // Same as cancelling the invite (RF-IDF-CONVITE-007): link unavailable and the pending member gone.
    expect(h.member(familyId, invite.memberId)).toBeUndefined();
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.InviteRevoked.v1', data: { inviteId: invite.inviteId } });
    const accept = await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(accept.body.code).toBe('invite-unavailable');
  });

  it('[RF-IDF-FAMILIA-006] member without the admin role does not remove', async () => {
    const h = await makeHarness();
    const { familyId, guilhermeId } = await h.familyWithMembers();
    const refused = await h.send(PEOPLE.marina, 'RemoveMember', { familyId, memberId: guilhermeId });
    expect(refused.status).toBe(403);
  });
});
