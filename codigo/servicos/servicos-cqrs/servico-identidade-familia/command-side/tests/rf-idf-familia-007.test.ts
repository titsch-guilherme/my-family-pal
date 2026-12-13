import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-FAMILIA-007 Remover perfil de dependente', () => {
  it('[RF-IDF-FAMILIA-007] Remover dependente', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
    // Lia's own linked account is not a guardian; any active adult is (RN-IDF-MEMBRO-004, DIV-015).
    const theo = await h.ok<{ memberId: string }>(PEOPLE.guilherme, 'AddDependent', { familyId, displayName: 'Theo' });
    const byDependent = await h.send(PEOPLE.lia, 'RemoveMember', { familyId, memberId: theo.memberId });
    expect(byDependent.status).toBe(403);
    expect(byDependent.body.code).toBe('guardian-required');
    await h.ok(PEOPLE.marina, 'RemoveMember', { familyId, memberId: liaId });
    expect(h.member(familyId, liaId)).toBeUndefined();
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.MemberRemoved.v1', data: { memberId: liaId, kind: 'dependent' } });
    // The linked Google account loses access.
    expect(h.repo.users.get(PEOPLE.lia.userId)?.familyId).toBeUndefined();
  });
});
