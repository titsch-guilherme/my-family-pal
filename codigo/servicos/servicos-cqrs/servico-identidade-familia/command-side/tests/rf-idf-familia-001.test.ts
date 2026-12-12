import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-FAMILIA-001 Criar a primeira família', () => {
  it('[RF-IDF-FAMILIA-001] Tela de primeira família', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    // Logged in, without family: the account has no family until the explicit command (RN-IDF-AUTH-004).
    expect(h.repo.users.get(PEOPLE.guilherme.userId)?.familyId).toBeUndefined();
    const invalid = await h.send(PEOPLE.guilherme, 'CreateFamily', { name: 'x'.repeat(61) });
    expect(invalid.status).toBe(400);
  });

  it('[RF-IDF-FAMILIA-001] Criar a família', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    const result = await h.ok<{ familyId: string; memberId: string; version: number }>(PEOPLE.guilherme, 'CreateFamily', {
      name: 'Família de Guilherme',
    });
    expect(result.version).toBe(1);
    const family = h.family(result.familyId);
    expect(family).toMatchObject({ name: 'Família de Guilherme', createdBy: PEOPLE.guilherme.userId });
    expect(family?.members).toEqual([
      expect.objectContaining({
        memberId: result.memberId,
        displayName: 'Guilherme Silva',
        kind: 'adult',
        role: 'admin',
        status: 'active',
        userId: PEOPLE.guilherme.userId,
      }),
    ]);
    expect(h.repo.users.get(PEOPLE.guilherme.userId)).toMatchObject({ familyId: result.familyId, memberId: result.memberId });
    expect(h.eventTypes()).toEqual(['UserAccountRegistered', 'FamilyCreated', 'MemberJoined']);
    expect(h.repo.outbox.at(-1)).toMatchObject({
      familyid: result.familyId,
      data: { memberId: result.memberId, kind: 'adult', role: 'admin', userId: PEOPLE.guilherme.userId },
    });
    // One family per account (RN-IDF-FAMILIA-003).
    const second = await h.send(PEOPLE.guilherme, 'CreateFamily', { name: 'Outra' });
    expect(second.status).toBe(409);
    expect(second.body.code).toBe('already-in-family');
  });

  it('[RF-IDF-FAMILIA-001] Desistir e usar um convite', async () => {
    const h = await makeHarness();
    await h.register(PEOPLE.guilherme);
    await h.register(PEOPLE.pedro);
    const { familyId } = await h.ok<{ familyId: string }>(PEOPLE.guilherme, 'CreateFamily', { name: 'Casa' });
    const invite = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    // Pedro was on "Criar sua família" without creating it: accepting has no family conflict.
    const accepted = await h.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(accepted).toMatchObject({ familyId, kind: 'adult' });
  });
});
