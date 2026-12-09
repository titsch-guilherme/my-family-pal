import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-MEMBRO-006 Desvincular conta Google do dependente', () => {
  it('[RF-IDF-MEMBRO-006] Desvincular', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
    await h.ok(PEOPLE.guilherme, 'UnlinkAccountFromMember', { familyId, memberId: liaId });
    // The profile stays, managed by the guardian, back to "Sem conta"; the account has no family on its next request.
    expect(h.member(familyId, liaId)).toMatchObject({ kind: 'dependent', accountLink: 'none', status: 'active' });
    expect(h.member(familyId, liaId)?.userId).toBeUndefined();
    expect(h.repo.users.get(PEOPLE.lia.userId)?.familyId).toBeUndefined();
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.AccountUnlinkedFromMember.v1', data: { memberId: liaId } });
    await h.ok(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    const notLinked = await h.send(PEOPLE.guilherme, 'UnlinkAccountFromMember', { familyId, memberId: liaId });
    expect(notLinked.body.code).toBe('account-not-linked');
  });
});
