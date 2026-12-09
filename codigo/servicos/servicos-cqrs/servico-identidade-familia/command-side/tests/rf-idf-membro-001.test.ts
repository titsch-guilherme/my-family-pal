import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-MEMBRO-001 Adicionar dependente', () => {
  it('[RF-IDF-MEMBRO-001] Adicionar dependente', async () => {
    const h = await makeHarness();
    const { familyId, guilhermeId } = await h.familyWithMembers();
    const { memberId } = await h.ok<{ memberId: string }>(PEOPLE.guilherme, 'AddDependent', { familyId, displayName: 'Theo' });
    // Created at once: no invite, no Google account, active, no role.
    expect(h.member(familyId, memberId)).toMatchObject({
      displayName: 'Theo',
      kind: 'dependent',
      role: null,
      status: 'active',
      accountLink: 'none',
    });
    expect(h.member(familyId, memberId)?.userId).toBeUndefined();
    expect(h.repo.outbox.slice(-2)).toEqual([
      expect.objectContaining({ type: 'mfp.family.DependentAdded.v1', data: { memberId, guardianMemberIds: [guilhermeId] } }),
      expect.objectContaining({ type: 'mfp.family.MemberJoined.v1', data: { memberId, kind: 'dependent' } }),
    ]);
  });

  it('[RF-IDF-MEMBRO-001] Aviso ao marcar "É dependente" (proposto, decidido em 2026-12-07, PQ-051)', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    // The notice is client-side; the service only needs the name (same rule as the invite form).
    const empty = await h.send(PEOPLE.guilherme, 'AddDependent', { familyId, displayName: ' ' });
    expect(empty.status).toBe(400);
  });

  it('[RF-IDF-MEMBRO-001] Sem permissão', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const denied = await h.send(PEOPLE.marina, 'AddDependent', { familyId, displayName: 'Theo' });
    expect(denied.status).toBe(403);
    expect(denied.body.code).toBe('admin-required');
  });
});
