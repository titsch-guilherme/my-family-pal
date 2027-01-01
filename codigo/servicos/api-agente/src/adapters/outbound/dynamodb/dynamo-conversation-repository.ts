import { BatchWriteCommand, GetCommand, QueryCommand, TransactWriteCommand, UpdateCommand, type TransactWriteCommandInput, type UpdateCommandInput } from '@aws-sdk/lib-dynamodb';
import { ValidationError } from '@mfp/service-kit/errors';
import type { Conversation, ConversationSummary, Message } from '../../../domain/conversation.ts';
import type { PendingAction } from '../../../domain/pending-action.ts';
import type { ConversationPage, ConversationRepository, MessageRating, SessionActionReport, NewTurn, SentRequest, TurnHead, TurnStart } from '../../../ports/conversation-repository.ts';
import type { DocumentClientLike } from './document-client.ts';

/** Local index `PK` + `updatedAt`: strongly consistent, so a deleted conversation is gone from the next list. */
export const BY_UPDATED_AT = 'byUpdatedAt';

const BATCH = 25;
const MAX_BATCH_ATTEMPTS = 5;

export const userKey = (userId: string) => `USER#${userId}`;
export const conversationKey = (conversationId: string) => `CONV#${conversationId}`;
/** The owner is part of the key of the messages: an id alone reaches nothing. */
export const messagesKey = (userId: string, conversationId: string) => `USER#${userId}#CONV#${conversationId}`;

const messageKey = (messageId: string) => `MSG#${messageId}`;
const sentKey = (clientMessageId: string) => `SENT#${clientMessageId}`;
const sharedKey = (messageId: string) => `SHARED#${messageId}`;
const actionKey = (pendingActionId: string) => `ACTION#${pendingActionId}`;

/** An app only sends the same message again shortly after the first attempt. */
const SENT_TTL_SECONDS = 24 * 60 * 60;

/** A touch only matters for minutes; the card in the message keeps what was decided. */
const ACTION_TTL_SECONDS = 24 * 60 * 60;

interface Key {
  readonly PK: string;
  readonly SK: string;
}

interface Held extends Key {
  readonly conversationId: string;
}

const HELD = 'PK, SK, conversationId';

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

const messageOf = ({ messageId, role, createdAt, state, inputMode, rating, parts, choice, executingUntil, filtered, changed, made }: Message): Message => ({
  messageId,
  role,
  createdAt,
  state,
  ...(inputMode ? { inputMode } : {}),
  ...(rating ? { rating } : {}),
  parts,
  ...(choice ? { choice } : {}),
  ...(executingUntil ? { executingUntil } : {}),
  ...(filtered ? { filtered } : {}),
  ...(changed ? { changed } : {}),
  ...(made ? { made } : {}),
});

interface Cancelled {
  readonly name: string;
  readonly CancellationReasons?: ReadonlyArray<{ readonly Code?: string }>;
}

const reasonsOf = (error: unknown): readonly string[] =>
  (error as Cancelled).name === 'TransactionCanceledException' ? ((error as Cancelled).CancellationReasons ?? []).map(({ Code }) => Code ?? 'None') : [];

/** Lost to a condition, or to another write of the same conversation at the same time. */
const isCancelled = (error: unknown): boolean => reasonsOf(error).some((code) => code === 'ConditionalCheckFailed' || code === 'TransactionConflict');

/** Another write of the same item was in progress: the same call may go through right after. The SDK does not repeat it. */
const isConflict = (error: unknown): boolean => {
  const reasons = reasonsOf(error);
  return (error as Cancelled).name === 'TransactionConflictException' || (reasons.includes('TransactionConflict') && !reasons.includes('ConditionalCheckFailed'));
};

const MAX_CONFLICT_ATTEMPTS = 5;

/** "Parar" and the end of the answer write the same conversation, often at the same instant. */
const repeatingConflicts = async (write: () => Promise<unknown>): Promise<void> => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      await write();
      return;
    } catch (error) {
      if (!isConflict(error) || attempt === MAX_CONFLICT_ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, 25 * 2 ** attempt));
    }
  }
};

const isConditionFailed = (error: unknown): boolean =>
  (error as Cancelled).name === 'ConditionalCheckFailedException' || reasonsOf(error).includes('ConditionalCheckFailed');

