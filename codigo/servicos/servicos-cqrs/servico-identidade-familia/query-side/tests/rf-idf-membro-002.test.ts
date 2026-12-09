import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-MEMBRO-002 Perfil do dependente', () => {
  it('[RF-IDF-MEMBRO-002] Conteúdo do perfil', async () => {
    const h = await makeHarness();
    const { familyId, liaId, guilhermeId } = await h.commands.familyWithMembers();
    await h.sync();
    const profile = await h.read(PEOPLE.guilherme, 'GetMemberProfile', { familyId, memberId: liaId });
    expect(profile).toEqual({
      memberId: liaId,
      displayName: 'Lia',
      kind: 'dependent',
      role: null,
      status: 'active',
      hasLinkedAccount: false,
      isGuardianOf: true,
      joinedAt: '2026-12-08T12:00:00.000Z',
      guardians: [guilhermeId],
    });
    // Linked account: the guardian sees its e-mail (RF-IDF-MEMBRO-004); the badge stays "Dependente".
    const link = await h.commands.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.commands.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.commands.tokenOf(link.url) });
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMemberProfile', { familyId, memberId: liaId })).toMatchObject({
      kind: 'dependent',
      hasLinkedAccount: true,
      email: PEOPLE.lia.email,
    });
    // Marina (member) sees the profile, without e-mail and without guardianship.
    const byMember = await h.read(PEOPLE.marina, 'GetMemberProfile', { familyId, memberId: liaId });
    expect(byMember).toMatchObject({ isGuardianOf: false });
    expect(byMember).not.toHaveProperty('email');
  });
});
