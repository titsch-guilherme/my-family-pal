import { describe, expect, it } from 'vitest';
import type { UserAccount } from '../src/domain/model.ts';
import { REASON, makeAdmin } from './admin-helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const RAFA = { as: 'rafa' };
const DAY = 24 * 60 * 60_000;

/** Family whose adults have the MCP; `connect` puts a client in the account, as the MCP server of the families does. */
const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  const admin = makeAdmin(h);
  const account = (userId: string) => h.repo.users.get(userId) as UserAccount;
  const grant = (memberId: string) => admin.act('AdminGrantMemberMcpAccess', { familyId: ids.familyId, memberId }, RAFA);
  const revoke = (memberId: string, who: { as: string; signedInAt?: Date } = RAFA) => admin.act('AdminRevokeMemberMcpAccess', { familyId: ids.familyId, memberId }, who);
  const connect = (userId: string, connectionId: string) => {
    const user = account(userId);
    if (!user.mcpAccess) throw new Error('The access was not granted.');
    h.repo.users.set(userId, { ...user, mcpAccess: { ...user.mcpAccess, clients: [...user.mcpAccess.clients, { connectionId, name: 'Claude', connectedAt: h.clock.now().toISOString() }] } });
  };
  await grant(ids.guilhermeId);
  await grant(ids.marinaId);
  connect(PEOPLE.marina.userId, 'J1');
  const ended = () => h.repo.outbox.filter((event) => event.type === 'mfp.family.MemberMcpAccessRevoked.v1');
  return { h, ids, admin, account, grant, revoke, connect, ended };
};

