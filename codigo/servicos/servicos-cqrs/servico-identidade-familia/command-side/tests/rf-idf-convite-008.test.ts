import { describe, expect, it } from 'vitest';
import { PEOPLE, days, makeHarness } from './helpers.ts';

describe('RF-IDF-CONVITE-008 Gerar novo convite para pendente com convite expirado', () => {
  it('[RF-IDF-CONVITE-008] Gerar novo convite', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const first = await h.ok<{ url: string; inviteId: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', {
      familyId,
      invitedName: 'Pedro',
    });
    const early = await h.send(PEOPLE.guilherme, 'RenewInvite', { familyId, memberId: first.memberId });
    expect(early.body.code).toBe('invite-still-valid');

    h.clock.current = new Date(h.clock.current.getTime() + days(8));
    const renewed = await h.ok<{ url: string; inviteId: string; expiresAt: string }>(PEOPLE.guilherme, 'RenewInvite', {
      familyId,
      memberId: first.memberId,
    });
    expect(renewed.url).not.toBe(first.url);
    expect(renewed.expiresAt).toBe('2026-12-23T12:00:00.000Z');
    expect(h.repo.outbox.at(-1)).toMatchObject({
      type: 'mfp.family.InviteCreated.v1',
      data: { inviteId: renewed.inviteId, replacesInviteId: first.inviteId, targetMemberId: first.memberId },
    });
    // The previous link stays unavailable; the new one works.
    expect((await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(first.url) })).body.code).toBe('invite-unavailable');
    await h.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(renewed.url) });
  });

  it.each([['before the sweep', false], ['after the sweep', true]])(
    '[RF-IDF-CONVITE-008] C01 o convite vencido continua expirado quando nasce o novo (%s)',
    async (_when, swept) => {
      const h = await makeHarness();
      const { familyId } = await h.familyWithMembers();
      const first = await h.ok<{ inviteId: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
      h.clock.current = new Date(h.clock.current.getTime() + days(8));
      if (swept) await h.container.expireOverdueInvites();
      const renewed = await h.ok<{ inviteId: string }>(PEOPLE.guilherme, 'RenewInvite', { familyId, memberId: first.memberId });
      const status = (id: string) => h.family(familyId)?.invites.find((i) => i.inviteId === id)?.status;
      expect([status(first.inviteId), status(renewed.inviteId)]).toEqual(['expired', 'open']);
      expect(h.eventTypes().filter((type) => type === 'InviteExpired')).toHaveLength(1);

      // Cancelling the old one from a stale screen must not remove who holds the new link.
      const stale = await h.send(PEOPLE.guilherme, 'RevokeInvite', { familyId, inviteId: first.inviteId });
      expect(stale.body.code).toBe('invite-not-revocable');
      expect(h.member(familyId, first.memberId)?.status).toBe('pending');
      expect(status(renewed.inviteId)).toBe('open');
    },
  );
});
