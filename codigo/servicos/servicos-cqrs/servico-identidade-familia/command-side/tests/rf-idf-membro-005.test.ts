import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

const linkedLia = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  const link = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId: ids.familyId, memberId: ids.liaId });
  await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
  return { h, ...ids };
};

// What a dependent with a linked account may do in THIS service (RN-IDF-MEMBRO-006/-007); the data of the other
// modules is authorized by servico-alimentacao and servico-saude with the `dependent` membership.
describe('RF-IDF-MEMBRO-005 Uso do app pelo dependente com conta vinculada', () => {
  it('[RF-IDF-MEMBRO-005] O que o dependente vê', async () => {
    const { h, familyId, liaId } = await linkedLia();
    expect(h.repo.users.get(PEOPLE.lia.userId)).toMatchObject({ familyId, memberId: liaId });
  });

  it('[RF-IDF-MEMBRO-005] O que o dependente faz', async () => {
    const { h, familyId, marinaId } = await linkedLia();
    for (const [name, body] of [
      ['CreateInvite', { familyId, invitedName: 'Pedro' }],
      ['AddDependent', { familyId, displayName: 'Theo' }],
      ['RemoveMember', { familyId, memberId: marinaId }],
      ['RenameFamily', { familyId, name: 'Casa da Lia' }],
      ['ChangeMemberRole', { familyId, memberId: marinaId, role: 'member' }],
      ['LeaveFamily', { familyId }],
    ] as const) {
      const refused = await h.send(PEOPLE.lia, name, body);
      expect(refused.status, name).toBe(403);
    }
  });

  it('[RF-IDF-MEMBRO-005] Responsável e dependente alteram o mesmo dado', async () => {
    const { h, familyId, liaId } = await linkedLia();
    // The dependent's identity (name) is the guardian's to edit; the guardian keeps full autonomy.
    const own = await h.send(PEOPLE.lia, 'UpdateMemberProfile', { familyId, memberId: liaId, displayName: 'Lili' });
    expect(own.status).toBe(403);
    await h.ok(PEOPLE.guilherme, 'UpdateMemberProfile', { familyId, memberId: liaId, displayName: 'Lili' });
    expect(h.member(familyId, liaId)?.displayName).toBe('Lili');
  });

  it('[RF-IDF-MEMBRO-005] Dependente não altera dados de outros membros', async () => {
    const { h, familyId, marinaId } = await linkedLia();
    const refused = await h.send(PEOPLE.lia, 'UpdateMemberProfile', { familyId, memberId: marinaId, displayName: 'Mari' });
    expect(refused.status).toBe(403);
    expect(refused.body.code).toBe('profile-edit-not-allowed');
  });
});
