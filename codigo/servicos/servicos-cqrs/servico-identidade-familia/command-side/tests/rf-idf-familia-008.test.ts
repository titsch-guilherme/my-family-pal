import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-FAMILIA-008 Sair da família', () => {
  it('[RF-IDF-FAMILIA-008] Membro sai', async () => {
    const h = await makeHarness();
    const { familyId, marinaId } = await h.familyWithMembers();
    expect(await h.ok(PEOPLE.marina, 'LeaveFamily', { familyId })).toMatchObject({ familyDeleted: false });
    expect(h.member(familyId, marinaId)).toBeUndefined();
    expect(h.repo.users.get(PEOPLE.marina.userId)).toMatchObject({ userId: PEOPLE.marina.userId });
    expect(h.repo.users.get(PEOPLE.marina.userId)?.familyId).toBeUndefined();
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.MemberLeft.v1', data: { memberId: marinaId, kind: 'adult' } });
  });

  it('[RF-IDF-FAMILIA-008] Último administrador com outros adultos (decidido em 2026-12-07, PQ-024)', async () => {
    const h = await makeHarness();
    const { familyId, marinaId } = await h.familyWithMembers();
    const refused = await h.send(PEOPLE.guilherme, 'LeaveFamily', { familyId });
    expect(refused.status).toBe(409);
    expect(refused.body.code).toBe('last-admin-must-promote');
    await h.ok(PEOPLE.guilherme, 'ChangeMemberRole', { familyId, memberId: marinaId, role: 'admin' });
    await h.ok(PEOPLE.guilherme, 'LeaveFamily', { familyId });
    expect(h.family(familyId)?.members.map((m) => m.displayName)).toEqual(['Marina', 'Lia']);
  });

  it('[RF-IDF-FAMILIA-008] Único adulto ativo (decidido em 2026-12-08, PQ-029)', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    await h.ok(PEOPLE.marina, 'LeaveFamily', { familyId });
    const pending = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    const result = await h.ok(PEOPLE.guilherme, 'LeaveFamily', { familyId });
    expect(result).toMatchObject({ familyDeleted: true });
    expect(h.family(familyId)).toBeUndefined();
    expect(h.repo.users.get(PEOPLE.guilherme.userId)?.familyId).toBeUndefined();
    expect(h.eventTypes().slice(-2)).toEqual(['MemberLeft', 'FamilyDeleted']);
    // Dependents, pending members and invites go with the family.
    const accept = await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(pending.url) });
    expect(accept.body.code).toBe('invite-unavailable');
  });

  it('[RF-IDF-FAMILIA-008] Dependente com conta vinculada (decidido em 2026-12-07, PQ-026)', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
    const refused = await h.send(PEOPLE.lia, 'LeaveFamily', { familyId });
    expect(refused.status).toBe(403);
    expect(refused.body.code).toBe('dependent-cannot-leave');
  });
});
