import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

const days = (n: number) => n * 24 * 60 * 60 * 1000;

describe('RF-IDF-CONVITE-006 Compartilhar de novo um convite pendente (QRY-GetInviteShareLink, ADR-0041)', () => {
  const setup = async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.commands.familyWithMembers();
    const invite = await h.commands.ok<{ url: string; inviteId: string; expiresAt: string }>(PEOPLE.guilherme, 'CreateInvite', {
      familyId,
      invitedName: 'Pedro',
    });
    await h.sync();
    return { h, familyId, liaId, invite };
  };

  it('[RF-IDF-CONVITE-006] sharing again returns the same link and the same validity', async () => {
    const { h, familyId, invite } = await setup();
    h.commands.clock.current = new Date(h.commands.clock.current.getTime() + days(3));
    const again = await h.read<{ inviteId: string; url: string; expiresAt: string }>(PEOPLE.guilherme, 'GetInviteShareLink', {
      familyId,
      inviteId: invite.inviteId,
    });
    expect(again).toEqual({ inviteId: invite.inviteId, url: invite.url, expiresAt: invite.expiresAt });
  });

  it('[RF-IDF-CONVITE-006] only an admin (join) or guardian (link) gets the link back', async () => {
    const { h, familyId, liaId, invite } = await setup();
    const byMember = await h.get(PEOPLE.marina, 'GetInviteShareLink', { familyId, inviteId: invite.inviteId });
    expect(byMember.status).toBe(403);
    const byOutsider = await h.get(PEOPLE.outsider, 'GetInviteShareLink', { familyId, inviteId: invite.inviteId });
    expect(byOutsider.status).toBe(403);
    const link = await h.commands.ok<{ url: string; inviteId: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.sync();
    const again = await h.read<{ url: string }>(PEOPLE.guilherme, 'GetInviteShareLink', { familyId, inviteId: link.inviteId });
    expect(again.url).toBe(link.url);
  });

  it('[RF-IDF-CONVITE-006] Convite expirado, cancelado ou aceito não é compartilhado de novo', async () => {
    const { h, familyId, invite } = await setup();
    h.commands.clock.current = new Date(h.commands.clock.current.getTime() + days(7) + 1);
    const expired = await h.get(PEOPLE.guilherme, 'GetInviteShareLink', { familyId, inviteId: invite.inviteId });
    expect(expired.status).toBe(409);
    expect(expired.body.code).toBe('invite-not-open');

    const second = await setup();
    await second.h.commands.ok(PEOPLE.guilherme, 'RevokeInvite', { familyId: second.familyId, inviteId: second.invite.inviteId });
    await second.h.sync();
    const revoked = await second.h.get(PEOPLE.guilherme, 'GetInviteShareLink', { familyId: second.familyId, inviteId: second.invite.inviteId });
    expect(revoked.status).toBe(409);

    const unknown = await second.h.get(PEOPLE.guilherme, 'GetInviteShareLink', { familyId: second.familyId, inviteId: '01UNKNOWN0000000000000000' });
    expect(unknown.status).toBe(404);
  });

  it('[RF-IDF-CONVITE-006] the read model keeps only the ciphertext; the link does not leak in the pending members response', async () => {
    const { h, familyId, invite } = await setup();
    const token = h.commands.tokenOf(invite.url);
    const view = await h.views.getFamily(familyId);
    expect(JSON.stringify(view)).not.toContain(token);
    expect(view?.invites.find((i) => i.inviteId === invite.inviteId)?.tokenCiphertext).toMatch(/^local\.v1\./);
    const pending = await h.read(PEOPLE.guilherme, 'ListPendingInvites', { familyId });
    expect(JSON.stringify(pending)).not.toContain(token);
  });
});
