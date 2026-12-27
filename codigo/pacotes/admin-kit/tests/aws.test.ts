import { describe, expect, it } from 'vitest';
import { DynamoAuditReader, DynamoAuditWriter, DynamoConfirmationStore, DynamoConnectionStore, operatorEnvironment } from '../src/aws/index.ts';
import { START } from './helpers.ts';

type Input = Record<string, unknown>;
interface Command { readonly constructor: { readonly name: string }; readonly input: Input }

/** Keeps items and applies the condition a confirmation is spent under. */
const fakeDynamo = () => {
  const items = new Map<string, Input>();
  const sent: Input[] = [];
  const send = async (command: unknown): Promise<unknown> => {
    const { constructor, input } = command as Command;
    sent.push(input);
    if (constructor.name === 'PutCommand') {
      const item = input.Item as Input;
      return void items.set(item.PK as string, item);
    }
    if (constructor.name === 'GetCommand') return { Item: items.get((input.Key as Input).PK as string) };
    const values = input.ExpressionAttributeValues as Record<string, unknown>;
    const pk = (input.Key as Input).PK as string;
    const saved = items.get(pk);
    const approval = saved?.approval as Input | undefined;
    const condition = input.ConditionExpression as string;
    const holds =
      saved &&
      saved.operatorId === values[':operator'] &&
      (!condition.includes(':fingerprint') || saved.fingerprint === values[':fingerprint']) &&
      (saved.expiresAt as number) > (values[':now'] as number) &&
      (!condition.includes('attribute_exists(approval)') || approval) &&
      (!condition.includes('approval.approved = :yes') || approval?.approved === values[':yes']);
    if (!holds) throw Object.assign(new Error('condition'), { name: 'ConditionalCheckFailedException' });
    if (constructor.name === 'UpdateCommand') return void items.set(pk, { ...saved, approval: { ...approval, approved: true } });
    return items.delete(pk);
  };
  return { client: { send }, sent };
};

