import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-CONVITE-003 Membro pendente na lista', () => {
  it('[RF-IDF-CONVITE-003] Membro pendente aparece na lista', async () => {
    const h = await makeHarness();
    const { familyId } = await h.commands.familyWithMembers();
    const invite = await h.commands.ok<{ memberId: string; inviteId: string; expiresAt: string }>(PEOPLE.guilherme, 'CreateInvite', {
      familyId,
      invitedName: 'Pedro',
    });
    await h.sync();
    const page = await h.read<{ items: Array<{ memberId: string; status: string; kind: string }> }>(PEOPLE.guilherme, 'ListFamilyMembers', { familyId });
    expect(page.items.find((m) => m.memberId === invite.memberId)?.status).toBe('pending');
    expect(await h.read(PEOPLE.guilherme, 'ListPendingInvites', { familyId })).toEqual({
      items: [
        { inviteId: invite.inviteId, type: 'join', targetMemberId: invite.memberId, invitedName: 'Pedro', state: 'open', expiresAt: invite.expiresAt },
      ],
    });
    // A member without the admin role does not see adult invites, only the dependents' link invites (DIV-015).
    expect(await h.read(PEOPLE.marina, 'ListPendingInvites', { familyId })).toEqual({ items: [] });
    const liaId = page.items.find((m) => m.kind === 'dependent')?.memberId ?? '';
    const link = await h.commands.ok<{ inviteId: string }>(PEOPLE.marina, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.sync();
    const byMember = await h.read<{ items: Array<{ inviteId: string; type: string }> }>(PEOPLE.marina, 'ListPendingInvites', { familyId });
    expect(byMember.items.map((i) => [i.inviteId, i.type])).toEqual([[link.inviteId, 'link']]);
  });

  it('[RF-IDF-CONVITE-003] Folha de compartilhamento fechada sem enviar', async () => {
    const h = await makeHarness();
    const { familyId } = await h.commands.familyWithMembers();
    const invite = await h.commands.ok<{ memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    // Nothing else happens on the server when the sheet is closed: Pedro stays pending, the invite stays open.
    await h.sync();
    const pending = await h.read<{ items: Array<{ targetMemberId: string; state: string }> }>(PEOPLE.guilherme, 'ListPendingInvites', { familyId });
    expect(pending.items).toEqual([expect.objectContaining({ targetMemberId: invite.memberId, state: 'open' })]);
  });

  it('[RF-IDF-CONVITE-003] convite expirado aparece como expirado (RN-IDF-CONVITE-012)', async () => {
    const h = await makeHarness();
    const { familyId } = await h.commands.familyWithMembers();
    await h.commands.ok(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    await h.sync();
    h.commands.clock.current = new Date('2026-12-20T00:00:00.000Z');
    const pending = await h.read<{ items: Array<{ state: string }> }>(PEOPLE.guilherme, 'ListPendingInvites', { familyId });
    expect(pending.items[0]?.state).toBe('expired');
  });
});
