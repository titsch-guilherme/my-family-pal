import { LOCAL_WEB_CLIENT } from '@mfp/admin-kit/local';
import { describe, expect, it } from 'vitest';
import { REASON, makeAdmin } from './admin-helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const GRANT = 'AdminGrantMemberMcpAccess';
/** Only the platform administrator grants. */
const RAFA = { as: 'rafa' };

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  const member = (memberId: string) => ({ familyId: ids.familyId, memberId });
  const account = (userId: string) => h.repo.users.get(userId);
  return { h, ids, member, account, admin: makeAdmin(h) };
};

describe('[RF-BKO-MCPMEM-001] grant the MCP to a member', () => {
  it('[RF-BKO-MCPMEM-001] C01 Liberar: says what it opens before, and keeps when and who granted it', async () => {
    const { h, ids, member, account, admin } = await setup();
    const { preview, done } = await admin.act(GRANT, member(ids.guilhermeId), RAFA);
    expect(preview.body.result).toMatchObject({ target: { type: 'member', id: ids.guilhermeId, label: 'Guilherme Silva' }, effect: expect.stringContaining('inclusive os de saúde') });
    const at = h.clock.now().toISOString();
    expect(done).toMatchObject({ status: 200, body: { result: { grantedAt: at } } });
    expect(account(PEOPLE.guilherme.userId)?.mcpAccess).toEqual({ grantId: expect.any(String), grantedAt: at, grantedBy: 'Rafa', clients: [] });
    expect(h.repo.outbox.at(-1)).toMatchObject({
      type: 'mfp.family.MemberMcpAccessGranted.v1', actortype: 'admin', familyid: ids.familyId,
      data: { familyId: ids.familyId, memberId: ids.guilhermeId, userId: PEOPLE.guilherme.userId },
    });
  });

  it('[RF-BKO-MCPMEM-001] C01 asks for a passkey used just now, and the preview alone changes nothing', async () => {
    const { h, ids, member, account, admin } = await setup();
    const { preview, confirmation } = await admin.act(GRANT, member(ids.guilhermeId), { ...RAFA, signedInAt: new Date(h.clock.now().getTime() - 6 * 60_000) });
    expect(preview.status).toBe(200);
    expect(account(PEOPLE.guilherme.userId)?.mcpAccess).toBeUndefined();
    expect((await admin.send(GRANT, confirmation, { ...RAFA, signedInAt: new Date(h.clock.now().getTime() - 6 * 60_000) })).status).not.toBe(200);
    expect(account(PEOPLE.guilherme.userId)?.mcpAccess).toBeUndefined();
  });

  it('[RF-BKO-MCPMEM-001] C02 Só aquele membro: nobody else in the family gets it', async () => {
    const { ids, member, account, admin } = await setup();
    await admin.act(GRANT, member(ids.guilhermeId), RAFA);
    expect(account(PEOPLE.marina.userId)?.mcpAccess).toBeUndefined();
  });

  it('[RF-BKO-MCPMEM-001] C04 Dependente: refuses who is not an active adult with an account', async () => {
    const { h, ids, member, admin } = await setup();
    const refused = { status: 422, body: { code: 'mcp-access-not-allowed' } };
    expect((await admin.act(GRANT, member(ids.liaId), RAFA)).done).toMatchObject(refused);
    const { memberId: pending } = await h.ok<{ memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId: ids.familyId, invitedName: 'Pedro' });
    expect((await admin.act(GRANT, member(pending), RAFA)).done).toMatchObject(refused);
    expect((await admin.act(GRANT, member('M-NONE'), RAFA)).done).toMatchObject({ status: 404, body: { code: 'member-not-found' } });
    await admin.act('AdminBlockUser', { userId: PEOPLE.marina.userId });
    expect((await admin.act(GRANT, member(ids.marinaId), RAFA)).done).toMatchObject({ status: 409, body: { code: 'account-blocked' } });
    expect(h.eventTypes()).not.toContain('MemberMcpAccessGranted');
  });

  it('[RF-BKO-MCPMEM-001] C05 Suporte não libera: neither support nor a curator', async () => {
    const { ids, member, account, admin } = await setup();
    for (const as of ['bia', 'caio']) expect((await admin.act(GRANT, member(ids.guilhermeId), { as })).preview).toMatchObject({ status: 403, body: { code: 'role_not_allowed' } });
    expect(account(PEOPLE.guilherme.userId)?.mcpAccess).toBeUndefined();
  });

  it('[RF-BKO-MCPMEM-001] C06 Trilha: the member, the reason, the operator, the channel and the time', async () => {
    const { h, ids, member, admin } = await setup();
    await admin.act(GRANT, member(ids.guilhermeId), RAFA);
    expect(admin.trail.records.at(-1)).toMatchObject({
      operation: GRANT, operatorId: 'rafa', channel: 'web', clientId: LOCAL_WEB_CLIENT, at: h.clock.now(), reason: REASON, result: 'done', recentPasskey: true,
      target: { type: 'member', id: ids.guilhermeId, label: 'Guilherme Silva' }, familyId: ids.familyId, changes: [{ field: 'mcpAccess', before: 'not_granted', after: 'granted' }],
    });
  });

  it('[RF-BKO-MCPMEM-001] granting twice is refused, and does not reset the first', async () => {
    const { ids, member, account, admin } = await setup();
    await admin.act(GRANT, member(ids.guilhermeId), RAFA);
    const first = account(PEOPLE.guilherme.userId)?.mcpAccess;
    expect((await admin.act(GRANT, member(ids.guilhermeId), RAFA)).done).toMatchObject({ status: 409, body: { code: 'mcp-access-already-granted' } });
    expect(account(PEOPLE.guilherme.userId)?.mcpAccess).toEqual(first);
  });
});
