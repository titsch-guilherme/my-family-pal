// Search and export of the audit trail over HTTP, with the trail in memory (RF-BKO-AUDIT-002, RN-BKO-AUDIT-003).
import AdminExportAuditLog from '@mfp/contracts/backoffice/admin/commands/AdminExportAuditLog.v1.json' with { type: 'json' };
import AdminSearchAuditLog from '@mfp/contracts/backoffice/admin/queries/AdminSearchAuditLog.v1.json' with { type: 'json' };
import type { AuditRecord } from '@mfp/admin-kit/core';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';
import { toCsv } from '../src/application/csv.ts';
import { MINUTE, REASON, START, makeApi } from './helpers.ts';

const DAY = 24 * 60 * MINUTE;
const FAMILY = 'family-guilherme';
const ago = (ms: number): Date => new Date(START.getTime() - ms);

let seq = 0;
const event = (over: Partial<AuditRecord> = {}): AuditRecord => {
  const id = `a${String(++seq).padStart(4, '0')}`;
  return {
    id, at: ago(DAY), operatorId: 'bia', roles: ['support'], channel: 'web', clientId: 'local-web', operation: 'AdminGetMember',
    target: { type: 'member', id: 'member-1', label: 'Téo' }, familyId: FAMILY, result: 'done', correlationId: `c-${id}`, ...over,
  };
};

const withTrail = async (...records: AuditRecord[]) => {
  const api = await makeApi();
  api.trail.records.push(...records);
  const search = async (as: string, params: Record<string, string> = {}) => {
    const answer = await api.query(as, 'AdminSearchAuditLog', { search: `?${new URLSearchParams(params)}` });
    return { status: answer.statusCode, code: answer.json().code, items: answer.json().items as Record<string, unknown>[], nextCursor: answer.json().nextCursor as string | null };
  };
  const ids = async (as: string, params?: Record<string, string>) => (await search(as, params)).items.map((i) => i.auditId);
  return { ...api, search, ids };
};
const period = { from: ago(30 * DAY).toISOString(), to: START.toISOString() };

