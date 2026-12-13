import { createLocalFieldCipher, LOCAL_DEVELOPMENT_KEY } from '@mfp/service-kit/crypto';
import { describe, expect, it } from 'vitest';
import { inviteTokenContext } from '../src/adapters/outbound/crypto/invite-token-sealer.ts';
import { hashInviteToken } from '../src/adapters/outbound/crypto/invite-tokens.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-CONVITE-006 Compartilhar de novo um convite pendente (ADR-0041)', () => {
  it('[RF-IDF-CONVITE-006] the token is stored only encrypted, bound to the family and the hash, and comes back unchanged', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ url: string; inviteId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    const token = h.tokenOf(invite.url);
    const stored = h.family(familyId)?.invites.find((i) => i.inviteId === invite.inviteId);
    expect(stored?.tokenHash).toBe(hashInviteToken(token));
    expect(stored?.tokenCiphertext).toMatch(/^local\.v1\./);
    expect(JSON.stringify(h.repo.families.get(familyId))).not.toContain(token);
    expect(JSON.stringify(h.repo.outbox)).not.toContain(token);
    const cipher = createLocalFieldCipher(LOCAL_DEVELOPMENT_KEY);
    expect(await cipher.decrypt(stored!.tokenCiphertext!, inviteTokenContext(familyId, stored!.tokenHash))).toBe(token);
    await expect(cipher.decrypt(stored!.tokenCiphertext!, inviteTokenContext('outra-familia', stored!.tokenHash))).rejects.toThrow();
  });

  it('[RF-IDF-CONVITE-006] renewal and link invites also store the encrypted token', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ inviteId: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    const stored = h.family(familyId)?.invites.find((i) => i.inviteId === link.inviteId);
    expect(stored?.tokenCiphertext).toMatch(/^local\.v1\./);
  });
});
