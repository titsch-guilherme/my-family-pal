import { GetCommand, PutCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { describe, expect, it } from 'vitest';
import { readAll } from '../src/dynamodb/index.ts';
import { choicesKey, deviceKey, sentKey, userKey } from '../src/index.ts';
import { MemoryTable } from '../src/memory/index.ts';

describe('table', () => {
  it('reads a partition by prefix and leaves out the fields nobody asked for', async () => {
    const table = new MemoryTable();
    await table.send(new PutCommand({ TableName: 't', Item: { ...choicesKey('u1'), chores: false } }));
    await table.send(new PutCommand({ TableName: 't', Item: { ...deviceKey('u1', 'device-1'), deviceId: 'device-1', pushToken: 'secret' } }));
    await table.send(new PutCommand({ TableName: 't', Item: { ...deviceKey('u2', 'device-2'), deviceId: 'device-2' } }));
    expect(await readAll(table, 't', userKey('u1'), 'DEVICE#', ['SK', 'deviceId'])).toEqual([{ SK: 'DEVICE#device-1', deviceId: 'device-1' }]);
    expect(await readAll(table, 't', userKey('u1'))).toHaveLength(2);
  });

  it('writes all of a transaction or none of it', async () => {
    const table = new MemoryTable();
    const put = (Item: Record<string, unknown>, more = {}) => ({ Put: { TableName: 't', Item, ...more } });
    const once = { ConditionExpression: 'attribute_not_exists(PK)' };
    await table.send(new TransactWriteCommand({ TransactItems: [put(choicesKey('u1') as never, once)] }));
    await expect(table.send(new TransactWriteCommand({ TransactItems: [put(choicesKey('u2') as never), put(choicesKey('u1') as never, once)] }))).rejects.toMatchObject({ name: 'TransactionCanceledException' });
    expect(await table.send(new GetCommand({ TableName: 't', Key: choicesKey('u2') }))).toEqual({ Item: undefined });
  });

  it('a notification is one for each reminder, time and device', () => {
    expect(sentKey('f', 'r', '2026-12-24T21:30:00.000Z', 'd')).toEqual({ PK: 'FAMILY#f', SK: 'SENT#r#2026-12-24T21:30:00.000Z#d' });
  });
});