describe('[RF-BKO-MCPMEM-002] revoke the MCP of a member', () => {
  it('[RF-BKO-MCPMEM-002] C01 Retirar: disconnects every client in the same write', async () => {
    const { h, ids, admin, account, revoke, connect, ended } = await setup();
    connect(PEOPLE.marina.userId, 'J2');
    const { preview, done } = await revoke(ids.marinaId);
    expect(preview.body.result.effect).toContain('param na próxima chamada');
    expect(done).toMatchObject({ status: 200, body: { result: { disconnectedClients: 2 } } });
    const at = h.clock.now().toISOString();
    expect(account(PEOPLE.marina.userId).mcpAccess).toBeUndefined();
    expect(account(PEOPLE.marina.userId).mcpClosedConnections).toEqual([{ connectionId: 'J1', closedAt: at }, { connectionId: 'J2', closedAt: at }]);
    expect(account(PEOPLE.guilherme.userId).mcpAccess).toBeDefined();
    expect(ended()).toMatchObject([{ actortype: 'admin', data: { familyId: ids.familyId, memberId: ids.marinaId, userId: PEOPLE.marina.userId, cause: 'operator' } }]);
    expect(admin.trail.records.at(-1)).toMatchObject({ operation: 'AdminRevokeMemberMcpAccess', operatorId: 'rafa', reason: REASON, result: 'done', changes: [{ field: 'mcpAccess', before: 'granted', after: 'not_granted' }] });
  });

  it('[RF-BKO-MCPMEM-002] C01 does not ask for the passkey, and is only for the platform administrator', async () => {
    const { h, ids, revoke } = await setup();
    expect((await revoke(ids.marinaId, { as: 'bia' })).preview).toMatchObject({ status: 403, body: { code: 'role_not_allowed' } });
    expect((await revoke(ids.marinaId, { as: 'rafa', signedInAt: new Date(h.clock.now().getTime() - 60 * 60_000) })).done.status).toBe(200);
    expect((await revoke(ids.marinaId)).done).toMatchObject({ status: 409, body: { code: 'mcp-access-not-granted' } });
    expect((await revoke(ids.liaId)).done).toMatchObject({ status: 409, body: { code: 'mcp-access-not-granted' } });
  });

  it('[RF-BKO-MCPMEM-002] C02 Liberar de novo: starts with no client, and the old sign-ins stay closed for 31 days', async () => {
    const { h, ids, account, grant, revoke, connect } = await setup();
    const before = account(PEOPLE.marina.userId).mcpAccess?.grantId;
    await revoke(ids.marinaId);
    await grant(ids.marinaId);
    const again = account(PEOPLE.marina.userId);
    expect(again.mcpAccess?.clients).toEqual([]);
    expect(again.mcpAccess?.grantId).not.toBe(before);
    expect(again.mcpClosedConnections?.map((c) => c.connectionId)).toEqual(['J1']);
    expect(again.mcpAccessHistory).toMatchObject([
      { change: 'granted', cause: 'operator', by: 'Rafa', reason: REASON, channel: 'web' },
      { change: 'revoked', cause: 'operator', by: 'Rafa', reason: REASON, channel: 'web' },
      { change: 'granted' },
    ]);
    h.clock.current = new Date(h.clock.current.getTime() + 31 * DAY);
    connect(PEOPLE.marina.userId, 'J3');
    await revoke(ids.marinaId);
    expect(account(PEOPLE.marina.userId).mcpClosedConnections?.map((c) => c.connectionId)).toEqual(['J3']);
  });

  it('[RF-BKO-MCPMEM-002] C03 Fim automático: leaving, being removed or blocked ends it, as done by the system', async () => {
    const leave = async ({ h, ids }: Awaited<ReturnType<typeof setup>>) => void (await h.ok(PEOPLE.marina, 'LeaveFamily', { familyId: ids.familyId }));
    const remove = async ({ h, ids }: Awaited<ReturnType<typeof setup>>) => void (await h.ok(PEOPLE.guilherme, 'RemoveMember', { familyId: ids.familyId, memberId: ids.marinaId }));
    const block = async ({ admin }: Awaited<ReturnType<typeof setup>>) => void (await admin.act('AdminBlockUser', { userId: PEOPLE.marina.userId }));
    for (const [end, cause] of [[leave, 'member-left'], [remove, 'member-removed'], [block, 'user-blocked']] as const) {
      const s = await setup();
      await end(s);
      expect(s.account(PEOPLE.marina.userId).mcpAccess, cause).toBeUndefined();
      expect(s.account(PEOPLE.marina.userId).mcpClosedConnections, cause).toMatchObject([{ connectionId: 'J1' }]);
      const [event, ...rest] = s.ended();
      expect(rest).toEqual([]);
      expect(event).toMatchObject({ actortype: 'system', familyid: s.ids.familyId, data: { familyId: s.ids.familyId, memberId: s.ids.marinaId, userId: PEOPLE.marina.userId, cause } });
      expect(event).not.toHaveProperty('actorid');
      expect(s.account(PEOPLE.guilherme.userId).mcpAccess, cause).toBeDefined();
    }
  });

  it('[RF-BKO-MCPMEM-002] C03 the end of the account and of the family ends it too', async () => {
    const { h, account, ended, admin } = await setup();
    const privacyRequest = { number: 'LGPD-1', receivedAt: h.clock.now().toISOString().slice(0, 10) };
    const erase = (userId: string) => admin.act('AdminDeleteUserAccount', { userId, privacyRequest }, RAFA);
    expect((await erase(PEOPLE.marina.userId)).done.status).toBe(200);
    expect(ended().map((e) => (e.data as { cause: string }).cause)).toEqual(['account-deleted']);
    expect(account(PEOPLE.marina.userId)).toBeUndefined();
    expect((await erase(PEOPLE.guilherme.userId)).done.status).toBe(200);
    expect(ended().map((e) => [e.actortype, (e.data as { cause: string }).cause])).toEqual([['system', 'account-deleted'], ['system', 'account-deleted']]);
  });

  it('[RF-BKO-MCPMEM-002] C03 blocking again after unblocking does not bring the access back', async () => {
    const { admin, account, ended } = await setup();
    await admin.act('AdminBlockUser', { userId: PEOPLE.marina.userId });
    await admin.act('AdminUnblockUser', { userId: PEOPLE.marina.userId });
    expect(account(PEOPLE.marina.userId).mcpAccess).toBeUndefined();
    expect(account(PEOPLE.marina.userId).mcpAccessHistory?.at(-1)).toMatchObject({ change: 'revoked', cause: 'user-blocked', by: null, reason: null, channel: null });
    await admin.act('AdminBlockUser', { userId: PEOPLE.marina.userId });
    expect(ended()).toHaveLength(1);
  });
});
