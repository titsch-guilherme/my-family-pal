import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-MEMBRO-008 Perfil de membro adulto', () => {
  it('[RF-IDF-MEMBRO-008] Administrador abre perfil de adulto', async () => {
    const h = await makeHarness();
    const { familyId, marinaId } = await h.commands.familyWithMembers();
    await h.sync();
    const profile = await h.read(PEOPLE.guilherme, 'GetMemberProfile', { familyId, memberId: marinaId });
    expect(profile).toMatchObject({ memberId: marinaId, displayName: 'Marina', kind: 'adult', role: 'member', status: 'active' });
    expect(profile).not.toHaveProperty('email');
  });

  it('[RF-IDF-MEMBRO-008] Usuário abre o próprio perfil', async () => {
    const h = await makeHarness();
    const { familyId, marinaId, liaId } = await h.commands.familyWithMembers();
    const link = await h.commands.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.commands.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.commands.tokenOf(link.url) });
    await h.sync();
    expect(await h.read(PEOPLE.marina, 'GetMemberProfile', { familyId, memberId: marinaId })).toMatchObject({
      displayName: 'Marina',
      role: 'member',
      email: PEOPLE.marina.email,
    });
    // A dependent sees only his own profile.
    expect(await h.read(PEOPLE.lia, 'GetMemberProfile', { familyId, memberId: liaId })).toMatchObject({ email: PEOPLE.lia.email });
    expect((await h.get(PEOPLE.lia, 'GetMemberProfile', { familyId, memberId: marinaId })).status).toBe(404);
  });
});
