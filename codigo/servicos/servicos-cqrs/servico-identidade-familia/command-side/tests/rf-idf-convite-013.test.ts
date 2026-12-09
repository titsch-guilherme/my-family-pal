import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

const twoFamilies = async () => {
  const h = await makeHarness();
  const a = await h.familyWithMembers();
  const { familyId: otherFamily } = await h.ok<{ familyId: string }>(PEOPLE.outsider, 'CreateFamily', { name: 'Família de Casey' });
  const invite = await h.ok<{ url: string; inviteId: string }>(PEOPLE.outsider, 'CreateInvite', {
    familyId: otherFamily,
    invitedName: 'Marina',
  });
  return { h, ...a, otherFamily, invite };
};

describe('RF-IDF-CONVITE-013 Conta que já participa de outra família', () => {
  it('[RF-IDF-CONVITE-013] Conta participa de outra família', async () => {
    const { h, invite, familyId } = await twoFamilies();
    const reply = await h.send(PEOPLE.marina, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(reply.status).toBe(409);
    expect(reply.body.code).toBe('already-in-family');
    expect(h.repo.users.get(PEOPLE.marina.userId)?.familyId).toBe(familyId);
  });

  it('[RF-IDF-CONVITE-013] Trocar de família', async () => {
    const { h, invite, familyId, otherFamily } = await twoFamilies();
    await h.ok(PEOPLE.marina, 'LeaveFamily', { familyId });
    await h.ok(PEOPLE.marina, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(h.repo.users.get(PEOPLE.marina.userId)?.familyId).toBe(otherFamily);
  });

  it('[RF-IDF-CONVITE-013] Saída bloqueada', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    await h.register(PEOPLE.pedro);
    const { familyId: pedroFamily } = await h.ok<{ familyId: string }>(PEOPLE.pedro, 'CreateFamily', { name: 'Casa do Pedro' });
    const invite = await h.ok<{ url: string; inviteId: string }>(PEOPLE.pedro, 'CreateInvite', { familyId: pedroFamily, invitedName: 'Gui' });
    // Guilherme is the only admin with another adult: leaving is refused and the invite stays valid.
    const leave = await h.send(PEOPLE.guilherme, 'LeaveFamily', { familyId });
    expect(leave.body.code).toBe('last-admin-must-promote');
    expect(h.family(pedroFamily)?.invites.find((i) => i.inviteId === invite.inviteId)?.status).toBe('open');
  });
});
