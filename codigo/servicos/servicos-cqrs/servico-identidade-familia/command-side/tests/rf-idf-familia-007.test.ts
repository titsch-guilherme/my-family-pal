import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-FAMILIA-007 Remover perfil de dependente', () => {
  it('[RF-IDF-FAMILIA-007] Remover dependente', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
    // Only the guardian (an admin) removes; Marina (member) is not Lia's guardian.
    const byMember = await h.send(PEOPLE.marina, 'RemoveMember', { familyId, memberId: liaId });
    expect(byMember.status).toBe(403);
    expect(byMember.body.code).toBe('guardian-required');
    await h.ok(PEOPLE.guilherme, 'RemoveMember', { familyId, memberId: liaId });
    expect(h.member(familyId, liaId)).toBeUndefined();
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.MemberRemoved.v1', data: { memberId: liaId, kind: 'dependent' } });
    // The linked Google account loses access.
    expect(h.repo.users.get(PEOPLE.lia.userId)?.familyId).toBeUndefined();
  });
});
