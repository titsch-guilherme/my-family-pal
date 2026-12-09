import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-MEMBRO-007 Converter dependente em adulto', () => {
  it('[RF-IDF-MEMBRO-007] Converter com conta vinculada', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
    await h.ok(PEOPLE.guilherme, 'ConvertDependentToAdult', { familyId, memberId: liaId });
    expect(h.member(familyId, liaId)).toMatchObject({ kind: 'adult', role: 'member', status: 'active' });
    expect(h.repo.outbox.at(-1)).toMatchObject({
      type: 'mfp.family.DependentConvertedToAdult.v1',
      data: { memberId: liaId, userId: PEOPLE.lia.userId },
    });
    // Irreversible, and the former guardian no longer edits her name; she does (adult rules).
    const guardian = await h.send(PEOPLE.guilherme, 'UpdateMemberProfile', { familyId, memberId: liaId, displayName: 'L' });
    expect(guardian.status).toBe(403);
    await h.ok(PEOPLE.lia, 'UpdateMemberProfile', { familyId, memberId: liaId, displayName: 'Lia Silva' });
  });

  it('[RF-IDF-MEMBRO-007] Sem conta vinculada', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const refused = await h.send(PEOPLE.guilherme, 'ConvertDependentToAdult', { familyId, memberId: liaId });
    expect(refused.status).toBe(422);
    expect(refused.body.code).toBe('account-link-required');
  });

  it('[RF-IDF-MEMBRO-007] Sem transição automática', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    // No birth date is stored, so nothing converts by itself: years later Lia is still a dependent.
    h.clock.current = new Date('2040-01-01T00:00:00.000Z');
    await h.ok(PEOPLE.guilherme, 'RenameFamily', { familyId, name: 'Casa' });
    expect(h.member(familyId, liaId)?.kind).toBe('dependent');
  });
});