describe('tables of the management API', () => {
  it('spends a confirmation once and only for its operator, parameters and time', async () => {
    const later = new Date(START.getTime() + 1000);
    const store = new DynamoConfirmationStore(fakeDynamo().client, 'control');
    await store.save({ id: 'c1', operatorId: 'rafa', fingerprint: 'f', expiresAt: later });
    expect(await store.consume('c1', 'bia', 'f', START)).toBe(false);
    expect(await store.consume('c1', 'rafa', 'g', START)).toBe(false);
    expect(await store.consume('c1', 'rafa', 'f', later)).toBe(false);
    expect(await store.consume('c1', 'rafa', 'f', START)).toBe(true);
    expect(await store.consume('c1', 'rafa', 'f', START)).toBe(false);
  });

  it('keeps what the operator approves, for that operator and only while the confirmation is good', async () => {
    const later = new Date(START.getTime() + 60_000);
    const store = new DynamoConfirmationStore(fakeDynamo().client, 'control');
    const approval = { clientId: 'c', operation: 'AdminRemoveMember', target: { type: 'member', id: 'm-1' }, effect: 'x', requestedAt: START, approved: false } as const;
    await store.save({ id: 'c1', operatorId: 'rafa', fingerprint: 'f', expiresAt: later, approval });
    await store.save({ id: 'c2', operatorId: 'rafa', fingerprint: 'f', expiresAt: later });
    expect(await store.find('c1', 'rafa', START)).toEqual({ id: 'c1', operatorId: 'rafa', fingerprint: 'f', expiresAt: later, approval });
    expect([await store.find('c1', 'bia', START), await store.find('c1', 'rafa', later), await store.find('none', 'rafa', START)]).toEqual([undefined, undefined, undefined]);
    expect(await store.consume('c1', 'rafa', 'f', START, { approved: true })).toBe(false);
    expect([await store.approve('c1', 'bia', START), await store.approve('c1', 'rafa', later), await store.approve('c2', 'rafa', START)]).toEqual([false, false, false]);
    expect(await store.approve('c1', 'rafa', START)).toBe(true);
    expect((await store.find('c1', 'rafa', START))?.approval?.approved).toBe(true);
    expect(await store.consume('c1', 'rafa', 'f', START, { approved: true })).toBe(true);
  });

  it('notes the use of a connection and refuses it once it is revoked, in one write', async () => {
    const items: Record<string, unknown> = {};
    let writes = 0;
    const client = {
      async send(command: unknown): Promise<unknown> {
        const { constructor, input } = command as Command;
        if (constructor.name === 'GetCommand') return { Item: Object.keys(items).length > 0 ? { PK: (input.Key as Input).PK, ...items } : undefined };
        writes += 1;
        const values = input.ExpressionAttributeValues as Record<string, unknown>;
        if (input.ReturnValues === 'ALL_OLD') {
          const Attributes = { ...items };
          Object.assign(items, { signedOutAt: values[':at'], expiresAt: values[':expiresAt'] });
          return { Attributes };
        }
        const { '#connection': connection, '#revoked': revoked } = input.ExpressionAttributeNames as Record<string, string>;
        const using = (input.ConditionExpression as string).startsWith('attribute_not_exists(#revoked) AND');
        const signedOut = 'signedOutAt' in items && (items.signedOutAt as string) >= (values[':connectedAt'] as string);
        if (using ? revoked! in items || signedOut : !(connection! in items)) throw Object.assign(new Error('condition'), { name: 'ConditionalCheckFailedException' });
        if (using) return void Object.assign(items, { [connection!]: values[':connection'], expiresAt: values[':expiresAt'] });
        delete items[connection!];
        items[revoked!] = values[':yes'];
        return undefined;
      },
    };
    const store = new DynamoConnectionStore(client, 'control');
    const connection = { id: 'j-1', operatorId: 'rafa', clientId: 'c', channel: 'mcp', connectedAt: START, lastUsedAt: new Date(START.getTime() + 60_000) } as const;
    expect(await store.list('rafa', START)).toEqual([]);
    expect(await store.use(connection)).toBe(true);
    expect(writes).toBe(1);
    expect(items.expiresAt).toBe(connection.lastUsedAt.getTime() / 1000 + 8 * 3600);
    expect(await store.list('rafa', START)).toEqual([connection]);
    expect(await store.list('rafa', new Date(START.getTime() + 8 * 3600_000))).toEqual([]);
    expect(await store.revoke('rafa', 'j-1')).toBe(true);
    expect([await store.use(connection), await store.revoke('rafa', 'j-1'), await store.list('rafa', START)]).toEqual([false, false, []]);

    const [open, unseen] = [{ ...connection, id: 'j-2' }, { ...connection, id: 'j-3' }];
    await store.use(open);
    expect(await store.revokeAll('rafa', open.lastUsedAt)).toBe(1);
    expect(items.expiresAt).toBe(open.lastUsedAt.getTime() / 1000 + 8 * 3600);
    expect([await store.use(open), await store.use(unseen), await store.list('rafa', START)]).toEqual([false, false, []]);
    const next = { ...connection, id: 'j-4', connectedAt: new Date(open.lastUsedAt.getTime() + 1000) };
    expect([await store.use(next), await store.list('rafa', START)]).toEqual([true, [next]]);
  });

  it('only adds to the trail, in the partition of the day, for two years', async () => {
    const db = fakeDynamo();
    await new DynamoAuditWriter(db.client, 'audit').append({
      id: 'r1', at: START, operatorId: 'rafa', roles: ['platform-admin'], channel: 'web', clientId: 'c', operation: 'AdminSearchAccounts', term: 'marina', result: 'done', correlationId: 'x',
    });
    expect(db.sent[0]).toMatchObject({
      TableName: 'audit',
      ConditionExpression: 'attribute_not_exists(PK)',
      Item: { PK: 'DAY#2026-12-24', SK: '2026-12-24T12:00:00.000Z#r1', operatorId: 'rafa', term: 'marina', result: 'done', at: START.toISOString() },
    });
    const { expiresAt } = db.sent[0]?.Item as { expiresAt: number };
    expect(new Date(expiresAt * 1000).toISOString().slice(0, 7)).toBe('2028-12');
  });

  it('finds what was done to one family or account through the index, newest first', async () => {
    const db = fakeDynamo();
    const writer = new DynamoAuditWriter(db.client, 'audit');
    const record = { at: START, operatorId: 'bia', roles: ['support' as const], channel: 'web' as const, clientId: 'c', operation: 'AdminBlockUser', result: 'done' as const, correlationId: 'x' };
    await writer.append({ ...record, id: 'r1', target: { type: 'member', id: 'm' }, familyId: 'fam' });
    await writer.append({ ...record, id: 'r2', target: { type: 'user', id: 'u' } });
    await writer.append({ ...record, id: 'r3', target: { type: 'operator', id: 'rafa' } });
    // The history of an account stays with it after it leaves the family.
    await writer.append({ ...record, id: 'r4', target: { type: 'user', id: 'u' }, familyId: 'fam' });
    expect(db.sent.map((input) => (input.Item as Input).about)).toEqual(['fam', 'u', undefined, 'u']);

    const pages = [{ Items: [db.sent[0]?.Item], LastEvaluatedKey: { PK: 'next' } }, { Items: [] }];
    const asked: Input[] = [];
    const reader = new DynamoAuditReader({ send: async (command: unknown) => (asked.push((command as Command).input), pages.shift()) }, 'audit');
    const found = [];
    for await (const one of reader.about('fam', '2027')) found.push(one);
    expect(found).toEqual([{ ...record, id: 'r1', target: { type: 'member', id: 'm' }, familyId: 'fam' }]);
    expect(asked).toMatchObject([
      { IndexName: 'about', ScanIndexForward: false, ExpressionAttributeValues: { ':about': 'fam', ':before': '2027' } },
      { ExclusiveStartKey: { PK: 'next' } },
    ]);
  });
});

describe('variables of the IaC', () => {
  const vars = { OPERATOR_POOL_ID: 'p', OPERATOR_CLIENTS: '{"abc":"web"}', BACKOFFICE_CONTROL_TABLE: 'c', BACKOFFICE_AUDIT_TABLE: 'a' };

  it('are read together, and a missing one stops the function at the start', () => {
    expect(operatorEnvironment(vars)).toEqual({ userPoolId: 'p', controlTable: 'c', auditTable: 'a', channels: { abc: 'web' } });
    expect(() => operatorEnvironment({ ...vars, OPERATOR_POOL_ID: '', BACKOFFICE_AUDIT_TABLE: undefined })).toThrow('OPERATOR_POOL_ID, BACKOFFICE_AUDIT_TABLE required');
  });
});
