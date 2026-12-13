import { describe, expect, it } from 'vitest';
import { PEOPLE, days, makeHarness } from './helpers.ts';

describe('RF-IDF-CONVITE-010 Aceitar convite', () => {
  it('[RF-IDF-CONVITE-010] Aceite com login', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ url: string; inviteId: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', {
      familyId,
      invitedName: 'Pedro',
    });
    const result = await h.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(result).toMatchObject({ familyId, memberId: invite.memberId, kind: 'adult' });
    // Active, role Member, the invited name; the invite is used.
    expect(h.member(familyId, invite.memberId)).toMatchObject({
      status: 'active',
      role: 'member',
      displayName: 'Pedro',
      userId: PEOPLE.pedro.userId,
    });
    expect(h.family(familyId)?.invites.find((i) => i.inviteId === invite.inviteId)?.status).toBe('accepted');
    expect(h.eventTypes().slice(-2)).toEqual(['InviteAccepted', 'MemberJoined']);
    // Idempotent per (invite, account): accepting again returns the same result.
    const again = await h.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(again).toMatchObject({ familyId, memberId: invite.memberId });
  });

  it('[RF-IDF-CONVITE-010] Aceite com sessão já aberta e sem família', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Casey' });
    // The outsider is registered and has no family: same command, no new login.
    await h.ok(PEOPLE.outsider, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(h.repo.users.get(PEOPLE.outsider.userId)?.familyId).toBe(familyId);
  });

  it('[RF-IDF-CONVITE-010] Convite expira entre a abertura e o aceite', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    h.clock.current = new Date(h.clock.current.getTime() + days(7));
    const late = await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(late.body.code).toBe('invite-unavailable');
    expect(h.repo.users.get(PEOPLE.pedro.userId)?.familyId).toBeUndefined();
    const unknown = await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: 'no-such-token-0000000000000' });
    expect(unknown.body.code).toBe('invite-unavailable');
  });

  it('[RF-IDF-CONVITE-010] two simultaneous acceptances of the same link: only the first counts', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ url: string; memberId: string; inviteId: string }>(PEOPLE.guilherme, 'CreateInvite', {
      familyId,
      invitedName: 'Pedro',
    });
    // Between Pedro's read and his commit, the outsider's accept lands: Pedro's commit hits the version check,
    // is retried on fresh state and finds the invite used (atomic accept, RN-IDF-CONVITE-014).
    h.repo.beforeNextCommit = () => {
      const family = h.family(familyId);
      if (!family) return;
      h.repo.families.set(familyId, {
        ...family,
        version: family.version + 1,
        members: family.members.map((m) =>
          m.memberId === invite.memberId ? { ...m, status: 'active', userId: PEOPLE.outsider.userId } : m,
        ),
        invites: family.invites.map((i) =>
          i.inviteId === invite.inviteId ? { ...i, status: 'accepted', acceptedByUserId: PEOPLE.outsider.userId } : i,
        ),
      });
    };
    const pedro = await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(pedro.status).toBe(409);
    expect(pedro.body.code).toBe('invite-already-used');
    expect(h.member(familyId, invite.memberId)?.userId).toBe(PEOPLE.outsider.userId);
    expect(h.repo.users.get(PEOPLE.pedro.userId)?.familyId).toBeUndefined();
  });
});
