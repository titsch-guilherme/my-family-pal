import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-CONVITE-012 Conta já é membro da família do convite', () => {
  it('[RF-IDF-CONVITE-012] Conta já pertence à família do convite', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const invite = await h.ok<{ url: string; inviteId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    const reply = await h.send(PEOPLE.marina, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(reply.status).toBe(409);
    expect(reply.body.code).toBe('already-member-of-this-family');
    // Not consumed: still open for Pedro.
    expect(h.family(familyId)?.invites.find((i) => i.inviteId === invite.inviteId)?.status).toBe('open');
  });
});
