// Who has the MCP of the families, over HTTP and from the real state of the command side.
import { DEV_CLAIMS_HEADER, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import AdminListMemberMcpAccess from '@mfp/contracts/family/admin/queries/AdminListMemberMcpAccess.v1.json' with { type: 'json' };
import type { CloudEvent } from '@mfp/contracts';
import { InMemoryExports } from '@mfp/service-kit/local';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { makeAdmin } from '../../command-side/tests/admin-helpers.ts';
import { appendOnce } from '../src/adapters/outbound/trail/append-once.ts';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { MemoryTimeline } from '../src/adapters/outbound/memory/memory-timeline.ts';
import { MCP_ACCESS_PAGE, createAdminMcpAccess } from '../src/application/admin-mcp-access.ts';
import { createSystemTrail } from '../src/application/system-trail.ts';
import type { FamilyView, UserView } from '../src/domain/views.ts';
import { buildAdminApp } from '../src/main/admin-app.ts';
import { PEOPLE, makeHarness, queryUrl, testConfig } from './helpers.ts';

const RAFA = { as: 'rafa' };
const DAY = 24 * 60 * 60_000;
const validate = new Ajv2020({ strict: false, validateFormats: false }).compile(AdminListMemberMcpAccess.properties.result);

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.commands.familyWithMembers();
  const admin = makeAdmin(h.commands);
  const { clock } = h.commands;
  const trail = new MemoryAuditWriter();
  let seq = 0;
  const app = buildAdminApp({
    config: testConfig, directory: h.views, devices: {}, timeline: new MemoryTimeline(), trail, exports: new InMemoryExports(),
    admin: { claims: headerClaims, operators: localOperatorAccounts, channels: { [LOCAL_WEB_CLIENT]: 'web' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail, clock, ids: { next: () => `01READ${++seq}` } },
  });
  const query = async (name: string, params: Record<string, string>, as: string) => {
    const answer = await app.inject({
      method: 'GET', url: queryUrl(name, params),
      headers: { [DEV_CLAIMS_HEADER]: devClaims(as, clock.now()), 'x-mfp-admin-params': Buffer.from(JSON.stringify({ reason: { category: 'support', text: 'Caso 1' } })).toString('base64url') },
    });
    return { status: answer.statusCode, body: answer.json(), text: answer.body };
  };
  const list = async (params: Record<string, string> = {}, as = 'bia') => {
    await h.sync();
    return query('AdminListMemberMcpAccess', params, as);
  };
  const change = (name: 'Grant' | 'Revoke', memberId: string) => admin.act(`Admin${name}MemberMcpAccess`, { familyId: ids.familyId, memberId }, RAFA);
  const later = (ms: number) => void (clock.current = new Date(clock.current.getTime() + ms));
  return { h, ids, admin, clock, trail, query, list, change, later };
};

describe('[RF-BKO-MCPMEM-003] who has access to the MCP', () => {
  it('[RF-BKO-MCPMEM-003] C01 Lista: each member, the family, who granted it, when and the last use', async () => {
    const { h, ids, clock, trail, list, change, later } = await setup();
    await change('Grant', ids.guilhermeId);
    later(DAY);
    await change('Grant', ids.marinaId);
    const used = new Date(clock.now().getTime() + 60_000).toISOString();
    h.views.mcpUses.push(
      { userId: PEOPLE.marina.userId, connectionId: 'J1', lastUsedAt: used },
      { userId: PEOPLE.marina.userId, connectionId: 'J2', lastUsedAt: clock.now().toISOString() },
      // Of an access that was granted and revoked before this one.
      { userId: PEOPLE.guilherme.userId, connectionId: 'J0', lastUsedAt: '2020-01-01T00:00:00.000Z' },
    );
    const { status, body } = await list();
    expect(status).toBe(200);
    expect(validate(body), JSON.stringify(validate.errors)).toBe(true);
    const family = { familyId: ids.familyId, familyName: 'Família de Guilherme', status: 'granted', grantedBy: 'Rafa', connectedClients: 0 };
    expect(body).toEqual({
      items: [
        { ...family, memberId: ids.marinaId, userId: PEOPLE.marina.userId, memberName: 'Marina', grantedAt: clock.now().toISOString(), lastUsedAt: used },
        { ...family, memberId: ids.guilhermeId, userId: PEOPLE.guilherme.userId, memberName: 'Guilherme Silva', grantedAt: new Date(clock.now().getTime() - DAY).toISOString(), lastUsedAt: null },
      ],
      nextCursor: null,
    });
    expect(trail.records.at(-1)).toMatchObject({ operation: 'AdminListMemberMcpAccess', operatorId: 'bia', result: 'done' });
  });

  it('[RF-BKO-MCPMEM-003] C01 a curator does not see it', async () => {
    const { list } = await setup();
    expect(await list({}, 'caio')).toMatchObject({ status: 403, body: { code: 'role_not_allowed' } });
  });

  it('[RF-BKO-MCPMEM-003] C02 Sem conteúdo: only counts the clients, with no name nor e-mail', async () => {
    const { h, ids, list, change } = await setup();
    await change('Grant', ids.marinaId);
    const user = h.commands.repo.users.get(PEOPLE.marina.userId);
    if (!user?.mcpAccess) throw new Error('not granted');
    h.commands.repo.users.set(user.userId, { ...user, mcpAccess: { ...user.mcpAccess, clients: [{ connectionId: 'J-SECRET', name: 'Cliente da Marina', connectedAt: user.mcpAccess.grantedAt }] } });
    const { body, text } = await list();
    expect(body.items).toMatchObject([{ connectedClients: 1 }]);
    expect(text).not.toMatch(/J-SECRET|Cliente da Marina|example\.test/);
  });

  it('[RF-BKO-MCPMEM-003] C03 Histórico de um membro: what was granted and revoked, newest first, with the reasons', async () => {
    const { ids, admin, trail, list, change, later } = await setup();
    await change('Grant', ids.marinaId);
    later(DAY);
    await admin.act('AdminBlockUser', { userId: PEOPLE.marina.userId });
    const { body } = await list({ memberId: ids.marinaId });
    expect(validate(body), JSON.stringify(validate.errors)).toBe(true);
    expect(body.items).toMatchObject([{
      memberId: ids.marinaId, status: 'not_granted', grantedBy: null, grantedAt: null,
      history: [{ change: 'revoked', cause: 'user-blocked', by: null, reason: null, channel: null }, { change: 'granted', cause: 'operator', by: 'Rafa', reason: { category: 'abuse', text: 'Caso 4821' }, channel: 'web' }],
    }]);
    expect(trail.records.at(-1)).toMatchObject({ target: { type: 'member', id: ids.marinaId, label: 'Marina' }, familyId: ids.familyId });
    expect((await list({ memberId: ids.guilhermeId })).body.items).toMatchObject([{ status: 'not_granted', history: [] }]);
    const byAccount = await list({ userId: PEOPLE.marina.userId });
    expect(byAccount.body).toEqual(body);
    expect(trail.records.at(-1)).toMatchObject({ target: { type: 'member', id: ids.marinaId, label: 'Marina' }, familyId: ids.familyId });
    expect((await list({ userId: PEOPLE.marina.userId, memberId: ids.guilhermeId })).body.items).toEqual([]);
    expect((await list({ userId: 'nobody' })).body.items).toEqual([]);
    expect(trail.records.at(-1)).toMatchObject({ target: { type: 'user', id: 'nobody' } });
    // A dependent has no account to grant it to.
    expect((await list({ memberId: ids.liaId })).body).toEqual({ items: [], nextCursor: null });
  });

  it('[RF-BKO-MCPMEM-003] C04 nobody has it: the list is empty', async () => {
    const { list } = await setup();
    expect((await list()).body).toEqual({ items: [], nextCursor: null });
  });

  it('[RF-BKO-MCPMEM-003] pages without losing or repeating one, also with equal times', async () => {
    const total = MCP_ACCESS_PAGE + 20;
    const people = Array.from({ length: total }, (_, i) => String(i).padStart(3, '0'));
    const at = '2026-12-01T00:00:00.000Z';
    const users = people.map((n) => ({ userId: `U${n}`, familyId: 'F', memberId: `M${n}`, mcpAccess: { grantId: n, grantedAt: at, grantedBy: 'Rafa', clients: [] } }) as unknown as UserView);
    const family = { familyId: 'F', name: 'Grande', members: people.map((n) => ({ memberId: `M${n}`, displayName: n })) } as unknown as FamilyView;
    const read = createAdminMcpAccess({ listAccounts: async () => ({ families: [family], users, accesses: [], mcpUses: [] }), getUser: async () => undefined });
    const first = await read({});
    const second = await read({ cursor: first.nextCursor as string });
    expect([first.items.length, second.items.length, second.nextCursor]).toEqual([MCP_ACCESS_PAGE, 20, null]);
    expect(new Set([...first.items, ...second.items].map((i) => i.userId)).size).toBe(total);
    await expect(read({ cursor: 'nonsense' })).rejects.toMatchObject({ code: 'validation-failed' });
  });

  it('reads the uses apart from the accounts, and deletes them with the account', async () => {
    const sent: Array<{ Key?: unknown }> = [];
    const items = [
      { PK: 'USER#U1', SK: 'VIEW', userId: 'U1', email: 'a@example.test' },
      { PK: 'USER#U1', SK: 'MCPUSE#J1', connectionId: 'J1', lastUsedAt: '2026-01-01T00:00:00.000Z' },
      { PK: 'USER#U1', SK: 'ACCESS#c1', userId: 'U1', clientId: 'c1', lastUsedAt: '2026-01-01T00:00:00.000Z' },
    ];
    const model = new DynamoReadModel({ send: async (command) => (sent.push((command as { input: object }).input), { Items: items }) }, 'table');
    const { users, accesses, mcpUses } = await model.listAccounts();
    expect([users.length, accesses.length]).toEqual([1, 1]);
    expect(mcpUses).toEqual([{ userId: 'U1', connectionId: 'J1', lastUsedAt: '2026-01-01T00:00:00.000Z' }]);
    await model.deleteUser('U1');
    expect(sent.slice(2).map((s) => s.Key)).toEqual([{ PK: 'USER#U1', SK: 'MCPUSE#J1' }, { PK: 'USER#U1', SK: 'ACCESS#c1' }, { PK: 'USER#U1', SK: 'VIEW' }]);
  });
});

describe('[RF-BKO-MCPMEM-002] the end by itself in the trail', () => {
  it('[RF-BKO-MCPMEM-002] C03 Fim automático: recorded as done by the system, and shown so in the timeline', async () => {
    const { h, ids, admin, trail, change, query } = await setup();
    await change('Grant', ids.marinaId);
    await admin.act('AdminBlockUser', { userId: PEOPLE.marina.userId });
    await h.sync();
    const record = createSystemTrail(trail);
    for (const event of h.commands.repo.outbox) await record(event as CloudEvent);
    expect(trail.records).toMatchObject([{
      operation: 'AdminRevokeMemberMcpAccess', operatorId: 'system', roles: [], result: 'done', target: { type: 'member', id: ids.marinaId }, familyId: ids.familyId,
      changes: [{ field: 'mcpAccess', before: 'granted', after: 'not_granted' }, { field: 'cause', after: 'user-blocked' }],
    }]);
    const { body } = await query('AdminGetFamilyTimeline', { familyId: ids.familyId, types: 'account' }, 'bia');
    expect(body.items).toMatchObject([{ type: 'account', event: 'AdminRevokeMemberMcpAccess', actor: { type: 'system', name: null }, channel: null, subjectMemberId: ids.marinaId }]);
    expect((await query('AdminGetFamilyTimeline', { familyId: ids.familyId, types: 'team' }, 'bia')).body.items).toEqual([]);
  });

  it('[RF-BKO-MCPMEM-002] C03 leaves to the command what an operator did, and records a redelivery once', async () => {
    const { h, ids, trail, change } = await setup();
    await change('Grant', ids.marinaId);
    await change('Revoke', ids.marinaId);
    const record = createSystemTrail(trail);
    for (const event of h.commands.repo.outbox) expect(await record(event as CloudEvent)).toBe('ignored');
    const failing = (name: string) => appendOnce({ append: () => Promise.reject(Object.assign(new Error(name), { name })) });
    const some = {} as Parameters<ReturnType<typeof failing>['append']>[0];
    await expect(failing('ConditionalCheckFailedException').append(some)).resolves.toBeUndefined();
    await expect(failing('ThrottlingException').append(some)).rejects.toThrow('ThrottlingException');
  });
});
