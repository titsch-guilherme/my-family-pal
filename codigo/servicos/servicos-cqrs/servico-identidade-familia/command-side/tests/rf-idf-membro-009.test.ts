import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-MEMBRO-009 Editar nome de exibição', () => {
  it('[RF-IDF-MEMBRO-009] Adulto edita o próprio nome', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ url: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    await h.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    await h.ok(PEOPLE.pedro, 'UpdateMemberProfile', { familyId, memberId: invite.memberId, displayName: 'Pedro Henrique' });
    expect(h.member(familyId, invite.memberId)?.displayName).toBe('Pedro Henrique');
    expect(h.repo.outbox.at(-1)).toMatchObject({
      type: 'mfp.family.MemberProfileUpdated.v1',
      data: { memberId: invite.memberId, changedFields: ['displayName'] },
    });
  });

  it('[RF-IDF-MEMBRO-009] Administrador não edita nome de outro adulto ativo', async () => {
    const h = await makeHarness();
    const { familyId, marinaId } = await h.familyWithMembers();
    const refused = await h.send(PEOPLE.guilherme, 'UpdateMemberProfile', { familyId, memberId: marinaId, displayName: 'Mari' });
    expect(refused.status).toBe(403);
    expect(h.member(familyId, marinaId)?.displayName).toBe('Marina');
  });

  it('[RF-IDF-MEMBRO-009] Administrador corrige nome de pendente', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ memberId: string; inviteId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    await h.ok(PEOPLE.guilherme, 'UpdateMemberProfile', { familyId, memberId: invite.memberId, displayName: 'Pedro H.' });
    // The acceptance screen shows "Você aparecerá como Pedro H.": the open invite carries the new name.
    const stored = h.family(familyId)?.invites.find((i) => i.inviteId === invite.inviteId);
    expect(stored?.invitedName).toBe('Pedro H.');
  });
});
