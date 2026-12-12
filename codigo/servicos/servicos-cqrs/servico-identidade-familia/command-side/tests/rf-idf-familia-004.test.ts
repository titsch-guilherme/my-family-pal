import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-FAMILIA-004 Promover membro a administrador', () => {
  it('[RF-IDF-FAMILIA-004] Promover adulto ativo', async () => {
    const h = await makeHarness();
    const { familyId, marinaId } = await h.familyWithMembers();
    await h.ok(PEOPLE.guilherme, 'ChangeMemberRole', { familyId, memberId: marinaId, role: 'admin' });
    expect(h.member(familyId, marinaId)?.role).toBe('admin');
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.MemberRoleChanged.v1', data: { memberId: marinaId, role: 'admin' } });
    // Marina sees admin actions on the next interaction: the service reads the state, not stale claims.
    await h.ok(PEOPLE.marina, 'RenameFamily', { familyId, name: 'Casa' });
  });

  it('[RF-IDF-FAMILIA-004] Alvo inválido', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const dependent = await h.send(PEOPLE.guilherme, 'ChangeMemberRole', { familyId, memberId: liaId, role: 'admin' });
    expect(dependent.status).toBe(422);
    expect(dependent.body.code).toBe('invalid-role-target');
    const invite = await h.ok<{ memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    const pending = await h.send(PEOPLE.guilherme, 'ChangeMemberRole', { familyId, memberId: invite.memberId, role: 'admin' });
    expect(pending.body.code).toBe('invalid-role-target');
    const byMember = await h.send(PEOPLE.marina, 'ChangeMemberRole', { familyId, memberId: liaId, role: 'admin' });
    expect(byMember.status).toBe(403);
  });
});
