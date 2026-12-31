import { describe, expect, it } from 'vitest';
import { deleteFamilyDirectory, putFamilyDirectory } from '../src/family-directory.ts';

const PK = 'FAMILY#F1';
const DELETED = { PK, SK: 'DIRECTORY#DELETED' };

const recorder = (error?: Error) => {
  const sent: { name: string; input: any }[] = [];
  const send = (command: unknown) => {
    sent.push({ name: (command as object).constructor.name, input: (command as { input: unknown }).input });
    return error ? Promise.reject(error) : Promise.resolve({});
  };
  return { sent, send };
};
const refused = (name: string, ...codes: string[]) => Object.assign(new Error(name), { name, CancellationReasons: codes.map((Code) => ({ Code })) });
const put = (client: ReturnType<typeof recorder>, version?: number) => putFamilyDirectory(client, 'read', PK, { members: [] }, version);

describe('members of a family in a read table (ADR-0094)', () => {
  it('the first write needs the family not to have been deleted', async () => {
    const client = recorder();
    expect(await put(client)).toBe('stored');
    expect(client.sent).toMatchObject([
      { name: 'TransactWriteCommand', input: { TransactItems: [{ ConditionCheck: { Key: DELETED, ConditionExpression: 'attribute_not_exists(PK)' } }, { Put: { Item: { PK, SK: 'DIRECTORY', members: [], directoryVersion: 1 }, ConditionExpression: 'attribute_not_exists(PK)' } }] } },
    ]);
  });

  it('the next ones only need the version read, which goes away with the family', async () => {
    const client = recorder();
    expect(await put(client, 3)).toBe('stored');
    expect(client.sent).toMatchObject([{ name: 'PutCommand', input: { Item: { directoryVersion: 4 }, ConditionExpression: 'directoryVersion = :v', ExpressionAttributeValues: { ':v': 3 } } }]);
  });

  it.each([
    ['deleted', refused('TransactionCanceledException', 'ConditionalCheckFailed', 'None')],
    ['conflict', refused('TransactionCanceledException', 'None', 'ConditionalCheckFailed')],
    ['conflict', refused('TransactionCanceledException', 'None', 'TransactionConflict')],
    ['conflict', refused('ConditionalCheckFailedException')],
  ])('%s: says why it was not stored', async (outcome, error) => {
    expect(await put(recorder(error))).toBe(outcome);
  });

  it('any other failure goes up, so the event is tried again', async () => {
    for (const error of [refused('ThrottlingException'), refused('TransactionCanceledException', 'None', 'ThrottlingError')]) await expect(put(recorder(error))).rejects.toBe(error);
  });

  it('a deleted family leaves a mark for longer than an event can wait in a queue', async () => {
    const client = recorder();
    await deleteFamilyDirectory(client, 'read', PK);
    const [{ Put, Delete }] = [Object.assign({}, ...client.sent[0]?.input.TransactItems)];
    expect(Delete).toEqual({ TableName: 'read', Key: { PK, SK: 'DIRECTORY' } });
    expect(Put.Item).toMatchObject(DELETED);
    expect(Put.Item.expiresAt - Date.now() / 1000).toBeGreaterThan(28 * 24 * 3600);
  });
});
