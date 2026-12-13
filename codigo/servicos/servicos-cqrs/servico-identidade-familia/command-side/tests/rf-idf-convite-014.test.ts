import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-CONVITE-014 Convite de vínculo de conta do dependente', () => {
  it('[RF-IDF-CONVITE-014] Criar convite de vínculo', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    // Every active adult is Lia's guardian (RN-IDF-MEMBRO-004, DIV-015): Marina (member) creates it too.
    const byMember = await h.ok<{ type: string }>(PEOPLE.marina, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    expect(byMember.type).toBe('link');
    const first = await h.ok<{ inviteId: string; type: string; url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', {
      familyId,
      memberId: liaId,
    });
    expect(first.type).toBe('link');
    expect(h.member(familyId, liaId)?.accountLink).toBe('pending');
    // A new link invite invalidates the open one (RN-IDF-CONVITE-009).
    const second = await h.ok<{ inviteId: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    const invites = h.family(familyId)?.invites ?? [];
    expect(invites.find((i) => i.inviteId === first.inviteId)?.status).toBe('replaced');
    expect(invites.find((i) => i.inviteId === second.inviteId)?.status).toBe('open');
    const notDependent = await h.send(PEOPLE.guilherme, 'CreateAccountLinkInvite', {
      familyId,
      memberId: h.family(familyId)?.members[0]?.memberId,
    });
    expect(notDependent.body.code).toBe('not-a-dependent');
  });

  it('[RF-IDF-CONVITE-014] Aceitar convite de vínculo', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ url: string; inviteId: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    const result = await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
    expect(result).toMatchObject({ familyId, memberId: liaId, kind: 'dependent' });
    expect(h.member(familyId, liaId)).toMatchObject({ kind: 'dependent', role: null, accountLink: 'linked', userId: PEOPLE.lia.userId });
    expect(h.eventTypes().slice(-2)).toEqual(['InviteAccepted', 'AccountLinkedToMember']);
  });

  it('[RF-IDF-CONVITE-014] Conta já participa de família', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ url: string; inviteId: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.ok(PEOPLE.outsider, 'CreateFamily', { name: 'Outra' });
    const refused = await h.send(PEOPLE.outsider, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
    expect(refused.body.code).toBe('already-in-family');
    expect(h.member(familyId, liaId)?.accountLink).toBe('pending');
  });
});
