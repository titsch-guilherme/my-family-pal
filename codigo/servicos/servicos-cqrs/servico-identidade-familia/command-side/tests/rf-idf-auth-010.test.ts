import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

const nowSeconds = (h: { clock: { current: Date } }) => Math.floor(h.clock.current.getTime() / 1000);

describe('RF-IDF-AUTH-010 Excluir conta', () => {
  it('[RF-IDF-AUTH-010] Itens no perfil', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    // "Sair da família" keeps the account; "Excluir conta" needs a recent reauthentication.
    const stale = await h.send(PEOPLE.marina, 'DeleteUserAccount', {}, { authTime: nowSeconds(h) - 3600 });
    expect(stale.status).toBe(403);
    expect(stale.body.code).toBe('reauthentication-required');
    await h.ok(PEOPLE.marina, 'LeaveFamily', { familyId });
    expect(h.repo.users.get(PEOPLE.marina.userId)).toBeDefined();
  });

  it('[RF-IDF-AUTH-010] Excluir conta', async () => {
    const h = await makeHarness();
    const { familyId, marinaId } = await h.familyWithMembers();
    const result = await h.ok(PEOPLE.marina, 'DeleteUserAccount', {}, { authTime: nowSeconds(h) - 60 });
    expect(result).toEqual({ familyDeleted: false });
    expect(h.repo.users.has(PEOPLE.marina.userId)).toBe(false);
    expect(h.member(familyId, marinaId)).toBeUndefined();
    expect(h.eventTypes().slice(-2)).toEqual(['MemberLeft', 'UserAccountDeleted']);
  });

  it('[RF-IDF-AUTH-010] C05 Conta com senha: recusada com o login antigo, exclui com a sessão que a senha atual acabou de criar', async () => {
    const h = await makeHarness();
    await h.familyWithMembers();
    const old = await h.send(PEOPLE.marina, 'DeleteUserAccount', {}, { authTime: nowSeconds(h) - 301 });
    expect([old.status, old.body.code]).toEqual([403, 'reauthentication-required']);
    expect(h.repo.users.has(PEOPLE.marina.userId)).toBe(true);
    await h.ok(PEOPLE.marina, 'DeleteUserAccount', {}, { authTime: nowSeconds(h) });
    expect(h.repo.users.has(PEOPLE.marina.userId)).toBe(false);
  });

  it('[RF-IDF-AUTH-010] Único administrador ou único adulto ativo', async () => {
    const h = await makeHarness();
    const { familyId } = await h.familyWithMembers();
    // Guilherme is the only admin (Marina is an adult member): deleting the account deletes the family (PQ-204).
    const result = await h.ok(PEOPLE.guilherme, 'DeleteUserAccount', {}, { authTime: nowSeconds(h) });
    expect(result).toEqual({ familyDeleted: true });
    expect(h.family(familyId)).toBeUndefined();
    expect(h.repo.users.get(PEOPLE.marina.userId)?.familyId).toBeUndefined();
    expect(h.eventTypes().slice(-3)).toEqual(['MemberLeft', 'FamilyDeleted', 'UserAccountDeleted']);
  });

  it('[RF-IDF-AUTH-010] Dependente com conta vinculada', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
    const refused = await h.send(PEOPLE.lia, 'DeleteUserAccount', {}, { authTime: nowSeconds(h) });
    expect(refused.status).toBe(403);
    expect(refused.body.code).toBe('dependent-cannot-delete-account');
    expect(h.repo.users.has(PEOPLE.lia.userId)).toBe(true);
  });
});
