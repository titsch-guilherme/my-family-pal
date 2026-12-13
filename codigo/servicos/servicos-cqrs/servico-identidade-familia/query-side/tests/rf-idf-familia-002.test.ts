import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

interface Page {
  items: Array<{ memberId: string; displayName: string; kind: string; role: string | null; status: string; isGuardianOf: boolean; hasLinkedAccount: boolean }>;
  nextToken: string | null;
}

const withPending = async () => {
  const h = await makeHarness();
  const ids = await h.commands.familyWithMembers();
  const invite = await h.commands.ok<{ memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId: ids.familyId, invitedName: 'Pedro' });
  await h.sync();
  return { h, ...ids, pedroId: invite.memberId };
};

describe('RF-IDF-FAMILIA-002 Tela Família (gerenciar membros)', () => {
  it('[RF-IDF-FAMILIA-002] Lista vista por um administrador', async () => {
    const { h, familyId, guilhermeId, marinaId, liaId, pedroId } = await withPending();
    const page = await h.read<Page>(PEOPLE.guilherme, 'ListFamilyMembers', { familyId });
    expect(page.items.map((m) => m.memberId)).toEqual([guilhermeId, marinaId, liaId, pedroId]);
    expect(page.items).toEqual([
      expect.objectContaining({ displayName: 'Guilherme Silva', role: 'admin', status: 'active', hasLinkedAccount: true }),
      expect.objectContaining({ displayName: 'Marina', role: 'member', status: 'active' }),
      expect.objectContaining({ displayName: 'Lia', kind: 'dependent', role: null, isGuardianOf: true, hasLinkedAccount: false }),
      expect.objectContaining({ displayName: 'Pedro', status: 'pending' }),
    ]);
    expect(page.nextToken).toBeNull();
    expect(await h.read(PEOPLE.guilherme, 'GetFamily', { familyId })).toEqual({
      familyId,
      name: 'Família de Guilherme',
      adminMemberIds: [guilhermeId],
      activeMemberCount: 3,
    });
  });

  it('[RF-IDF-FAMILIA-002] Lista vista por um membro sem papel de administrador', async () => {
    const { h, familyId, marinaId, guilhermeId, liaId } = await withPending();
    const page = await h.read<Page>(PEOPLE.marina, 'ListFamilyMembers', { familyId });
    // Herself first; active members and dependents; no pending; she is guardian of the dependents (DIV-015).
    expect(page.items.map((m) => m.memberId)).toEqual([marinaId, guilhermeId, liaId]);
    expect(page.items.map((m) => m.isGuardianOf)).toEqual([false, false, true]);
    const outsider = await h.get(PEOPLE.outsider, 'ListFamilyMembers', { familyId });
    expect(outsider.status).toBe(403);
  });

  it('[RF-IDF-FAMILIA-002] Abrir um membro', async () => {
    const { h, familyId, marinaId, liaId } = await withPending();
    expect(await h.read(PEOPLE.guilherme, 'GetMemberProfile', { familyId, memberId: marinaId })).toMatchObject({ kind: 'adult' });
    expect(await h.read(PEOPLE.guilherme, 'GetMemberProfile', { familyId, memberId: liaId })).toMatchObject({ kind: 'dependent' });
    const page = await h.read<Page>(PEOPLE.guilherme, 'ListFamilyMembers', { familyId, limit: 2 });
    expect(page.items).toHaveLength(2);
    const rest = await h.read<Page>(PEOPLE.guilherme, 'ListFamilyMembers', { familyId, limit: 2, nextToken: page.nextToken ?? '' });
    expect(rest.items).toHaveLength(2);
    const forged = await h.get(PEOPLE.guilherme, 'ListFamilyMembers', { familyId, nextToken: 'bm9wZQ' });
    expect(forged.status).toBe(400);
  });
});