/**
 * Table `mfp-<env>-agente` (own table of the agent, CMK and TTL):
 * - conversation: `PK=USER#<userId>`, `SK=CONV#<conversationId>`, `updatedAt` (index `byUpdatedAt`);
 *   `pendingActionId` while it waits for a touch;
 *   while an answer is being written it also has `activeMessageId`, `activeUntil` and, after "Parar", `stopMessageId`;
 * - message sent: `PK=USER#<userId>`, `SK=SENT#<clientMessageId>` (`ttl`), so that sending it again is not a new request;
 * - action waiting for a touch, or decided: `PK=USER#<userId>`, `SK=ACTION#<pendingActionId>` (`ttl`);
 * - message: `PK=USER#<userId>#CONV#<conversationId>`, `SK=MSG#<messageId>` (ULID: time order).
 *
 * Table `mfp-<env>-agente-shared`, apart so that whoever reads it reaches no other conversation (ADR-0053 §5): what the
 * person sent to the team, `PK=USER#<userId>`, `SK=SHARED#<messageId>` (`ttl`).
 */
export class DynamoConversationRepository implements ConversationRepository {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;
  readonly #sharedTableName: string;

  constructor(client: DocumentClientLike, tableName: string, sharedTableName: string) {
    this.#client = client;
    this.#tableName = tableName;
    this.#sharedTableName = sharedTableName;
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

  async find(userId: string, conversationId: string, lastMessages?: number): Promise<Conversation | undefined> {
    const [head, messages] = await Promise.all([
      this.#client.send(
        new GetCommand({
          TableName: this.#tableName,
          Key: { PK: userKey(userId), SK: conversationKey(conversationId) },
          ConsistentRead: true,
        }),
      ) as Promise<{ Item?: ConversationSummary & { pendingActionId?: string } }>,
      lastMessages === undefined
        ? this.#queryAll<Message>(messagesKey(userId, conversationId), 'MSG#')
        : this.#queryNewest<Message>(messagesKey(userId, conversationId), 'MSG#', lastMessages),
    ]);
    if (!head.Item) return undefined;
    const { pendingActionId } = head.Item;
    return { ...summaryOf(head.Item), ...(pendingActionId ? { pendingActionId } : {}), messages: messages.map(messageOf) };
  }

  /**
   * What it holds first: if it stops halfway, the conversation is still listed and a new attempt finishes the job. Then
   * once more, for an answer that was written in between; without the conversation, none is written anymore.
   */
  async delete(userId: string, conversationId: string): Promise<void> {
    await this.#deleteHeld(userId, conversationId);
    await this.#deleteKeys([{ PK: userKey(userId), SK: conversationKey(conversationId) }]);
    await this.#deleteHeld(userId, conversationId);
  }

