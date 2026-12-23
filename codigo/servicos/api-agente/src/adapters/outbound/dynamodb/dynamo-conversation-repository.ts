import { BatchWriteCommand, GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { ValidationError } from '@mfp/service-kit/errors';
import type { Conversation, ConversationSummary, Message } from '../../../domain/conversation.ts';
import type { ConversationPage, ConversationRepository } from '../../../ports/conversation-repository.ts';
import type { DocumentClientLike } from './document-client.ts';

/** Local index `PK` + `updatedAt`: strongly consistent, so a deleted conversation is gone from the next list. */
export const BY_UPDATED_AT = 'byUpdatedAt';

const BATCH = 25;
const MAX_BATCH_ATTEMPTS = 5;

export const userKey = (userId: string) => `USER#${userId}`;
export const conversationKey = (conversationId: string) => `CONV#${conversationId}`;
/** The owner is part of the key of the messages: an id alone reaches nothing. */
export const messagesKey = (userId: string, conversationId: string) => `USER#${userId}#CONV#${conversationId}`;

interface Key {
  readonly PK: string;
  readonly SK: string;
}

interface Page<T> {
  readonly Items?: T[];
  readonly LastEvaluatedKey?: Record<string, unknown>;
}

const encodeCursor = (key: Record<string, unknown>): string => Buffer.from(JSON.stringify([key.SK, key.updatedAt])).toString('base64url');

/** The cursor only carries the position; the partition always comes from the token. */
const decodeCursor = (cursor: string, PK: string): Key & { readonly updatedAt: string } => {
  try {
    const [SK, updatedAt] = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[];
    if (typeof SK === 'string' && SK.startsWith('CONV#') && typeof updatedAt === 'string') return { PK, SK, updatedAt };
  } catch {
    // Falls through to the 400 below.
  }
  throw new ValidationError('Invalid cursor.', [{ pointer: '?cursor', detail: 'invalid' }]);
};

const summaryOf = ({ conversationId, title, updatedAt, preview }: ConversationSummary): ConversationSummary => ({
  conversationId,
  title,
  updatedAt,
  ...(preview ? { preview } : {}),
});

const messageOf = ({ messageId, role, createdAt, state, inputMode, rating, parts }: Message): Message => ({
  messageId,
  role,
  createdAt,
  state,
  ...(inputMode ? { inputMode } : {}),
  ...(rating ? { rating } : {}),
  parts,
});

/**
 * Table `mfp-<env>-agente` (own table of the agent, CMK and TTL):
 * - conversation: `PK=USER#<userId>`, `SK=CONV#<conversationId>`, `updatedAt` (index `byUpdatedAt`);
 * - message: `PK=USER#<userId>#CONV#<conversationId>`, `SK=MSG#<messageId>` (ULID: time order).
 */
export class DynamoConversationRepository implements ConversationRepository {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#tableName = tableName;
  }

  async list(userId: string, options: { updatedAfter: string; limit: number; cursor?: string }): Promise<ConversationPage> {
    const PK = userKey(userId);
    const start = options.cursor ? decodeCursor(options.cursor, PK) : undefined;
    // The window moved past the cursor since the last page: nothing older is left, and DynamoDB refuses a start key
    // outside the key condition.
    if (start && start.updatedAt <= options.updatedAfter) return { items: [] };
    const out = (await this.#client.send(
      new QueryCommand({
        TableName: this.#tableName,
        IndexName: BY_UPDATED_AT,
        KeyConditionExpression: 'PK = :pk AND updatedAt > :after',
        ExpressionAttributeValues: { ':pk': PK, ':after': options.updatedAfter },
        ScanIndexForward: false,
        ConsistentRead: true,
        Limit: options.limit,
        ...(start ? { ExclusiveStartKey: start } : {}),
      }),
    )) as Page<ConversationSummary>;
    return {
      items: (out.Items ?? []).map(summaryOf),
      ...(out.LastEvaluatedKey ? { nextCursor: encodeCursor(out.LastEvaluatedKey) } : {}),
    };
  }

  async find(userId: string, conversationId: string): Promise<Conversation | undefined> {
    const [head, messages] = await Promise.all([
      this.#client.send(
        new GetCommand({
          TableName: this.#tableName,
          Key: { PK: userKey(userId), SK: conversationKey(conversationId) },
          ConsistentRead: true,
        }),
      ) as Promise<{ Item?: ConversationSummary }>,
      this.#queryAll<Message>(messagesKey(userId, conversationId), 'MSG#'),
    ]);
    return head.Item ? { ...summaryOf(head.Item), messages: messages.map(messageOf) } : undefined;
  }

  /** Messages first: if it stops halfway, the conversation is still listed and a new attempt finishes the job. */
  async delete(userId: string, conversationId: string): Promise<void> {
    await this.#deleteKeys(await this.#keys(messagesKey(userId, conversationId), 'MSG#'));
    await this.#deleteKeys([{ PK: userKey(userId), SK: conversationKey(conversationId) }]);
  }

  async deleteAll(userId: string): Promise<void> {
    for (const { SK } of await this.#keys(userKey(userId), 'CONV#')) await this.delete(userId, SK.slice('CONV#'.length));
  }

  #keys(PK: string, prefix: string): Promise<Key[]> {
    return this.#queryAll<Key>(PK, prefix, 'PK, SK');
  }

  async #queryAll<T>(PK: string, prefix: string, projection?: string): Promise<T[]> {
    const items: T[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#tableName,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
          ExpressionAttributeValues: { ':pk': PK, ':prefix': prefix },
          ConsistentRead: true,
          ...(projection ? { ProjectionExpression: projection } : {}),
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as Page<T>;
      items.push(...(page.Items ?? []));
      start = page.LastEvaluatedKey;
    } while (start);
    return items;
  }

  async #deleteKeys(keys: readonly Key[]): Promise<void> {
    for (let i = 0; i < keys.length; i += BATCH) {
      let requests: unknown[] = keys.slice(i, i + BATCH).map(({ PK, SK }) => ({ DeleteRequest: { Key: { PK, SK } } }));
      for (let attempt = 1; requests.length > 0; attempt += 1) {
        if (attempt > MAX_BATCH_ATTEMPTS) throw new Error('DynamoDB kept refusing part of the delete batch.');
        if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, 25 * 2 ** attempt));
        const out = (await this.#client.send(new BatchWriteCommand({ RequestItems: { [this.#tableName]: requests as never } }))) as {
          UnprocessedItems?: Record<string, unknown[]>;
        };
        requests = out.UnprocessedItems?.[this.#tableName] ?? [];
      }
    }
  }
}
