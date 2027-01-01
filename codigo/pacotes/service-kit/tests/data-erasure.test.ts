import { describe, expect, it } from 'vitest';
import { createFamilyErasure, deleteItems, writeAndReadTables } from '../src/data-erasure.ts';

const DELETED = { type: 'mfp.family.FamilyDeleted.v1', familyid: 'F1', data: { familyId: 'F1' } };
const MARK = 'read|FAMILY#F1|DIRECTORY#DELETED';

/** Two tables with pages of 30 items, which leave some of a batch for the next try when told. */
const tables = (...seed: ReadonlyArray<readonly [table: string, pk: string, sk: string]>) => {
  const items = new Set(seed.map((key) => key.join('|')));
  const sent: string[] = [];
  let leave = 0;
  const send = async (command: unknown): Promise<unknown> => {
    const { input } = command as { input: any };
    const name = (command as object).constructor.name;
    sent.push(name);
    if (name === 'QueryCommand') {
      const prefix = `${input.TableName}|${input.ExpressionAttributeValues[':pk']}|`;
      const after = input.ExclusiveStartKey?.SK ?? '';
      const found = [...items].filter((key) => key.startsWith(prefix)).map((key) => key.slice(prefix.length)).filter((SK) => SK > after).sort();
      const Items = found.slice(0, 30).map((SK) => ({ PK: input.ExpressionAttributeValues[':pk'], SK }));
      return { Items, ...(found.length > 30 ? { LastEvaluatedKey: Items.at(-1) } : {}) };
    }
    if (name === 'BatchWriteCommand') {
      const [[table, requests]] = Object.entries(input.RequestItems) as [[string, any[]]];
      expect(requests.length).toBeLessThanOrEqual(25);
      const left = requests.splice(0, leave);
      leave = 0;
      for (const { DeleteRequest: { Key } } of requests) items.delete(`${table}|${Key.PK}|${Key.SK}`);
      return { UnprocessedItems: left.length > 0 ? { [table]: left } : {} };
    }
    for (const { Put, Delete } of input.TransactItems) {
      if (Put) items.add(`${Put.TableName}|${Put.Item.PK}|${Put.Item.SK}`);
      if (Delete) items.delete(`${Delete.TableName}|${Delete.Key.PK}|${Delete.Key.SK}`);
    }
    return {};
  };
  return { items, sent, send, leaveOnce: (n: number) => void (leave = n) };
};
const options = writeAndReadTables({ TABLE_NAME: 'write', READ_TABLE_NAME: 'read' });

describe('[RNF-PRIV-006] erasure of a deleted family', () => {
  it('leaves only the mark that keeps late events from bringing the family back, and nothing of another family is touched', async () => {
    const others = [['write', 'FAMILY#F10', 'TASK#1'], ['read', 'FAMILY#F2', 'DIRECTORY'], ['write', 'CATALOG#base', 'FOOD#1']] as const;
    const many = Array.from({ length: 70 }, (_, i) => ['write', 'FAMILY#F1', `ENTRY#${String(i).padStart(3, '0')}`] as const);
    const client = tables(...many, ['write', 'FAMILY#F1', 'EVENT#1'], ['read', 'FAMILY#F1', 'DIRECTORY'], ['read', 'FAMILY#F1', 'ENTRY#001'], ...others);
    client.leaveOnce(3);
    const erase = createFamilyErasure(client, options);
    expect(await erase(DELETED)).toBe('erased');
    const left = [...others.map((key) => key.join('|')), MARK].sort();
    expect([...client.items].sort()).toEqual(left);
    expect(await erase(DELETED)).toBe('erased');
    expect([...client.items].sort()).toEqual(left);
  });

  it('what something else still needs stays, the rest goes, and the event is tried again', async () => {
    const client = tables(['write', 'FAMILY#F1', 'CREDENTIAL#1'], ['write', 'FAMILY#F1', 'TASK#1']);
    let needed = ['CREDENTIAL'];
    const erase = createFamilyErasure(client, { ...options, before: async (familyId) => (expect(familyId).toBe('F1'), needed) });
    await expect(erase(DELETED)).rejects.toThrow('CREDENTIAL');
    expect([...client.items]).toEqual(['write|FAMILY#F1|CREDENTIAL#1', MARK]);
    needed = [];
    expect(await erase(DELETED)).toBe('erased');
    expect([...client.items]).toEqual([MARK]);
  });

  it('any other event erases nothing, and one that does not say the family, or says two, fails', async () => {
    const client = tables(['write', 'FAMILY#F1', 'TASK#1']);
    const erase = createFamilyErasure(client, options);
    for (const type of ['mfp.family.MemberLeft.v1', 'mfp.family.FamilyDeletedByMistake.v1']) expect(await erase({ ...DELETED, type })).toBe('ignored');
    await expect(erase({ ...DELETED, data: {} })).rejects.toThrow('without familyId');
    for (const familyid of ['F10', '', undefined as unknown as string]) await expect(erase({ ...DELETED, familyid })).rejects.toThrow('another one in the envelope');
    expect(client.sent).toEqual([]);
  });

  it('gives up when the table keeps leaving items, so the message goes back to the queue', async () => {
    const stuck = { send: async (command: unknown) => ({ UnprocessedItems: (command as { input: { RequestItems: object } }).input.RequestItems }) };
    await expect(deleteItems(stuck, 'write', [{ PK: 'FAMILY#F1', SK: 'TASK#1' }], async () => {})).rejects.toThrow('left items');
  });

  it('does not start without its tables', () => {
    expect(() => writeAndReadTables({ TABLE_NAME: 'write' })).toThrow('READ_TABLE_NAME');
  });
});
