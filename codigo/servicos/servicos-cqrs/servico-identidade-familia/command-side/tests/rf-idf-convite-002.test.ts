import { describe, expect, it } from 'vitest';
import { hashInviteToken } from '../src/adapters/outbound/crypto/invite-tokens.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-CONVITE-002 Compartilhar convite de adulto', () => {
  it('[RF-IDF-CONVITE-002] Abrir a folha de compartilhamento', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const result = await h.ok<{ url: string; memberId: string; inviteId: string; type: string }>(PEOPLE.guilherme, 'CreateInvite', {
      familyId,
      invitedName: 'Pedro',
    });
    // The link of the environment where the invite was created: {domain}/invite/{token}.
    expect(result.url).toMatch(/^https:\/\/dev\.my-family-pal\.com\/invite\/[A-Za-z0-9_-]+$/);
    expect(result.type).toBe('join');
    expect(h.member(familyId, result.memberId)).toMatchObject({ displayName: 'Pedro', status: 'pending', role: 'member', kind: 'adult' });
    // The token is stored only as a hash.
    const invite = h.family(familyId)?.invites.find((i) => i.inviteId === result.inviteId);
    expect(invite?.tokenHash).toBe(hashInviteToken(h.tokenOf(result.url)));
    expect(JSON.stringify(h.family(familyId))).not.toContain(h.tokenOf(result.url));
    expect(JSON.stringify(h.repo.outbox)).not.toContain(h.tokenOf(result.url));
  });

  it('[RF-IDF-CONVITE-002] O app não escolhe canal', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    // Only the name is asked: no e-mail, phone, role or channel (RN-IDF-CONVITE-002); unknown fields are refused.
    const extra = await h.send(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro', email: 'p@example.test' });
    expect(extra.status).toBe(400);
  });

  it('[RF-IDF-CONVITE-002] Falha ao criar o convite', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const members = h.family(familyId)?.members.length;
    h.repo.beforeNextCommit = () => {
      throw new Error('storage unavailable');
    };
    const failed = await h.send(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    expect(failed.status).toBe(500);
    // Nothing half-done: no pending member without its invite.
    expect(h.family(familyId)?.members).toHaveLength(members ?? 0);
  });
});
