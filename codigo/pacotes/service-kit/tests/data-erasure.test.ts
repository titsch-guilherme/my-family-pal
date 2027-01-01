import { describe, expect, it } from 'vitest';
import { createFamilyErasure, deleteItems, isOfMember, writeAndReadTables, type StoredItem } from '../src/data-erasure.ts';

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

describe('[RNF-PRIV-006] erasure of a member who is no longer in the family', () => {
  const PK = 'FAMILY#F1';
  const event = (type: string) => ({ type: `mfp.family.${type}.v1`, familyid: 'F1', data: { memberId: 'M1', kind: 'adult' } });
  const item = (SK: string, rest: object = {}): StoredItem => ({ PK, SK, ...rest });
  /** One table, a page of 2 items at a time; the writes are conditional on the version. */
  const table = (...seed: StoredItem[]) => {
    const items = new Map(seed.map((entry) => [entry.SK, entry]));
    const send = async (command: unknown): Promise<unknown> => {
      const { input } = command as { input: any };
      const name = (command as object).constructor.name;
      if (name === 'QueryCommand') {
        expect(input.ExpressionAttributeValues[':pk']).toBe(PK);
        const only = input.ExpressionAttributeValues[':sk'];
        if (only) expect(input.ConsistentRead).toBe(true);
        const found = [...items.values()].filter(({ SK }) => (only ? SK === only : SK > (input.ExclusiveStartKey?.SK ?? ''))).sort((a, b) => (a.SK < b.SK ? -1 : 1));
        const Items = found.slice(0, 2);
        return { Items, ...(found.length > 2 ? { LastEvaluatedKey: { PK, SK: Items.at(-1)!.SK } } : {}) };
      }
      if (name === 'PutCommand') {
        expect(input.ConditionExpression).toBe('version = :v');
        if (items.get(input.Item.SK)?.version !== input.ExpressionAttributeValues[':v']) throw new Error('ConditionalCheckFailedException');
        items.set(input.Item.SK, input.Item);
        return {};
      }
      for (const { DeleteRequest: { Key } } of Object.values(input.RequestItems).flat() as any[]) items.delete(Key.SK);
      return {};
    };
    return { items, send };
  };
  const withoutMember = (entry: StoredItem, memberId: string) => {
    if (isOfMember(entry, memberId)) return undefined;
    return entry['with'] === memberId ? { PK: entry.PK, SK: entry.SK, version: Number(entry.version) + 1 } : entry;
  };
  const options = { tables: ['t'], directoryTable: 't', withoutMember };

  it.each(['MemberLeft', 'MemberRemoved'])('%s: what is theirs goes, what is shared stays without them, and the rest is as it was', async (type) => {
    const others = [item('DIRECTORY', { members: [{ memberId: 'M1', status: 'removed' }, { memberId: 'M2', status: 'active' }] }), item('ENTRY#M10#1'), item('EVENT#2', { detail: { data: { memberId: 'M2' } } }), item('RECIPE#1', { data: { createdBy: 'M1' } }), item('WORKOUT#2', { memberId: 'M2' })];
    const client = table(...others, item('ENTRY#M1#1'), item('ENTRYREF#1', { data: { memberId: 'M1' } }), item('EVENT#1', { detail: { data: { memberId: 'M1' } } }), item('PROFILE#M1'), item('SHARED#1', { version: 3, with: 'M1' }), item('WORKOUT#1', { memberId: 'M1' }));
    const erase = createFamilyErasure(client, options);
    for (let time = 0; time < 2; time += 1) {
      expect(await erase(event(type))).toBe('erased');
      expect([...client.items.values()]).toEqual([...others, item('SHARED#1', { version: 4 })]);
    }
  });

  it('an event of the outbox that names them goes, also with others, and who did something does not count', () => {
    const named = (data: object) => isOfMember(item('EVENT#1', { detail: { data } }), 'M1');
    expect([{ sourceMemberId: 'M1', targetMemberId: 'M2' }, { sourceMemberId: 'M2', targetMemberId: 'M1' }, { memberIds: ['M2', 'M1'] }, { target: { memberId: 'M1' } }].map(named)).toEqual([true, true, true, true]);
    expect([{ memberId: 'M2', recordedBy: 'M1' }, { createdBy: 'M1' }, { memberIds: ['M10'] }, { memberId: null }].map(named)).toEqual([false, false, false, false]);
    // In a document, a list is of others too: each service says what is left of it.
    expect(isOfMember(item('TASK#1', { memberIds: ['M2', 'M1'] }), 'M1')).toBe(false);
  });

  it.each([['in the item', (members: object) => ({ members })], ['in an attribute', (members: object) => ({ directory: { members } })]])('a member the service still has as active, with the directory %s, loses nothing until it is up to date', async (_where, directory) => {
    const seed = [item('DIRECTORY', directory([{ memberId: 'M1', status: 'active' }])), item('ENTRY#M1#1'), item('SHARED#1', { version: 3, with: 'M1' })];
    const client = table(...seed);
    const erase = createFamilyErasure(client, options);
    await expect(erase(event('MemberLeft'))).rejects.toThrow('still active');
    expect([...client.items.values()]).toEqual(seed);
    for (const members of [[{ memberId: 'M1', status: 'removed' }], []]) {
      client.items.set('ENTRY#M1#1', item('ENTRY#M1#1'));
      client.items.set('DIRECTORY', item('DIRECTORY', directory(members)));
      expect(await erase(event('MemberLeft'))).toBe('erased');
      expect([...client.items.keys()]).toEqual(['DIRECTORY', 'SHARED#1']);
    }
  });

  it('what follows from it runs after everything was erased, and not when nothing was', async () => {
    const client = table(item('ENTRY#M1#1'));
    const seen: [string, number][] = [];
    const erase = createFamilyErasure(client, { ...options, afterMember: async (familyId) => void seen.push([familyId, client.items.size]) });
    await erase(event('MemberLeft'));
    client.items.set('DIRECTORY', item('DIRECTORY', { members: [{ memberId: 'M1', status: 'active' }] }));
    await expect(erase(event('MemberLeft'))).rejects.toThrow('still active');
    expect(seen).toEqual([['F1', 0]]);
  });

  it('what the service changes by its own commands comes before anything is erased, and never with the member still active', async () => {
    const client = table(item('ENTRY#M1#1'));
    const seen: [string, string, number][] = [];
    const erase = createFamilyErasure(client, { ...options, beforeMember: async (familyId, memberId) => void seen.push([familyId, memberId, client.items.size]) });
    await erase(event('MemberLeft'));
    client.items.set('DIRECTORY', item('DIRECTORY', { members: [{ memberId: 'M1', status: 'active' }] }));
    await expect(erase(event('MemberLeft'))).rejects.toThrow('still active');
    expect(seen).toEqual([['F1', 'M1', 1]]);
  });

  it('a family without a directory erases, and a directory that cannot be read erases nothing', async () => {
    const client = table(item('ENTRY#M1#1'));
    expect(await createFamilyErasure(client, options)(event('MemberRemoved'))).toBe('erased');
    expect(client.items.size).toBe(0);
    const unknown = table(item('DIRECTORY'), item('ENTRY#M1#1'));
    await expect(createFamilyErasure(unknown, options)(event('MemberRemoved'))).rejects.toThrow('without members');
    expect(unknown.items.size).toBe(2);
  });

  it('a shared item that changed in between is not overwritten: the event is tried again', async () => {
    const client = table(item('SHARED#1', { version: 3, with: 'M1' }));
    const changed = item('SHARED#1', { version: 4, with: 'M1' });
    const racing = (entry: StoredItem, memberId: string) => (client.items.set(entry.SK, changed), withoutMember(entry, memberId));
    await expect(createFamilyErasure(client, { ...options, withoutMember: racing })(event('MemberLeft'))).rejects.toThrow('ConditionalCheckFailed');
    expect([...client.items.values()]).toEqual([changed]);
  });

  it('an event that does not say who or of which family fails, and erases nothing', async () => {
    const client = table(item('PROFILE#M1'));
    const erase = createFamilyErasure(client, options);
    await expect(erase({ ...event('MemberLeft'), data: {} })).rejects.toThrow('without memberId');
    await expect(erase({ ...event('MemberLeft'), familyid: '' })).rejects.toThrow('without memberId or family');
    expect(client.items.size).toBe(1);
  });
});
