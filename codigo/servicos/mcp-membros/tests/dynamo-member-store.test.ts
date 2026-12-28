import { DeleteCommand, GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { describe, expect, it } from 'vitest';
import { DynamoMemberStore, type DocumentClientLike } from '../src/adapters/outbound/dynamodb/dynamo-member-store.ts';
import { MemoryMemberStore } from '../src/adapters/outbound/memory/memory-member-store.ts';
import type { MemberStore } from '../src/ports/member-store.ts';

type Item = Record<string, unknown>;

/** The table: only the expressions of this adapter, and it refuses any other. */
class FakeTable implements DocumentClientLike {
  readonly items = new Map<string, Item>();

  async send(command: unknown): Promise<unknown> {
    // Two calls at once really interleave.
    await Promise.resolve();
    const keyOf = ({ PK, SK }: Item): string => `${String(PK)}|${String(SK)}`;
    const refuse = (): never => {
      throw Object.assign(new Error('refused'), { name: 'ConditionalCheckFailedException' });
    };
    if (command instanceof GetCommand) return { Item: structuredClone(this.items.get(keyOf(command.input.Key as Item))) };
    if (command instanceof UpdateCommand) {
      const { Key, UpdateExpression, ExpressionAttributeValues: values = {} } = command.input;
      expect(UpdateExpression).toBe('SET #ttl = :ttl ADD calls :one');
      const key = keyOf(Key as Item);
      const calls = Number(this.items.get(key)?.calls ?? 0) + 1;
      this.items.set(key, { ...Key, calls, ttl: values[':ttl'] });
      return { Attributes: { calls, ttl: values[':ttl'] } };
    }
    if (command instanceof PutCommand) {
      const { Item: item = {}, ConditionExpression: condition, ExpressionAttributeValues: values = {} } = command.input;
      const current = this.items.get(keyOf(item));
      if (condition === 'attribute_not_exists(PK)' && current) refuse();
      if (condition === 'revision = :revision' && current?.revision !== values[':revision']) refuse();
      this.items.set(keyOf(item), structuredClone(item));
      return {};
    }
    if (command instanceof DeleteCommand) {
      const { Key, ConditionExpression, ExpressionAttributeValues: values = {} } = command.input;
      expect(ConditionExpression).toBe('connectionId = :connectionId AND fingerprint = :fingerprint AND expiresAt > :now');
      const current = this.items.get(keyOf(Key as Item));
      if (!current || current.connectionId !== values[':connectionId'] || current.fingerprint !== values[':fingerprint'] || Number(current.expiresAt) <= Number(values[':now'])) refuse();
      this.items.delete(keyOf(Key as Item));
      return {};
    }
    throw new Error('Unknown command.');
  }
}

const NOW = new Date('2026-12-28T15:00:30.000Z');
const after = (ms: number): Date => new Date(NOW.getTime() + ms);
const confirmation = { id: 'c1', personId: 'p1', connectionId: 'phone', fingerprint: 'abc' };

describe.each<[string, () => MemberStore]>([
  ['in DynamoDB', () => new DynamoMemberStore(new FakeTable(), 'mcp')],
  ['in memory', () => new MemoryMemberStore()],
])('what the server keeps, %s', (_name, make) => {
  it('[RF-IA-MCP-008] C02 counts the calls of the minute and of the day', async () => {
    const store = make();
    for (let index = 0; index < 60; index += 1) expect(await store.takeCall('p1', NOW)).toBeUndefined();
    expect(await store.takeCall('p1', NOW)).toBe(30);
    expect(await store.takeCall('p2', NOW)).toBeUndefined();
    for (let index = 60; index < 1_000; index += 1) expect(await store.takeCall('p1', after((1 + Math.floor(index / 60)) * 60_000))).toBeUndefined();
    expect(await store.takeCall('p1', after(30 * 60_000))).toBe(8 * 60 * 60 + 29 * 60 + 30);
    expect(await store.takeCall('p1', after(24 * 60 * 60_000))).toBeUndefined();
  });

  it('[RF-IA-MCP-005] C07 gives 5 free changes in 5 minutes, also to calls at the same time', async () => {
    const store = make();
    await store.countChange('p1', NOW);
    const taken = await Promise.all(Array.from({ length: 3 }, () => store.takeFreeChange('p1', NOW)));
    expect(taken).toEqual([true, true, true]);
    expect(await store.takeFreeChange('p1', after(60_000))).toBe(true);
    expect(await store.takeFreeChange('p1', after(60_000))).toBe(false);
    await store.countChange('p1', after(60_000));
    expect(await store.takeFreeChange('p1', after(5 * 60_000 - 1))).toBe(false);
    expect(await store.takeFreeChange('p1', after(5 * 60_000))).toBe(true);
  });

  it('[RF-IA-MCP-005] C03 uses a confirmation once, in time, and only as it was given', async () => {
    const store = make();
    await store.keep(confirmation, after(5 * 60_000));
    for (const change of [{ connectionId: 'laptop' }, { personId: 'p2' }, { fingerprint: 'other' }, { id: 'c2' }]) expect(await store.use({ ...confirmation, ...change }, NOW)).toBe(false);
    expect(await store.use(confirmation, after(5 * 60_000))).toBe(false);
    expect(await Promise.all([store.use(confirmation, NOW), store.use(confirmation, NOW)])).toEqual([true, false]);
  });
});

it('everything in the table has an end, and no data of the family', async () => {
  const table = new FakeTable();
  const store = new DynamoMemberStore(table, 'mcp');
  await Promise.all([store.takeCall('p1', NOW), store.takeFreeChange('p1', NOW), store.keep(confirmation, after(5 * 60_000))]);
  expect(table.items.size).toBe(4);
  for (const item of table.items.values()) expect(item.ttl).toBeGreaterThan(NOW.getTime() / 1_000);
  expect(table.items.get('PERSON#p1|CONFIRMATION#c1')).toEqual({ PK: 'PERSON#p1', SK: 'CONFIRMATION#c1', connectionId: 'phone', fingerprint: 'abc', expiresAt: after(5 * 60_000).getTime(), ttl: 1_798_470_330 });
});
