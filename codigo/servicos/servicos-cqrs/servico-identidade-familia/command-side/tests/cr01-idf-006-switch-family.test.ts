import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

// cr01 IDF-006: "Sair da família atual e aceitar" was two commands; a failed accept after the sole adult left had
// already deleted the family. AcceptInvite with leaveCurrentFamily does both in one transaction.
const soleAdultWithInvite = async () => {
  const h = await makeHarness();
  await h.register(PEOPLE.outsider);
  const { familyId: otherFamily } = await h.ok<{ familyId: string }>(PEOPLE.outsider, 'CreateFamily', { name: 'Família de Casey' });
  const invite = await h.ok<{ url: string; inviteId: string }>(PEOPLE.outsider, 'CreateInvite', { familyId: otherFamily, invitedName: 'Pedro' });
  await h.register(PEOPLE.pedro);
  const { familyId: pedroFamily } = await h.ok<{ familyId: string }>(PEOPLE.pedro, 'CreateFamily', { name: 'Casa do Pedro' });
  await h.ok(PEOPLE.pedro, 'AddDependent', { familyId: pedroFamily, displayName: 'Bia' });
  return { h, otherFamily, invite, pedroFamily };
};

describe('RF-IDF-CONVITE-013 sair da família atual e aceitar numa transação só (cr01 IDF-006)', () => {
  it('[RF-IDF-CONVITE-013] Trocar de família: um comando sai da atual e entra na nova', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    const { familyId: otherFamily } = await h.ok<{ familyId: string }>(PEOPLE.outsider, 'CreateFamily', { name: 'Família de Casey' });
    const invite = await h.ok<{ url: string }>(PEOPLE.outsider, 'CreateInvite', { familyId: otherFamily, invitedName: 'Marina' });
    const outboxBefore = h.repo.outbox.length;
    await h.ok(PEOPLE.marina, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url), leaveCurrentFamily: true });
    expect(h.repo.users.get(PEOPLE.marina.userId)?.familyId).toBe(otherFamily);
    expect(h.family(familyId)?.members.some((m) => m.userId === PEOPLE.marina.userId)).toBe(false);
    const types = h.repo.outbox.slice(outboxBefore).map((e) => e.type.replace(/^mfp\.family\.|\.v1$/g, ''));
    expect(types).toEqual(['MemberLeft', 'InviteAccepted', 'MemberJoined']);
  });

  it('[RF-IDF-CONVITE-013] convite cancelado antes do aceite: o único adulto continua na família, que não é apagada', async () => {
    const { h, otherFamily, invite, pedroFamily } = await soleAdultWithInvite();
    await h.ok(PEOPLE.outsider, 'RevokeInvite', { familyId: otherFamily, inviteId: invite.inviteId });
    const reply = await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url), leaveCurrentFamily: true });
    expect(reply.status).toBe(422);
    expect(reply.body.code).toBe('invite-unavailable');
    expect(h.family(pedroFamily)?.members.map((m) => m.displayName)).toEqual(['Pedro Lima', 'Bia']);
    expect(h.repo.users.get(PEOPLE.pedro.userId)?.familyId).toBe(pedroFamily);
  });

  it('[RF-IDF-CONVITE-013] convite expirado: nada muda na família atual', async () => {
    const { h, invite, pedroFamily } = await soleAdultWithInvite();
    h.clock.current = new Date(h.clock.current.getTime() + 8 * 24 * 3600 * 1000);
    const reply = await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url), leaveCurrentFamily: true });
    expect(reply.body.code).toBe('invite-unavailable');
    expect(h.family(pedroFamily)).toBeDefined();
  });

  it('[RF-IDF-CONVITE-013][RN-IDF-FAMILIA-009] o único adulto ativo troca de família: a antiga é apagada no mesmo commit', async () => {
    const { h, otherFamily, invite, pedroFamily } = await soleAdultWithInvite();
    await h.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url), leaveCurrentFamily: true });
    expect(h.family(pedroFamily)).toBeUndefined();
    expect(h.repo.users.get(PEOPLE.pedro.userId)?.familyId).toBe(otherFamily);
  });

  it('[RF-IDF-CONVITE-013] Saída bloqueada: o último administrador com outros adultos não troca, e o convite continua aberto', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    await h.register(PEOPLE.pedro);
    const { familyId: pedroFamily } = await h.ok<{ familyId: string }>(PEOPLE.pedro, 'CreateFamily', { name: 'Casa do Pedro' });
    const invite = await h.ok<{ url: string; inviteId: string }>(PEOPLE.pedro, 'CreateInvite', { familyId: pedroFamily, invitedName: 'Gui' });
    const reply = await h.send(PEOPLE.guilherme, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url), leaveCurrentFamily: true });
    expect(reply.body.code).toBe('last-admin-must-promote');
    expect(h.repo.users.get(PEOPLE.guilherme.userId)?.familyId).toBe(familyId);
    expect(h.family(pedroFamily)?.invites.find((i) => i.inviteId === invite.inviteId)?.status).toBe('open');
  });

  it('[RF-IDF-CONVITE-013] sem leaveCurrentFamily continua recusando quem já tem família', async () => {
    const { h, invite, pedroFamily } = await soleAdultWithInvite();
    const reply = await h.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url) });
    expect(reply.body.code).toBe('already-in-family');
    expect(h.family(pedroFamily)).toBeDefined();
  });

  it('[RF-IDF-CONVITE-013] mudança simultânea na família atual: lê de novo e tenta outra vez', async () => {
    const { h, otherFamily, invite, pedroFamily } = await soleAdultWithInvite();
    h.repo.beforeNextCommit = () => {
      const family = h.repo.families.get(pedroFamily)!;
      h.repo.families.set(pedroFamily, { ...family, version: family.version + 1 });
    };
    await h.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.tokenOf(invite.url), leaveCurrentFamily: true });
    expect(h.repo.users.get(PEOPLE.pedro.userId)?.familyId).toBe(otherFamily);
  });
});