describe('searching the trail (RF-BKO-AUDIT-002)', () => {
  it('C01 finds everything done to a family in 30 days, by every operator and in every channel', async () => {
    const wanted = [
      event({ at: ago(1 * DAY) }),
      event({ at: ago(2 * DAY), operatorId: 'rafa', roles: ['platform-admin'], channel: 'api', operation: 'AdminBlockFamily', target: { type: 'family', id: FAMILY, label: 'Família de Guilherme' }, reason: REASON }),
      event({ at: ago(29 * DAY), operatorId: 'caio', channel: 'mcp', result: 'refused', code: 'role_not_allowed' }),
    ];
    const api = await withTrail(...wanted, event({ at: ago(31 * DAY) }), event({ familyId: 'another', target: { type: 'family', id: 'another' } }));
    const { items } = await api.search('rafa', { ...period, targetId: FAMILY });
    expect(items.map((i) => i.auditId)).toEqual(wanted.map((r) => r.id));
    expect(items[1]).toMatchObject({ channel: 'api', target: { type: 'family', id: FAMILY, label: 'Família de Guilherme' }, reason: REASON, outcome: 'done', errorCode: null });
    expect(items[2]).toMatchObject({ channel: 'mcp', outcome: 'refused', errorCode: 'role_not_allowed' });
  });

  it('C01 combines operator, operation, channel, period and only the actions', async () => {
    const [read, block, api, old] = [
      event(), event({ operation: 'AdminBlockUser', at: ago(2 * DAY) }), event({ operatorId: 'caio', channel: 'api', at: ago(3 * DAY) }), event({ at: ago(8 * DAY) }),
    ];
    const t = await withTrail(read, block, api, old);
    // Seven days when no period is asked.
    expect(await t.ids('rafa')).toEqual([read.id, block.id, api.id]);
    expect(await t.ids('rafa', { operatorId: 'caio' })).toEqual([api.id]);
    expect(await t.ids('rafa', { operation: 'AdminBlockUser' })).toEqual([block.id]);
    expect(await t.ids('rafa', { channel: 'web', operatorId: 'bia', from: period.from })).toEqual([read.id, block.id, old.id]);
    expect(await t.ids('rafa', { onlyActions: 'true', operatorId: 'bia' })).toEqual([block.id]);
    expect(await t.ids('rafa', { from: ago(3 * DAY).toISOString(), to: ago(2 * DAY).toISOString() })).toEqual([block.id, api.id]);
  });

  it('C02 shows support and curators only what they did, whatever they ask for', async () => {
    const [own, other] = [event(), event({ operatorId: 'rafa' })];
    const t = await withTrail(own, other);
    expect(await t.ids('bia')).toEqual([own.id]);
    expect(await t.ids('bia', { operatorId: 'rafa' })).toEqual([]);
    expect(await t.ids('rafa', { operatorId: 'rafa', operation: other.operation })).toEqual([other.id]);
  });

  it('RN-BKO-AUDIT-003: the search is recorded too, also when it is refused', async () => {
    const t = await withTrail();
    await t.search('bia');
    expect(t.trail.records.at(-1)).toMatchObject({ operation: 'AdminSearchAuditLog', operatorId: 'bia', result: 'done' });
    expect(await t.search('rafa', { cursor: 'not-a-cursor' })).toMatchObject({ status: 400, code: 'validation-failed' });
    expect(t.trail.records.at(-1)).toMatchObject({ operation: 'AdminSearchAuditLog', result: 'refused' });
  });

  it('RN-BKO-ACESSO-011: real and test operators do not see the events of each other', async () => {
    const [real, test] = [event(), event({ operatorId: 'gone', test: true })];
    const t = await withTrail(real, test);
    const created = await t.test('CreateTestOperator', { name: 'E2E', password: 'Senha-de-teste-2026', roles: ['platform-admin'] });
    expect(created.statusCode).toBeLessThan(300);
    expect(await t.ids('rafa')).toEqual([real.id]);
    const mine = await t.ids(created.json().result.operatorId);
    expect(mine).toContain(test.id);
    expect(mine).not.toContain(real.id);
  });

  it('[RF-BKO-MCPMEM-002] C03 Fim automático: what no operator did is shown as done by the system', async () => {
    const t = await withTrail(event({ operatorId: 'system', roles: [], channel: undefined, clientId: 'servico-identidade-familia', operation: 'AdminRevokeMemberMcpAccess' }));
    expect((await t.search('rafa', { targetId: FAMILY })).items).toMatchObject([{ operatorId: 'system', operatorName: 'Sistema', roles: [], outcome: 'done' }]);
  });

  it('joins the two records of a command, and shows as failed one that never ended', async () => {
    const done = event({ operation: 'AdminBlockUser', correlationId: 'same' });
    const t = await withTrail(
      event({ operation: 'AdminBlockUser', correlationId: 'same', result: 'requested', at: ago(DAY + 10) }), done,
      event({ id: 'lost', operation: 'AdminBlockUser', correlationId: 'same', result: 'requested', at: ago(2 * DAY) }),
      event({ id: 'running', operation: 'AdminBlockUser', result: 'requested', at: ago(1000) }),
    );
    const { items } = await t.search('rafa');
    expect(items.map((i) => [i.auditId, i.outcome, i.errorCode])).toEqual([[done.id, 'done', null], ['lost', 'failed', 'outcome-unknown']]);
    // The outcome came after the end of the period: the command is not shown as lost.
    expect(await t.ids('rafa', { from: ago(DAY + 20).toISOString(), to: ago(DAY + 5).toISOString() })).toEqual([]);
  });

  it('pages 100 at a time without losing or repeating one, also with equal times', async () => {
    const records = Array.from({ length: 230 }, (_, i) => event({ at: ago(DAY + Math.floor(i / 7)) }));
    const t = await withTrail(...records);
    const seen: unknown[] = [];
    const sizes: number[] = [];
    let cursor: string | null = null;
    do {
      const page = await t.search('rafa', { operation: 'AdminGetMember', ...(cursor ? { cursor } : {}) });
      seen.push(...page.items.map((i) => i.auditId));
      sizes.push(page.items.length);
      cursor = page.nextCursor;
    } while (cursor);
    expect(sizes).toEqual([100, 100, 30]);
    expect(new Set(seen)).toEqual(new Set(records.map((r) => r.id)));
  });

  it('answers as in the contract', async () => {
    const { target: _target, ...withoutTarget } = event({ channel: undefined, operatorId: 'unknown', roles: [] });
    const t = await withTrail(event({ reason: REASON, changes: [{ field: 'roles', before: 'a', after: 'b' }] }), withoutTarget);
    const ajv = new Ajv2020({ strict: false });
    (addFormats as unknown as (a: Ajv2020) => void)(ajv);
    const { items, nextCursor } = await t.search('rafa');
    const valid = ajv.compile(AdminSearchAuditLog.properties.result);
    expect(valid({ items, nextCursor }), JSON.stringify(valid.errors)).toBe(true);
    const exported = (await t.confirm('rafa', 'AdminExportAuditLog', { filter: period, reason: REASON })).json().result;
    const validExport = ajv.compile(AdminExportAuditLog['x-result']);
    // In memory the link holds the file itself; on AWS it is an https address.
    expect(validExport(exported), JSON.stringify(validExport.errors)).toBe(true);
  });
});

