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
});
