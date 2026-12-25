// The management queries over HTTP, with the session, the reason and the trail of `@mfp/admin-kit`.
import AdminGetFamily from '@mfp/contracts/family/admin/queries/AdminGetFamily.v1.json' with { type: 'json' };
import AdminGetUser from '@mfp/contracts/family/admin/queries/AdminGetUser.v1.json' with { type: 'json' };
import AdminSearchAccounts from '@mfp/contracts/family/admin/queries/AdminSearchAccounts.v1.json' with { type: 'json' };
import { queryOperation } from '@mfp/admin-kit';
import { DEV_CLAIMS_HEADER, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { ulid } from '@mfp/service-kit';
import { InMemoryExports } from '@mfp/service-kit/local';
import { describe, expect, it } from 'vitest';
import { MemoryTimeline } from '../src/adapters/outbound/memory/memory-timeline.ts';
import { buildAdminApp } from '../src/main/admin-app.ts';
import { PEOPLE, makeHarness, queryUrl, testConfig } from './helpers.ts';

const REASON = { category: 'support', text: 'Caso 4821' };
const MCP_CLIENT = 'claude-code';

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.commands.familyWithMembers();
  await h.sync();
  const trail = new MemoryAuditWriter();
  const logs: string[] = [];
  const { clock } = h.commands;
  const app = buildAdminApp(
    {
      config: { ...testConfig, logLevel: 'info' },
      directory: h.views,
      exports: new InMemoryExports(),
      devices: {},
      timeline: new MemoryTimeline(),
      trail,
      admin: { claims: headerClaims, operators: localOperatorAccounts, channels: { [LOCAL_WEB_CLIENT]: 'web', [MCP_CLIENT]: 'mcp' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail, clock, ids: { next: () => ulid() } },
    },
    { logStream: { write: (line) => void logs.push(line) } },
  );
  const query = async (name: string, params: Record<string, string>, sensitive?: object, as = 'bia', clientId = LOCAL_WEB_CLIENT) => {
    const answer = await app.inject({
      method: 'GET',
      url: queryUrl(name, params),
      headers: {
        [DEV_CLAIMS_HEADER]: devClaims(as, clock.now(), clientId),
        ...(sensitive ? { 'x-mfp-admin-params': Buffer.from(JSON.stringify(sensitive)).toString('base64url') } : {}),
      },
    });
    return { status: answer.statusCode, body: answer.json() };
  };
  return { ids, trail, logs, query };
};

describe('policy of the management queries', () => {
  it('[RF-BKO-API-002] C02 asks the reason of each record, in the header and never in the URL', () => {
    for (const [contract, id] of [[AdminGetFamily, 'familyId'], [AdminGetUser, 'userId']] as const) {
      const operation = queryOperation(contract);
      expect(operation.reasonRequired({ [id]: '1' })).toBe(true);
      expect(Object.keys(operation.input.properties as object)).not.toContain('reason');
      expect(Object.keys(operation.headerInput?.properties ?? {})).toEqual(['reason']);
    }
    expect(queryOperation(AdminSearchAccounts).reasonRequired({ term: 'marina' })).toBe(false);
  });
});

describe('management queries', () => {
  it('[RF-BKO-VISAO-001] C05 records each search with the term, which never reaches the logs', async () => {
    const { trail, logs, query } = await setup();
    const { status, body } = await query('AdminSearchAccounts', { kind: 'user' }, { term: 'marina@example.test' });
    expect([status, body.items.length]).toEqual([200, 1]);
    expect(trail.records).toMatchObject([{ operation: 'AdminSearchAccounts', operatorId: 'bia', term: 'marina@example.test', result: 'done' }]);
    expect(logs.length).toBeGreaterThan(0);
    expect(logs.join('')).not.toContain('marina');
  });

  it('[RF-BKO-API-002] C01 answers the record of a family, and records it with the reason', async () => {
    const { ids, trail, logs, query } = await setup();
    const { status, body } = await query('AdminGetFamily', { familyId: ids.familyId }, { reason: REASON });
    expect(status).toBe(200);
    expect(body.members.map((m: { displayName: string }) => m.displayName)).toEqual(['Guilherme Silva', 'Marina', 'Lia']);
    expect(trail.records).toMatchObject([
      { operation: 'AdminGetFamily', target: { type: 'family', id: ids.familyId, label: 'Família de Guilherme' }, familyId: ids.familyId, reason: REASON, result: 'done' },
    ]);
    await query('AdminGetUser', { userId: PEOPLE.marina.userId }, { reason: REASON });
    expect(trail.records.at(-1)).toMatchObject({ target: { type: 'user', id: PEOPLE.marina.userId, label: 'Marina' }, familyId: ids.familyId, result: 'done' });
    expect(logs.join('')).not.toMatch(/Caso 4821|Marina|example\.test/);
  });

  it('[RF-BKO-AUDIT-001] C02 Leitura pelo MCP: keeps the channel, the client and the reason of the reading', async () => {
    const { ids, trail, query } = await setup();
    expect((await query('AdminGetFamily', { familyId: ids.familyId }, { reason: REASON }, 'bia', MCP_CLIENT)).status).toBe(200);
    expect(trail.records).toMatchObject([{ operation: 'AdminGetFamily', operatorId: 'bia', channel: 'mcp', clientId: MCP_CLIENT, familyId: ids.familyId, reason: REASON, result: 'done' }]);
  });

  it('[RF-BKO-API-002] C02 refuses a record without a reason', async () => {
    const { ids, trail, query } = await setup();
    for (const [name, params] of [['AdminGetFamily', { familyId: ids.familyId }], ['AdminGetUser', { userId: PEOPLE.marina.userId }]] as const) {
      expect(await query(name, params)).toMatchObject({ status: 400, body: { code: 'reason_required' } });
    }
    expect(trail.records).toMatchObject([{ result: 'refused' }, { result: 'refused' }]);
  });

  it('[RF-BKO-VISAO-002] C03 refuses who only curates the catalog', async () => {
    const { query } = await setup();
    expect(await query('AdminSearchAccounts', {}, { term: 'marina' }, 'caio')).toMatchObject({ status: 403, body: { code: 'role_not_allowed' } });
    expect(await query('AdminGetUser', { userId: PEOPLE.marina.userId }, { reason: REASON }, 'caio')).toMatchObject({ status: 403 });
  });
});
