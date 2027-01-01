import { createFamilyErasure } from '@mfp/service-kit/data-erasure';
import { describe, expect, it } from 'vitest';
import { eraseOutsidePartition } from '../src/adapters/outbound/dynamodb/outside-partition.ts';

type Item = Record<string, unknown> & { PK: string; SK: string };

const table = (seed: ReadonlyArray<readonly [table: string, pk: string, sk: string, more?: object]>) => {
  const items = new Map(seed.map(([name, PK, SK, more]) => [`${name}|${PK}|${SK}`, { PK, SK, ...more } as Item]));
  const send = async (command: unknown): Promise<unknown> => {
    const { input } = command as { input: any };
    const values = input.ExpressionAttributeValues;
    switch ((command as object).constructor.name) {
      case 'QueryCommand':
        return { Items: [...items].filter(([key]) => key.startsWith(`${input.TableName}|${values[':pk']}|${values[':kind'] ?? values[':from'] ?? ''}`)).map(([, item]) => item) };
      case 'BatchWriteCommand':
        for (const [name, requests] of Object.entries<any[]>(input.RequestItems)) for (const { DeleteRequest: { Key } } of requests) items.delete(`${name}|${Key.PK}|${Key.SK}`);
        return {};
      case 'DeleteCommand':
        return void items.delete(`${input.TableName}|${input.Key.PK}|${input.Key.SK}`);
      default:
        for (const { Put } of input.TransactItems) if (Put) items.set(`${Put.TableName}|${Put.Item.PK}|${Put.Item.SK}`, Put.Item);
        return {};
    }
  };
  return { items, send };
};

const NEXT = '2027-01-02T10:00:00.000Z';
const of = (familyId: string, cipher: string | null) =>
  [
    ['write', `FAMILY#${familyId}`, 'TASK#T1'],
    ['write', `FAMILY#${familyId}`, 'CONNECTION#C1'],
    ['write', `FAMILY#${familyId}`, 'CREDENTIAL#C1', { cipher }],
    ['write', `FAMILY#${familyId}`, 'REMINDERS#T1', { familyId, id: 'T1', nextAt: NEXT }],
    ['write', `FAMILY#${familyId}`, 'REMINDERS#T2', { familyId, id: 'T2', nextAt: null }],
    ['write', 'REMINDERS', `${NEXT}#${familyId}#T1`],
    ['read', `FAMILY#${familyId}`, 'COPY#A1', { calendarId: 'A1' }],
    ['read', `EXTCAL#${familyId}#A1`, '2027-01-02#E1'],
    ['read', 'SYNC', `${familyId}#A1`],
  ] as const;
const keys = (rows: ReturnType<typeof of>) => rows.map(([name, pk, sk]) => `${name}|${pk}|${sk}`);
const eraseIn = (client: ReturnType<typeof table>) => createFamilyErasure(client, { tables: ['write', 'read'], directoryTable: 'read', before: eraseOutsidePartition(client, 'write', 'read') });
const DELETED = { type: 'mfp.family.FamilyDeleted.v1', familyid: 'F1', data: { familyId: 'F1' } };
const MARK = 'read|FAMILY#F1|DIRECTORY#DELETED';

describe('[RNF-PRIV-006] a deleted family', () => {
  it('leaves nothing, in its partition or outside it, and the other families keep everything', async () => {
    const other = of('F2', 'token');
    const client = table([...of('F1', null), ...other]);
    expect(await eraseIn(client)(DELETED)).toBe('erased');
    expect([...client.items.keys()]).toEqual([...keys(other), MARK]);
  });

  it('[RF-TAR-AGENDA-006] with an access still to give back to Google, only the connection waits, and the event is tried again', async () => {
    const client = table(of('F1', 'token'));
    await expect(eraseIn(client)(DELETED)).rejects.toThrow('Still needed');
    expect([...client.items.keys()]).toEqual(['write|FAMILY#F1|CONNECTION#C1', 'write|FAMILY#F1|CREDENTIAL#C1', MARK]);
    client.items.set('write|FAMILY#F1|CREDENTIAL#C1', { PK: 'FAMILY#F1', SK: 'CREDENTIAL#C1', cipher: null });
    expect(await eraseIn(client)(DELETED)).toBe('erased');
    expect([...client.items.keys()]).toEqual([MARK]);
  });
});
