import { BatchWriteCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { TIMELINE_MONTHS, type TimelineEntry, type TimelineOwner } from '../../../domain/timeline.ts';
import type { TimelineStore } from '../../../ports/timeline.ts';
import type { DocumentClientLike } from './document-client.ts';

const PAGE = 100;
/** Most a BatchWriteItem takes. */
const BATCH = 25;
const ATTEMPTS = 5;
const RETENTION_SECONDS = TIMELINE_MONTHS * 31 * 24 * 60 * 60;

const partitionOf = (owner: TimelineOwner): string => ('familyId' in owner ? `FAMILY#${owner.familyId}` : `USER#${owner.userId}`);

interface Page {
  readonly Items?: ReadonlyArray<TimelineEntry & { readonly PK: string; readonly SK: string; readonly expiresAt: number }>;
  readonly LastEvaluatedKey?: Record<string, unknown>;
}

/** Table `mfp-<env>-identidade-familia-timeline`: `PK=FAMILY#<id>` or `USER#<id>`, `SK=<at>#<id>`. */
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

  async *read(owner: TimelineOwner, before?: string): AsyncGenerator<TimelineEntry> {
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: before ? 'PK = :pk AND SK < :before' : 'PK = :pk',
          ExpressionAttributeValues: { ':pk': partitionOf(owner), ...(before ? { ':before': before } : {}) },
          ScanIndexForward: false,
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
    const keys: { PK: string; SK: string }[] = [];
    for await (const { at, id } of this.read(owner)) keys.push({ PK, SK: `${at}#${id}` });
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
}
