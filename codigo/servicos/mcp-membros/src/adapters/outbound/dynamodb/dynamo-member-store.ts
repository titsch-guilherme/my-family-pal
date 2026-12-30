import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { periodsAt, secondsUntil } from '../../../domain/call-limit.ts';
import { BURST_MS, FREE_CHANGES, recentChanges } from '../../../domain/confirmation.ts';
import type { Confirmation, MemberStore } from '../../../ports/member-store.ts';

/** What the adapter needs from `DynamoDBDocumentClient`. */
export interface DocumentClientLike {
  send(command: unknown): Promise<unknown>;
}

export const createDocumentClient = (): DocumentClientLike => DynamoDBDocumentClient.from(new DynamoDBClient({}));

/** Two at once of the same person: the second one reads again. */
const ATTEMPTS = 5;

const seconds = (time: number): number => Math.ceil(time / 1_000);
const wasRefused = (error: unknown): boolean => (error as Error).name === 'ConditionalCheckFailedException';

/**
 * Table of the server, all of it with `ttl`, by `PK=PERSON#<id>` (and the use of each client, in `dynamo-client-uses.ts`):
 * - calls: `SK=CALLS#<minute>` and `CALLS#<day>`, in UTC;
 * - last changes: `SK=CHANGES`, the times that still count;
 * - confirmations that wait: `SK=CONFIRMATION#<id>`, with a hash of what was shown and no data of the family.
 */
export class DynamoMemberStore implements MemberStore {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#tableName = tableName;
  }

  async takeCall(personId: string, now: Date): Promise<number | undefined> {
    // One after the other: a client in a loop spends its minutes, and not the whole day of the person.
    for (const { id, max, endsAt } of periodsAt(now)) {
      const { Attributes } = (await this.#client.send(
        new UpdateCommand({
          TableName: this.#tableName,
          Key: { PK: `PERSON#${personId}`, SK: `CALLS#${id}` },
          UpdateExpression: 'SET #ttl = :ttl ADD calls :one',
          ExpressionAttributeNames: { '#ttl': 'ttl' },
          ExpressionAttributeValues: { ':ttl': seconds(endsAt), ':one': 1 },
          ReturnValues: 'UPDATED_NEW',
        }),
      )) as { readonly Attributes: { readonly calls: number } };
      if (Attributes.calls > max) return secondsUntil(endsAt, now);
    }
    return undefined;
  }

  async takeFreeChange(personId: string, now: Date): Promise<boolean> {
    return this.#addChange(personId, now, FREE_CHANGES);
  }

  async countChange(personId: string, now: Date): Promise<void> {
    await this.#addChange(personId, now, Number.POSITIVE_INFINITY);
  }

  async #addChange(personId: string, now: Date, max: number): Promise<boolean> {
    const Key = { PK: `PERSON#${personId}`, SK: 'CHANGES' };
    for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
      const { Item } = (await this.#client.send(new GetCommand({ TableName: this.#tableName, Key, ConsistentRead: true }))) as { readonly Item?: { readonly times: readonly number[]; readonly revision: number } };
      const recent = recentChanges(Item?.times ?? [], now);
      if (recent.length >= max) return false;
      try {
        await this.#client.send(
          new PutCommand({
            TableName: this.#tableName,
            // Past the limit, one more says nothing new.
            Item: { ...Key, times: [...recent, now.getTime()].slice(-FREE_CHANGES), revision: (Item?.revision ?? 0) + 1, ttl: seconds(now.getTime() + BURST_MS) },
            ConditionExpression: Item ? 'revision = :revision' : 'attribute_not_exists(PK)',
            ...(Item ? { ExpressionAttributeValues: { ':revision': Item.revision } } : {}),
          }),
        );
        return true;
      } catch (error) {
        if (!wasRefused(error)) throw error;
      }
    }
    // So many at once are a burst: the next step is a preview.
    return false;
  }

  async keep({ id, personId, connectionId, fingerprint }: Confirmation, expiresAt: Date): Promise<void> {
    const at = expiresAt.getTime();
    await this.#client.send(new PutCommand({ TableName: this.#tableName, Item: { PK: `PERSON#${personId}`, SK: `CONFIRMATION#${id}`, connectionId, fingerprint, expiresAt: at, ttl: seconds(at) } }));
  }

  async use({ id, personId, connectionId, fingerprint }: Confirmation, now: Date): Promise<boolean> {
    try {
      await this.#client.send(
        new DeleteCommand({
          TableName: this.#tableName,
          Key: { PK: `PERSON#${personId}`, SK: `CONFIRMATION#${id}` },
          // The `ttl` takes a while to remove an item: the time is checked here.
          ConditionExpression: 'connectionId = :connectionId AND fingerprint = :fingerprint AND expiresAt > :now',
          ExpressionAttributeValues: { ':connectionId': connectionId, ':fingerprint': fingerprint, ':now': now.getTime() },
        }),
      );
      return true;
    } catch (error) {
      if (wasRefused(error)) return false;
      throw error;
    }
  }
}