  async deleteAll(userId: string): Promise<void> {
    for (const { SK } of await this.#keys(userKey(userId), 'CONV#')) await this.delete(userId, SK.slice('CONV#'.length));
  }

  /** The records of `DynamoActionLog` stay: they are the audit, with a retention of their own (RN-IA-LIMITES-010). */
  async erase(userId: string): Promise<void> {
    await this.deleteAll(userId);
    // What was sent, the decided actions and the counters of `DynamoUsageRepository`, all in the partition of the person.
    for (const prefix of ['SENT#', 'ACTION#', 'USAGE#']) await this.#deleteKeys(await this.#keys(userKey(userId), prefix));
    await this.#deleteKeys(await this.#sharedKeys(userId), this.#sharedTableName);
  }

  async findSent(userId: string, clientMessageId: string): Promise<SentRequest | undefined> {
    const sent = await this.#get<SentRequest>({ PK: userKey(userId), SK: sentKey(clientMessageId) });
    return sent && { conversationId: sent.conversationId, messageId: sent.messageId };
  }

  async startTurn(userId: string, turn: NewTurn): Promise<TurnStart> {
    const { conversationId, title, now, busyUntil } = turn;
    const PK = userKey(userId);
    const [, answer] = turn.messages;
    const head = { PK, SK: conversationKey(conversationId) };
    const sent = { PK, SK: sentKey(turn.clientMessageId) };
    const takeConversation =
      title === undefined
        ? {
            Update: {
              TableName: this.#tableName,
              Key: head,
              UpdateExpression: 'SET updatedAt = :now, activeMessageId = :id, activeUntil = :until REMOVE stopMessageId, pendingActionId',
              ConditionExpression: 'attribute_exists(PK) AND updatedAt > :after AND (attribute_not_exists(activeUntil) OR activeUntil <= :now)',
              ExpressionAttributeValues: { ':now': now, ':id': answer.messageId, ':until': busyUntil, ':after': turn.retainedAfter },
            },
          }
        : {
            Put: {
              TableName: this.#tableName,
              Item: { ...head, conversationId, title, updatedAt: now, activeMessageId: answer.messageId, activeUntil: busyUntil },
              ConditionExpression: 'attribute_not_exists(PK)',
            },
          };
    try {
      await this.#client.send(
        new TransactWriteCommand({
          TransactItems: [
            {
              Put: {
                TableName: this.#tableName,
                Item: { ...sent, conversationId, messageId: answer.messageId, ttl: Math.floor(Date.parse(now) / 1000) + SENT_TTL_SECONDS },
                ConditionExpression: 'attribute_not_exists(PK)',
              },
            },
            takeConversation,
            ...turn.messages.map((message) => ({ Put: { TableName: this.#tableName, Item: this.#messageItem(userId, conversationId, message) } })).map(({ Put }, index) => ({
              // In the place of a failed attempt, and never over an answer that came meanwhile.
              Put: index === 0 ? Put : { ...Put, ConditionExpression: 'attribute_not_exists(PK) OR #state = :failed', ExpressionAttributeNames: { '#state': 'state' }, ExpressionAttributeValues: { ':failed': 'failed' } },
            })),
          ],
        }),
      );
      return { state: 'started' };
    } catch (error) {
      if (!isCancelled(error)) throw error;
    }
    // Refused: the reasons tell which condition failed, but not what to answer.
    const [before, conversation] = await Promise.all([this.findSent(userId, turn.clientMessageId), this.#get<ConversationSummary>(head)]);
    if (before) return { state: 'duplicate', ...before };
    // A new conversation is only refused by the same request arriving twice at once.
    if (title !== undefined) return { state: 'busy' };
    return { state: conversation && conversation.updatedAt > turn.retainedAfter ? 'busy' : 'missing' };
  }

  async finishTurn(userId: string, conversationId: string, answer: Message, { updatedAt, preview, pendingAction }: TurnHead): Promise<void> {
    await this.#writeIf([
      {
        Update: {
          TableName: this.#tableName,
          Key: { PK: userKey(userId), SK: conversationKey(conversationId) },
          UpdateExpression: `SET updatedAt = :now${preview ? ', preview = :preview' : ''}${pendingAction ? ', pendingActionId = :action' : ''} REMOVE activeMessageId, activeUntil, stopMessageId`,
          ConditionExpression: 'activeMessageId = :id',
          ExpressionAttributeValues: {
            ':now': updatedAt,
            ':id': answer.messageId,
            ...(preview ? { ':preview': preview } : {}),
            ...(pendingAction ? { ':action': pendingAction.pendingActionId } : {}),
          },
        },
      },
      { Put: { TableName: this.#tableName, Item: this.#messageItem(userId, conversationId, answer) } },
      ...(pendingAction ? [{ Put: { TableName: this.#tableName, Item: this.#actionItem(userId, pendingAction) } }] : []),
    ]);
  }

  async findAction(userId: string, pendingActionId: string): Promise<PendingAction | undefined> {
    const item = await this.#get<PendingAction & Key & { ttl: number }>({ PK: userKey(userId), SK: actionKey(pendingActionId) });
    if (!item) return undefined;
    const { PK: _pk, SK: _sk, ttl: _ttl, ...action } = item;
    return action;
  }

  async decideAction(userId: string, action: PendingAction, answer: Message): Promise<boolean> {
    return await this.#writeIf([
      {
        Update: {
          TableName: this.#tableName,
          Key: { PK: userKey(userId), SK: conversationKey(action.conversationId) },
          UpdateExpression: 'REMOVE pendingActionId',
          ConditionExpression: 'pendingActionId = :action',
          ExpressionAttributeValues: { ':action': action.pendingActionId },
        },
      },
      { Put: { TableName: this.#tableName, Item: this.#actionItem(userId, action) } },
      { Update: this.#cardUpdate(userId, action.conversationId, answer) },
    ]);
  }

  async finishAction(userId: string, action: PendingAction, answer: Message, updatedAt?: string): Promise<void> {
    const outcome: NonNullable<TransactWriteCommandInput['TransactItems']> = [
      {
        Put: {
          TableName: this.#tableName,
          Item: this.#actionItem(userId, action),
          ConditionExpression: '#state = :confirmed',
          ExpressionAttributeNames: { '#state': 'state' },
          ExpressionAttributeValues: { ':confirmed': 'confirmed' },
        },
      },
      { Update: this.#cardUpdate(userId, action.conversationId, answer) },
    ];
    if (action.state === 'pending' && updatedAt) {
      const waitAgain = {
        Update: {
          TableName: this.#tableName,
          Key: { PK: userKey(userId), SK: conversationKey(action.conversationId) },
          UpdateExpression: 'SET pendingActionId = :action',
          ConditionExpression: 'updatedAt = :seen',
          ExpressionAttributeValues: { ':action': action.pendingActionId, ':seen': updatedAt },
        },
      };
      if (await this.#writeIf([...outcome, waitAgain])) return;
    }
    // Without the wait, the card shows that another request replaced it.
    await this.#writeIf(outcome);
  }

  /** Only that card: the rest of the message may be changing with the outcome of another action. */
  async markUndone(userId: string, conversationId: string, actionId: string): Promise<void> {
    const messages = await this.#queryAll<Message>(messagesKey(userId, conversationId), 'MSG#');
    const isCard = (part: Message['parts'][number]): boolean => part.type === 'result_card' && part.actionId === actionId;
    const message = messages.find(({ parts }) => parts.some(isCard));
    if (!message) return;
    const card = `parts[${message.parts.findIndex(isCard)}]`;
    await this.#updateIf({
      Key: { PK: messagesKey(userId, conversationId), SK: messageKey(message.messageId) },
      UpdateExpression: `SET ${card}.#undo = :undo`,
      ConditionExpression: `${card}.actionId = :action`,
      ExpressionAttributeNames: { '#undo': 'undo' },
      ExpressionAttributeValues: { ':undo': { state: 'done' }, ':action': actionId },
    });
  }

  async reportAction(userId: string, { conversationId, messageId, action, state }: SessionActionReport): Promise<void> {
    const Key = { PK: messagesKey(userId, conversationId), SK: messageKey(messageId) };
    const index = (await this.#get<Message>(Key))?.parts.findIndex((part) => part.type === 'session_action' && part.action === action) ?? -1;
    if (index === -1) return;
    await this.#updateIf({
      Key,
      UpdateExpression: `SET parts[${index}].#state = :state`,
      ConditionExpression: `parts[${index}].#action = :action`,
      ExpressionAttributeNames: { '#state': 'state', '#action': 'action' },
      ExpressionAttributeValues: { ':state': state, ':action': action },
    });
  }

  async rate(userId: string, { conversationId, messageId, rating, shared }: MessageRating): Promise<void> {
    const copyKey = { PK: userKey(userId), SK: sharedKey(messageId) };
    await this.#writeIf([
      {
        Update: {
          TableName: this.#tableName,
          Key: { PK: messagesKey(userId, conversationId), SK: messageKey(messageId) },
          UpdateExpression: rating ? 'SET rating = :rating' : 'REMOVE rating',
          ConditionExpression: 'attribute_exists(PK)',
          ...(rating ? { ExpressionAttributeValues: { ':rating': rating } } : {}),
        },
      },
      shared
        ? { Put: { TableName: this.#sharedTableName, Item: { ...copyKey, ...shared, ttl: Math.floor(Date.parse(shared.expiresAt) / 1000) } } }
        : { Delete: { TableName: this.#sharedTableName, Key: copyKey } },
    ]);
  }

  /** All or nothing. `false` when a condition does not hold. */
  async #writeIf(items: NonNullable<TransactWriteCommandInput['TransactItems']>): Promise<boolean> {
    try {
      await repeatingConflicts(() => this.#client.send(new TransactWriteCommand({ TransactItems: items })));
      return true;
    } catch (error) {
      if (isConditionFailed(error)) return false;
      throw error;
    }
  }

  async requestStop(userId: string, conversationId: string, messageId: string): Promise<void> {
    await this.#updateIf({
      Key: { PK: userKey(userId), SK: conversationKey(conversationId) },
      UpdateExpression: 'SET stopMessageId = :id',
      ConditionExpression: 'activeMessageId = :id',
      ExpressionAttributeValues: { ':id': messageId },
    });
  }

  /** Does nothing when the condition does not hold. */
  async #updateIf(update: Omit<UpdateCommandInput, 'TableName'>): Promise<void> {
    try {
      await repeatingConflicts(() => this.#client.send(new UpdateCommand({ TableName: this.#tableName, ...update } as UpdateCommandInput)));
    } catch (error) {
      if (!isConditionFailed(error)) throw error;
    }
  }

  async stopRequested(userId: string, conversationId: string, messageId: string): Promise<boolean> {
    const head = await this.#get<{ stopMessageId?: string }>({ PK: userKey(userId), SK: conversationKey(conversationId) });
    return !head || head.stopMessageId === messageId;
  }

  #actionItem(userId: string, action: PendingAction) {
    const ttl = Math.floor(Date.parse(action.expiresAt) / 1000) + ACTION_TTL_SECONDS;
    return { PK: userKey(userId), SK: actionKey(action.pendingActionId), ...action, ttl };
  }

  /** Only what an action changes in its message: the person may rate it meanwhile. A deleted conversation does not get it back. */
  #cardUpdate(userId: string, conversationId: string, { messageId, parts, executingUntil }: Message) {
    return {
      TableName: this.#tableName,
      Key: { PK: messagesKey(userId, conversationId), SK: messageKey(messageId) },
      UpdateExpression: `SET parts = :parts${executingUntil ? ', executingUntil = :until' : ' REMOVE executingUntil'}`,
      ConditionExpression: 'attribute_exists(PK)',
      ExpressionAttributeValues: { ':parts': parts, ...(executingUntil ? { ':until': executingUntil } : {}) },
    };
  }

  #messageItem(userId: string, conversationId: string, message: Message) {
    return { PK: messagesKey(userId, conversationId), SK: messageKey(message.messageId), ...messageOf(message) };
  }

  async #get<T>(Key: Key): Promise<T | undefined> {
    return ((await this.#client.send(new GetCommand({ TableName: this.#tableName, Key, ConsistentRead: true }))) as { Item?: T }).Item;
  }

  /** The messages, the actions proposed in it and what was sent of it to the team. These are few, for the `ttl` removes them. */
  async #deleteHeld(userId: string, conversationId: string): Promise<void> {
    const [messages, actions, shared] = await Promise.all([
      this.#keys(messagesKey(userId, conversationId), 'MSG#'),
      this.#queryAll<Held>(userKey(userId), 'ACTION#', HELD),
      this.#sharedKeys(userId),
    ]);
    const ofIt = (items: readonly Held[]) => items.filter((item) => item.conversationId === conversationId);
    await this.#deleteKeys([...messages, ...ofIt(actions)]);
    await this.#deleteKeys(ofIt(shared), this.#sharedTableName);
  }

  #sharedKeys(userId: string): Promise<Held[]> {
    return this.#queryAll<Held>(userKey(userId), 'SHARED#', HELD, this.#sharedTableName);
  }

  #keys(PK: string, prefix: string): Promise<Key[]> {
    return this.#queryAll<Key>(PK, prefix, 'PK, SK');
  }

  /** The newest `limit` items, oldest first. */
  async #queryNewest<T>(PK: string, prefix: string, limit: number): Promise<T[]> {
    const items: T[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#tableName,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
          ExpressionAttributeValues: { ':pk': PK, ':prefix': prefix },
          ConsistentRead: true,
          ScanIndexForward: false,
          Limit: limit - items.length,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as Page<T>;
      items.push(...(page.Items ?? []));
      start = page.LastEvaluatedKey;
    } while (start && items.length < limit);
    return items.reverse();
  }

  async #queryAll<T>(PK: string, prefix: string, projection?: string, tableName = this.#tableName): Promise<T[]> {
    const items: T[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: tableName,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
          ExpressionAttributeValues: { ':pk': PK, ':prefix': prefix },
          ConsistentRead: true,
          // `Select` by name: without it, the permission to read the copies sent to the team does not match (agente-stack.ts).
          ...(projection ? { ProjectionExpression: projection, Select: 'SPECIFIC_ATTRIBUTES' as const } : {}),
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as Page<T>;
      items.push(...(page.Items ?? []));
      start = page.LastEvaluatedKey;
    } while (start);
    return items;
  }

  async #deleteKeys(keys: readonly Key[], tableName = this.#tableName): Promise<void> {
    for (let i = 0; i < keys.length; i += BATCH) {
      let requests: unknown[] = keys.slice(i, i + BATCH).map(({ PK, SK }) => ({ DeleteRequest: { Key: { PK, SK } } }));
      for (let attempt = 1; requests.length > 0; attempt += 1) {
        if (attempt > MAX_BATCH_ATTEMPTS) throw new Error('DynamoDB kept refusing part of the delete batch.');
        if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, 25 * 2 ** attempt));
        const out = (await this.#client.send(new BatchWriteCommand({ RequestItems: { [tableName]: requests as never } }))) as {
          UnprocessedItems?: Record<string, unknown[]>;
        };
        requests = out.UnprocessedItems?.[tableName] ?? [];
      }
    }
  }
}
