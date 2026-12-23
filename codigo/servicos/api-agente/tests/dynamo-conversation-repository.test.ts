import { BatchWriteCommand, GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { describe, expect, it } from 'vitest';
import { DynamoConversationRepository } from '../src/adapters/outbound/dynamodb/dynamo-conversation-repository.ts';

type Item = Record<string, unknown> & { PK: string; SK: string };

/** Just enough DynamoDB for this adapter: key conditions, pages of `pageSize` and batches that refuse items once. */
class FakeTable {
  items: Item[];
  readonly pageSize: number;
  refuseNext = 0;
  failMessagesDelete = false;

  constructor(items: Item[], pageSize = 100) {
    this.items = items;
    this.pageSize = pageSize;
  }

  async send(command: unknown): Promise<unknown> {
    if (command instanceof GetCommand) {
      const { PK, SK } = command.input.Key as Item;
      return { Item: this.items.find((item) => item.PK === PK && item.SK === SK) };
    }
    if (command instanceof QueryCommand) return this.#query(command.input);
    if (command instanceof BatchWriteCommand) {
      const requests = command.input.RequestItems?.agente as Array<{ DeleteRequest: { Key: Item } }>;
      expect(requests.length).toBeLessThanOrEqual(25);
      if (this.failMessagesDelete) throw new Error('throttled');
      const refused = requests.splice(0, this.refuseNext);
      this.refuseNext = 0;
      for (const { DeleteRequest: { Key } } of requests) this.items = this.items.filter((item) => item.PK !== Key.PK || item.SK !== Key.SK);
      return { UnprocessedItems: refused.length > 0 ? { agente: refused } : {} };
    }
    throw new Error('unexpected command');
  }

  #query(input: QueryCommand['input']): unknown {
    expect(input.ConsistentRead).toBe(true);
    const values = input.ExpressionAttributeValues as Record<string, string>;
    const byDate = input.IndexName === 'byUpdatedAt';
    if (byDate && input.ExclusiveStartKey && String(input.ExclusiveStartKey.updatedAt) <= (values[':after'] as string)) {
      throw new Error('ValidationException: The provided starting key is outside the range of the key condition');
    }
    const field = byDate ? 'updatedAt' : 'SK';
    const found = this.items
      .filter((item) => item.PK === values[':pk'])
      .filter((item) => (byDate ? String(item.updatedAt) > (values[':after'] as string) : item.SK.startsWith(values[':prefix'] as string)))
      .sort((a, b) => (String(a[field]) < String(b[field]) ? -1 : 1) * (input.ScanIndexForward === false ? -1 : 1));
    const start = input.ExclusiveStartKey ? found.findIndex((item) => item.SK === input.ExclusiveStartKey?.SK) + 1 : 0;
    const end = start + (input.Limit ?? this.pageSize);
    const last = found[end - 1];
    return { Items: found.slice(start, end), ...(last && end < found.length ? { LastEvaluatedKey: { PK: last.PK, SK: last.SK, updatedAt: last.updatedAt } } : {}) };
  }
}

const head = (user: string, id: string, updatedAt: string): Item => ({ PK: `USER#${user}`, SK: `CONV#${id}`, conversationId: id, title: id, updatedAt, expiresAt: 1 });
const messages = (user: string, id: string, count: number): Item[] =>
  Array.from({ length: count }, (_, i) => ({
    PK: `USER#${user}#CONV#${id}`,
    SK: `MSG#${String(i).padStart(3, '0')}`,
    messageId: String(i).padStart(3, '0'),
    role: 'user',
    createdAt: '2026-12-08T12:00:00.000Z',
    state: 'complete',
    parts: [],
  }));

const setup = (pageSize?: number) => {
  const table = new FakeTable(
    [
      head('g', 'a', '2026-12-05T00:00:00.000Z'),
      head('g', 'b', '2026-12-08T00:00:00.000Z'),
      head('g', 'old', '2026-01-01T00:00:00.000Z'),
      head('m', 'c', '2026-12-07T00:00:00.000Z'),
      ...messages('g', 'b', 60),
      ...messages('m', 'c', 2),
    ],
    pageSize,
  );
  return { table, repository: new DynamoConversationRepository(table, 'agente') };
};
const updatedAfter = '2026-09-09T00:00:00.000Z';

describe('DynamoConversationRepository', () => {
  it('lists newest first, only the owner and the retention window, without storage fields', async () => {
    const { repository } = setup();
    expect(await repository.list('g', { updatedAfter, limit: 10 })).toEqual({
      items: [
        { conversationId: 'b', title: 'b', updatedAt: '2026-12-08T00:00:00.000Z' },
        { conversationId: 'a', title: 'a', updatedAt: '2026-12-05T00:00:00.000Z' },
      ],
    });
  });

  it('continues from the cursor, which fits the contract and never changes the owner', async () => {
    const { repository } = setup();
    const { nextCursor = '' } = await repository.list('g', { updatedAfter, limit: 1 });
    expect(nextCursor.length).toBeGreaterThan(0);
    expect(nextCursor.length).toBeLessThanOrEqual(200);
    expect((await repository.list('g', { updatedAfter, limit: 1, cursor: nextCursor })).items[0]?.conversationId).toBe('a');
    expect((await repository.list('m', { updatedAfter, limit: 5, cursor: nextCursor })).items.map((c) => c.conversationId)).toEqual(['c']);
    await expect(repository.list('g', { updatedAfter, limit: 1, cursor: 'x' })).rejects.toMatchObject({ status: 400 });
  });

  it('ends the list when the retention window passed the cursor between two pages', async () => {
    const { repository } = setup();
    const { nextCursor = '' } = await repository.list('g', { updatedAfter, limit: 1 });
    expect(await repository.list('g', { updatedAfter: '2026-12-08T00:00:00.000Z', limit: 1, cursor: nextCursor })).toEqual({ items: [] });
  });

  it('reads every page of messages in order, and nothing for someone else', async () => {
    const { repository } = setup(25);
    const found = await repository.find('g', 'b');
    expect(found?.messages.map((m) => m.messageId)).toEqual(messages('g', 'b', 60).map((m) => m.messageId));
    expect(found?.messages[0]).not.toHaveProperty('PK');
    expect(await repository.find('m', 'b')).toBeUndefined();
  });

  it('deletes the conversation and all its messages, repeating what the batch refused', async () => {
    const { table, repository } = setup();
    table.refuseNext = 3;
    await repository.delete('g', 'b');
    expect(table.items.filter((item) => item.PK.includes('#CONV#b') || item.SK === 'CONV#b')).toEqual([]);
    expect(await repository.find('m', 'c')).toBeDefined();
  });

  it('keeps the conversation listed when the messages could not be deleted, so a retry finishes it', async () => {
    const { table, repository } = setup();
    table.failMessagesDelete = true;
    await expect(repository.deleteAll('g')).rejects.toThrow();
    table.failMessagesDelete = false;
    expect((await repository.list('g', { updatedAfter, limit: 10 })).items).toHaveLength(2);
    await repository.deleteAll('g');
    expect(table.items.every((item) => item.PK.startsWith('USER#m'))).toBe(true);
  });
});
