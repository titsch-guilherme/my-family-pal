import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-MEMBRO-004 Conta Google opcional do dependente', () => {
  it('[RF-IDF-MEMBRO-004] Perfil sem conta', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    expect(h.member(familyId, liaId)).toMatchObject({ accountLink: 'none' });
  });

  it('[RF-IDF-MEMBRO-004] Vínculo pendente', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const first = await h.ok<{ inviteId: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    expect(h.member(familyId, liaId)?.accountLink).toBe('pending');
    // "Cancelar" goes back to "Sem conta".
    await h.ok(PEOPLE.guilherme, 'RevokeInvite', { familyId, inviteId: first.inviteId });
    expect(h.member(familyId, liaId)?.accountLink).toBe('none');
  });

  it('[RF-IDF-MEMBRO-004] Conta vinculada', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
    expect(h.member(familyId, liaId)).toMatchObject({ kind: 'dependent', accountLink: 'linked', userId: PEOPLE.lia.userId });
    const again = await h.send(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    expect(again.body.code).toBe('account-already-linked');
  });
});
