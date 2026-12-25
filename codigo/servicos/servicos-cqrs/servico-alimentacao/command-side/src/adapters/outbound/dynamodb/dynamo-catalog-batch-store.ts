// The batches of the base catalog, in the write table (ADR-0061 item 6):
//   CATALOG#batches      BATCH#<8-digit number>   the batch: state, progress and counts
//   CATALOG#batches      COUNTER                  { last }: number of the last batch
//   CATALOG#batch#<id>   LINE#<5-digit index>     a line of the preview, then its result
//   CATALOG#uploads      <uploadId>               what the address of an upload was asked for
import { BatchWriteCommand, GetCommand, QueryCommand, TransactWriteCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { IdempotencyRecord } from '@mfp/service-kit';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import type { CatalogBatch } from '../../../domain/catalog-batch.ts';
import type { BatchUpload, CatalogBatchStore, IndexedLine } from '../../../ports/catalog-batches.ts';
import { ConcurrentUpdateError } from '../../../ports/write-store.ts';
import { toCloudEvent, toOutboxItem } from '../outbox/cloud-event.ts';
import type { DocumentClientLike } from './document-client.ts';
import { idempotencyPut } from './dynamo-idempotency-store.ts';

export const BATCHES_PK = 'CATALOG#batches';
const UPLOADS_PK = 'CATALOG#uploads';
const DAY_SECONDS = 24 * 60 * 60;
/** The files are kept for 30 days, and an upload is of no use without its file. */
const UPLOAD_TTL_SECONDS = 30 * DAY_SECONDS;
/** A preview is applied within a day and undone within 30: the lines are read until the undo is over. */
const LINE_TTL_SECONDS = 40 * DAY_SECONDS;
const WRITE_SIZE = 25;
const WRITE_ATTEMPTS = 8;

/** `L-0043` -> `BATCH#00000043`: in the order they were made. */
export const batchKey = (batchId: string) => ({ PK: BATCHES_PK, SK: `BATCH#${batchId.replace(/^L-/, '').padStart(8, '0')}` });
export const linesPk = (batchId: string): string => `CATALOG#batch#${batchId}`;
const lineSk = (index: number): string => `LINE#${String(index).padStart(5, '0')}`;
const seconds = (now: Date): number => Math.floor(now.getTime() / 1000);

export const batchLineItem = (batchId: string, { index, line }: IndexedLine, now: Date) => ({
  PK: linesPk(batchId),
  SK: lineSk(index),
  entity: 'BatchLine',
  index,
  line,
  expiresAt: seconds(now) + LINE_TTL_SECONDS,
});

const wait = (ms: number) => new Promise<void>((resolve) => void setTimeout(resolve, ms));

export class DynamoCatalogBatchStore implements CatalogBatchStore {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  readonly #now: () => Date;

  constructor(client: DocumentClientLike, tableName: string, now: () => Date = () => new Date()) {
    this.#client = client;
    this.#table = tableName;
    this.#now = now;
  }

  async saveUpload(upload: BatchUpload, idempotency: IdempotencyRecord): Promise<void> {
    await this.#transact([{ Put: { TableName: this.#table, Item: { PK: UPLOADS_PK, SK: upload.uploadId, entity: 'BatchUpload', ...upload, expiresAt: seconds(this.#now()) + UPLOAD_TTL_SECONDS } } }], idempotency);
  }

  async findUpload(uploadId: string): Promise<BatchUpload | undefined> {
    return this.#get<BatchUpload>({ PK: UPLOADS_PK, SK: uploadId });
  }

  async nextId(): Promise<string> {
    const out = (await this.#client.send(
      new UpdateCommand({ TableName: this.#table, Key: { PK: BATCHES_PK, SK: 'COUNTER' }, UpdateExpression: 'ADD #last :one', ExpressionAttributeNames: { '#last': 'last' }, ExpressionAttributeValues: { ':one': 1 }, ReturnValues: 'UPDATED_NEW' }),
    )) as { Attributes?: { last?: number } };
    const last = out.Attributes?.last;
    if (last === undefined) throw new Error('DynamoDB answered no batch number.');
    return `L-${String(last).padStart(4, '0')}`;
  }

  async find(batchId: string): Promise<CatalogBatch | undefined> {
    const batch = (await this.#get<{ batch: CatalogBatch }>(batchKey(batchId)))?.batch;
    // `43` gives the key of `L-0043`, but the lines are under the whole id.
    return batch?.batchId === batchId ? batch : undefined;
  }

  async create(batch: CatalogBatch, idempotency: IdempotencyRecord): Promise<void> {
    await this.#transact([{ Put: { TableName: this.#table, Item: { ...batchKey(batch.batchId), entity: 'CatalogBatch', batch }, ConditionExpression: 'attribute_not_exists(PK)' } }], idempotency);
  }

  async save(batch: CatalogBatch, { event, meta, idempotency }: Parameters<CatalogBatchStore['save']>[1] = {}): Promise<CatalogBatch> {
    const next = { ...batch, revision: batch.revision + 1 };
    const items = [
      {
        Put: {
          TableName: this.#table,
          Item: { ...batchKey(batch.batchId), entity: 'CatalogBatch', batch: next },
          ConditionExpression: '#batch.revision = :read',
          ExpressionAttributeNames: { '#batch': 'batch' },
          ExpressionAttributeValues: { ':read': batch.revision },
        },
      },
      ...(event && meta ? [{ Put: { TableName: this.#table, Item: toOutboxItem(toCloudEvent(event, meta), this.#now()) } }] : []),
    ];
    await this.#transact(items, idempotency);
    return next;
  }

  async putLines(batchId: string, lines: ReadonlyArray<IndexedLine>): Promise<void> {
    const now = this.#now();
    for (let i = 0; i < lines.length; i += WRITE_SIZE) {
      let pending: unknown[] | undefined = lines.slice(i, i + WRITE_SIZE).map((line) => ({ PutRequest: { Item: batchLineItem(batchId, line, now) } }));
      for (let attempt = 0; pending && pending.length > 0; attempt += 1) {
        if (attempt === WRITE_ATTEMPTS) throw new Error('catalog batch: DynamoDB kept lines unprocessed');
        if (attempt > 0) await wait(25 * 2 ** attempt);
        const out = (await this.#client.send(new BatchWriteCommand({ RequestItems: { [this.#table]: pending as never } }))) as { UnprocessedItems?: Record<string, unknown[]> } | undefined;
        pending = out?.UnprocessedItems?.[this.#table];
      }
    }
  }

  async lines(batchId: string, from: number, to: number): Promise<ReadonlyArray<IndexedLine>> {
    if (to <= from) return [];
    const found: IndexedLine[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: 'PK = :pk AND SK BETWEEN :from AND :to',
          ExpressionAttributeValues: { ':pk': linesPk(batchId), ':from': lineSk(from), ':to': lineSk(to - 1) },
          ConsistentRead: true,
          ExclusiveStartKey: start,
        }),
      )) as { Items?: IndexedLine[]; LastEvaluatedKey?: Record<string, unknown> };
      found.push(...(page.Items ?? []).map(({ index, line }) => ({ index, line })));
      start = page.LastEvaluatedKey;
    } while (start);
    return found;
  }

  async #transact(items: object[], idempotency: IdempotencyRecord | undefined): Promise<void> {
    const all = [...items, ...(idempotency ? [idempotencyPut(this.#table, idempotency, this.#now())] : [])];
    try {
      await this.#client.send(new TransactWriteCommand({ TransactItems: all as never }));
    } catch (error) {
      const { name, CancellationReasons: reasons = [] } = error as { name?: string; CancellationReasons?: ReadonlyArray<{ Code?: string }> };
      if (name !== 'TransactionCanceledException') throw error;
      if (idempotency && reasons.at(-1)?.Code === 'ConditionalCheckFailed') throw new DuplicateRequestError();
      if (reasons.some(({ Code }) => Code === 'ConditionalCheckFailed' || Code === 'TransactionConflict')) throw new ConcurrentUpdateError();
      throw error;
    }
  }

  async #get<T>(key: { PK: string; SK: string }): Promise<T | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: key, ConsistentRead: true }))) as { Item?: T } | undefined;
    return out?.Item;
  }
}