describe('exporting for the data subject (RF-BKO-AUDIT-002)', () => {
  const body = { filter: { ...period, targetId: 'user-1' }, reason: { category: 'privacy', text: 'Pedido 42' } };
  const about = { type: 'user', id: 'user-1', label: 'Guilherme' } as const;

  it('C03 gives a file with who reached the data, when and why, without the data', async () => {
    const t = await withTrail(
      event({ target: about, reason: REASON, term: 'guilherme@example.com', changes: [{ field: 'weight', before: 81, after: 79 }] }),
      event({ target: { ...about, id: 'user-2' } }),
    );
    const preview = await t.command('rafa', 'AdminExportAuditLog', { ...body, dryRun: true });
    expect(preview.json().result).toMatchObject({ target: { type: 'audit', id: 'user-1' }, effect: expect.stringContaining('1 evento') });
    expect(t.exports.files).toEqual([]);
    const { result } = (await t.confirm('rafa', 'AdminExportAuditLog', body)).json();
    expect(result).toMatchObject({ events: 1, download: { fileName: 'trilha-2026-12-23.csv' } });
    const { content } = t.exports.files[0] as { content: string };
    expect(result.download.sizeBytes).toBe(Buffer.byteLength(content));
    const [head, line, ...rest] = content.trim().split('\r\n');
    expect(head).toContain('operador');
    expect(line).toContain(`${ago(DAY).toISOString()},Bia,support,web`);
    expect(line).toContain('AdminGetMember,user,Guilherme,other,Mudou de time,done');
    expect(rest).toEqual([]);
    for (const value of ['guilherme@example.com', 'weight', '81', '79']) expect(line).not.toContain(value);
    // The export is an event as well, about the same person.
    expect(t.trail.records.at(-1)).toMatchObject({ operation: 'AdminExportAuditLog', result: 'done', target: { type: 'audit', id: 'user-1' }, reason: body.reason });
  });

  it('is only for the platform administrator, with a reason', async () => {
    const t = await withTrail(event());
    for (const as of ['bia', 'caio']) expect((await t.command(as, 'AdminExportAuditLog', { ...body, dryRun: true })).json().code).toBe('role_not_allowed');
    expect((await t.command('rafa', 'AdminExportAuditLog', { filter: body.filter, dryRun: true })).statusCode).toBe(400);
    expect(t.exports.files).toEqual([]);
  });

  it('refuses a period with more events than the file takes', async () => {
    const t = await withTrail(...Array.from({ length: 50_001 }, () => event({ target: about })));
    const answer = await t.command('rafa', 'AdminExportAuditLog', { ...body, dryRun: true });
    expect([answer.statusCode, answer.json().code]).toEqual([422, 'export_too_large']);
  });

  it('C03 writes a CSV that a spreadsheet reads and never runs (unit)', () => {
    expect(toCsv([['a,b', 'diz "oi"', 'duas\nlinhas'], ['=1+1', '@x', '-2']])).toBe('\uFEFF"a,b","diz ""oi""","duas\nlinhas"\r\n\'=1+1,\'@x,\'-2\r\n');
  });
});
