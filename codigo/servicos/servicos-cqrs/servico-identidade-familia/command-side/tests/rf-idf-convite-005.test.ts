import { describe, expect, it } from 'vitest';
import { PEOPLE, days, makeHarness } from './helpers.ts';

describe('RF-IDF-CONVITE-005 Validade e uso único do convite', () => {
  it('[RF-IDF-CONVITE-005] Validade exibida ao compartilhar', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const result = await h.ok<{ expiresAt: string; validityDays: number }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    expect(result.validityDays).toBe(7);
    expect(result.expiresAt).toBe('2026-12-15T12:00:00.000Z');
  });

  it('[RF-IDF-CONVITE-005] Convite expira', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ url: string; inviteId: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', {
      familyId,
      invitedName: 'Pedro',
    });
    h.clock.current = new Date(h.clock.current.getTime() + days(7) + 1);
    const late = await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(late.status).toBe(422);
    expect(late.body.code).toBe('invite-unavailable');
    // The scheduler marks it expired; only `system` may; the member stays pending ("Convite expirado").
    const byUser = await h.send(PEOPLE.guilherme, 'ExpireInvite', { inviteId: invite.inviteId });
    expect(byUser.status).toBe(403);
    expect(await h.ok(PEOPLE.scheduler, 'ExpireInvite', { inviteId: invite.inviteId })).toEqual({ expired: true });
    expect(await h.ok(PEOPLE.scheduler, 'ExpireInvite', { inviteId: invite.inviteId })).toEqual({ expired: false });
    expect(h.member(familyId, invite.memberId)?.status).toBe('pending');
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.InviteExpired.v1', actortype: 'system' });
  });

  it('[RF-IDF-CONVITE-005] Uso único', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    await h.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    const reused = await h.send(PEOPLE.outsider, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(reused.status).toBe(409);
    expect(reused.body.code).toBe('invite-already-used');
  });
});
