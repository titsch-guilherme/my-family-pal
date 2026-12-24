import { describe, expect, it } from 'vitest';
import { DynamoActionLog } from '../src/adapters/outbound/dynamodb/dynamo-action-log.ts';
import type { ActionRecord } from '../src/domain/action-record.ts';
import { FakeTable } from './fake-table.ts';

const record = (n: number, over: Partial<ActionRecord> = {}): ActionRecord => ({
  actionId: `A${String(n).padStart(3, '0')}`,
  channel: 'assistant',
  kind: 'change',
  occurredAt: new Date(Date.UTC(2026, 11, 1, 0, n)).toISOString(),
  userId: 'g',
  requestedBy: 'Guilherme',
  familyId: 'f',
  conversationId: 'c',
  tool: 't',
  summary: 'l',
  confirmation: 'none',
  outcome: 'done',
  ...over,
});

describe('DynamoActionLog', () => {
  it('keeps a change under who asked and under who it is about, for a year', async () => {
    const table = new FakeTable([]);
    const log = new DynamoActionLog(table, 'agente');
    const { outcome: _none, ...sent } = record(1, { targetMemberId: 'lia' });
    await log.write(sent);
    await log.write(record(1, { targetMemberId: 'lia' }));
    expect(table.items.map(({ PK, SK, outcome }) => [PK, SK, outcome])).toEqual([
      ['USER#g#ACTIONS', 'A001', 'done'],
      ['FAMILY#f#MEMBER#lia#ACTIONS', 'A001', 'done'],
    ]);
    expect(table.items[0]?.ttl).toBe(Date.parse(record(1).occurredAt) / 1000 + 365 * 86_400);
    expect(await log.list({ familyId: 'f', memberId: 'lia' }, { after: '2026-01-01', limit: 5 })).toEqual([record(1, { targetMemberId: 'lia' })]);
  });

  it('finds a change of the person who asked, with how to undo it', async () => {
    const log = new DynamoActionLog(new FakeTable([]), 'agente');
    const undoable = record(1, { targetMemberId: 'lia', undo: { command: { service: 'health', name: 'DeleteProgressEntry', body: { entryId: 'e' } }, until: record(11).occurredAt } });
    await log.write(undoable);
    expect(await log.find('g', 'A001')).toEqual(undoable);
    expect(await log.find('m', 'A001')).toBeUndefined();
    expect(await log.find('g', 'A002')).toBeUndefined();
    await log.write({ ...undoable, undoneAt: record(2).occurredAt });
    expect(await log.list({ familyId: 'f', memberId: 'lia' }, { after: '2026-01-01', limit: 5 })).toMatchObject([{ undoneAt: record(2).occurredAt }]);
  });

  it('lists newest first across pages, without lookups, unfinished ones, or anything out of the period', async () => {
    const log = new DynamoActionLog(new FakeTable([]), 'agente');
    for (let n = 0; n < 120; n += 1) await log.write(record(n, n % 2 ? {} : { outcome: undefined as never }));
    await log.write(record(200, { kind: 'lookup' }));
    const after = record(9).occurredAt;
    const ids = async (options: { limit: number; before?: string }) => (await log.list({ userId: 'g' }, { after, ...options })).map(({ actionId }) => actionId);
    expect(await ids({ limit: 2 })).toEqual(['A119', 'A117']);
    expect(await ids({ limit: 2, before: 'A117' })).toEqual(['A115', 'A113']);
    const all = await ids({ limit: 100 });
    expect(all).toHaveLength(55);
    expect(all.at(-1)).toBe('A011');
  });
});
