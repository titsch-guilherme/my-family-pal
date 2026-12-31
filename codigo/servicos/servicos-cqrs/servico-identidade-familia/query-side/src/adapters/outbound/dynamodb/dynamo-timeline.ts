import { BatchWriteCommand, PutCommand, QueryCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { cancellationCodes, sendPastConflicts } from '@mfp/service-kit/transactions';
import { TIMELINE_MONTHS, type TimelineEntry, type TimelineOwner } from '../../../domain/timeline.ts';
import type { TimelineStore } from '../../../ports/timeline.ts';
import type { DocumentClientLike } from './document-client.ts';

const PAGE = 100;
/** Most a BatchWriteItem takes. */
const BATCH = 25;
const ATTEMPTS = 5;
const RETENTION_SECONDS = TIMELINE_MONTHS * 31 * 24 * 60 * 60;

/** Key of the mark of a deleted owner. The keys of the entries start with the year, so they all come before `AFTER_ENTRIES`. */
const DELETED = 'DELETED';
const AFTER_ENTRIES = ':';
/** More than the 14 days a message can wait in the queue and in its DLQ. */
const MARK_SECONDS = 30 * 24 * 60 * 60;

const partitionOf = (owner: TimelineOwner): string => ('familyId' in owner ? `FAMILY#${owner.familyId}` : `USER#${owner.userId}`);

const isRefusedByMark = (error: unknown): boolean => cancellationCodes(error).includes('ConditionalCheckFailed');

interface Page {
  readonly Items?: ReadonlyArray<TimelineEntry & { readonly PK: string; readonly SK: string; readonly expiresAt: number }>;
  readonly LastEvaluatedKey?: Record<string, unknown>;
}

/** Table `mfp-<env>-identidade-familia-timeline`: `PK=FAMILY#<id>` or `USER#<id>`, `SK=<at>#<id>`, or `SK=DELETED` for 30 days. */
export class DynamoTimeline implements TimelineStore {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#table = tableName;
  }

  /**
   * The entry may come after the deletion: the queue does not keep the order, and a sign-in can still happen while the
   * login is being removed. One transaction looks for the mark and writes, so an entry is either refused by the mark or
   * was there before it, and `delete` finds it. Two entries of the same owner at the same moment stop each other on the
   * mark, so the transaction is tried again (DIV-2348).
   */
  async put(owner: TimelineOwner, entry: TimelineEntry): Promise<void> {
    const PK = partitionOf(owner);
    const expiresAt = Math.floor(Date.parse(entry.at) / 1000) + RETENTION_SECONDS;
    try {
      await sendPastConflicts(
        this.#client,
        new TransactWriteCommand({
          TransactItems: [
            { ConditionCheck: { TableName: this.#table, Key: { PK, SK: DELETED }, ConditionExpression: 'attribute_not_exists(PK)' } },
            { Put: { TableName: this.#table, Item: { PK, SK: `${entry.at}#${entry.id}`, ...entry, expiresAt } } },
          ],
        }),
      );
    } catch (error) {
      if (!isRefusedByMark(error)) throw error;
    }
  }

  read(owner: TimelineOwner, before?: string): AsyncGenerator<TimelineEntry> {
    return this.#read(owner, before ?? AFTER_ENTRIES, false);
  }

  async *#read(owner: TimelineOwner, before: string, consistent: boolean): AsyncGenerator<TimelineEntry> {
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: 'PK = :pk AND SK < :before',
          ExpressionAttributeValues: { ':pk': partitionOf(owner), ':before': before },
          ScanIndexForward: false,
          ConsistentRead: consistent,
          Limit: PAGE,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as Page;
      for (const { PK: _pk, SK: _sk, expiresAt: _expiresAt, ...entry } of page.Items ?? []) yield entry;
      start = page.LastEvaluatedKey;
    } while (start);
  }

  async delete(owner: TimelineOwner): Promise<void> {
    const PK = partitionOf(owner);
    // Before reading what there is to delete: see `put`.
    await sendPastConflicts(this.#client, new PutCommand({ TableName: this.#table, Item: { PK, SK: DELETED, expiresAt: Math.floor(Date.now() / 1000) + MARK_SECONDS } }));
    const keys: { PK: string; SK: string }[] = [];
    for await (const { at, id } of this.#read(owner, AFTER_ENTRIES, true)) keys.push({ PK, SK: `${at}#${id}` });
    for (let i = 0; i < keys.length; i += BATCH) {
      let pending: unknown[] = keys.slice(i, i + BATCH).map((Key) => ({ DeleteRequest: { Key } }));
      for (let attempt = 1; pending.length > 0; attempt += 1) {
        // The queue delivers the event again, and what is gone stays gone.
        if (attempt > ATTEMPTS) throw new Error(`${pending.length} timeline entries of a deleted account or family were left.`);
        const out = (await sendPastConflicts(this.#client, new BatchWriteCommand({ RequestItems: { [this.#table]: pending as never } }))) as { UnprocessedItems?: Record<string, unknown[]> } | undefined;
        pending = out?.UnprocessedItems?.[this.#table] ?? [];
        if (pending.length > 0) await new Promise((resolve) => setTimeout(resolve, 50 * 2 ** attempt));
      }
    }
  }
}
