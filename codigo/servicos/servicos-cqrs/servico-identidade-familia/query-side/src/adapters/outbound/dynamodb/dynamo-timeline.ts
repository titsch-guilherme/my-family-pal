import { BatchWriteCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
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

  async put(owner: TimelineOwner, entry: TimelineEntry): Promise<void> {
    const expiresAt = Math.floor(Date.parse(entry.at) / 1000) + RETENTION_SECONDS;
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { PK: partitionOf(owner), SK: `${entry.at}#${entry.id}`, ...entry, expiresAt } }));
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
    // Before reading what there is to delete: see `wasDeleted`.
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { PK, SK: DELETED, expiresAt: Math.floor(Date.now() / 1000) + MARK_SECONDS } }));
    const keys: { PK: string; SK: string }[] = [];
    for await (const { at, id } of this.#read(owner, AFTER_ENTRIES, true)) keys.push({ PK, SK: `${at}#${id}` });
    for (let i = 0; i < keys.length; i += BATCH) {
      let pending: unknown[] = keys.slice(i, i + BATCH).map((Key) => ({ DeleteRequest: { Key } }));
      for (let attempt = 1; pending.length > 0; attempt += 1) {
        // The queue delivers the event again, and what is gone stays gone.
        if (attempt > ATTEMPTS) throw new Error(`${pending.length} timeline entries of a deleted account or family were left.`);
        const out = (await this.#client.send(new BatchWriteCommand({ RequestItems: { [this.#table]: pending as never } }))) as { UnprocessedItems?: Record<string, unknown[]> } | undefined;
        pending = out?.UnprocessedItems?.[this.#table] ?? [];
        if (pending.length > 0) await new Promise((resolve) => setTimeout(resolve, 50 * 2 ** attempt));
      }
    }
  }

  async wasDeleted(owner: TimelineOwner): Promise<boolean> {
    const page = (await this.#client.send(
      new QueryCommand({
        TableName: this.#table,
        KeyConditionExpression: 'PK = :pk AND SK = :deleted',
        ExpressionAttributeValues: { ':pk': partitionOf(owner), ':deleted': DELETED },
        ConsistentRead: true,
      }),
    )) as Page;
    return (page.Items?.length ?? 0) > 0;
  }
}
