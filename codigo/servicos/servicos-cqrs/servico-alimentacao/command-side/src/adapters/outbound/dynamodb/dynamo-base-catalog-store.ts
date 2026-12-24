// The base catalog as the operators change it (RF-BKO-CATBASE-*), in the write table:
//   CATALOG#base          FOOD#<foodId>               { ..., origin: 'backoffice', version, updatedAt }: the load leaves it alone (ADR-0074 item 4)
//   CATALOG#base          GTIN#<code>                 { foodId }
//   CATALOG#base-history  <foodId>#<version>          the history entry; an item no operator touched has none
//   CATALOG#base-changes  <instant>#<foodId>          what the searches read to follow the changes
//   CATALOG#batch#<id>    see dynamo-catalog-batch-store.ts: the line of a batch is settled with the item it changes
//   CATALOG#events        EVENT#<ulid>                outbox
import { BatchGetCommand, GetCommand, QueryCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import type { BaseItem, HistoryEntry, StoredBaseItem } from '../../../domain/base-catalog.ts';
import { nameKey } from '../../../domain/catalog-batch.ts';
import type { BaseCatalogStore, BaseItemWrite } from '../../../ports/base-catalog-store.ts';
import { ConcurrentUpdateError } from '../../../ports/write-store.ts';
import { toCloudEvent, toOutboxItem } from '../outbox/cloud-event.ts';
import type { DocumentClientLike } from './document-client.ts';
import { batchLineItem } from './dynamo-catalog-batch-store.ts';
import { settleItems } from './dynamo-food-suggestions.ts';
import { idempotencyPut } from './dynamo-idempotency-store.ts';
import { BASE_PK } from './dynamo-write-store.ts';

export const HISTORY_PK = 'CATALOG#base-history';
export const CHANGES_PK = 'CATALOG#base-changes';
/** Zero-padded, so the versions sort as text. */
export const historyKey = (foodId: string, version: number): string => `${foodId}#${String(version).padStart(8, '0')}`;

interface Row {
  readonly data: BaseItem;
  readonly version?: number;
  readonly loadVersion?: string;
  readonly loadedAt?: string;
}

const foodKey = (foodId: string) => ({ PK: BASE_PK, SK: `FOOD#${foodId}` });
const barcodeKey = (barcode: string) => ({ PK: BASE_PK, SK: `GTIN#${barcode}` });

/** The row must be the one that was read, whoever wrote it: an operator (version) or the load (load version). */
const unchanged = ({ version, loadVersion }: StoredBaseItem) => ({
  ConditionExpression: [
    'attribute_exists(PK)',
    version === 1 ? '(attribute_not_exists(version) OR version = :v)' : 'version = :v',
    loadVersion === undefined ? 'attribute_not_exists(loadVersion)' : 'loadVersion = :l',
  ].join(' AND '),
  ExpressionAttributeValues: { ':v': version, ...(loadVersion === undefined ? {} : { ':l': loadVersion }) },
});

const ABSENT = { ConditionExpression: 'attribute_not_exists(PK)' };
const stored = ({ data, version, loadVersion, loadedAt }: Row): StoredBaseItem => ({ item: data, version: version ?? 1, loadVersion, loadedAt });

const READ_SIZE = 100;
const READ_ATTEMPTS = 5;
const NAMES_TTL_MS = 5 * 60_000;

export class DynamoBaseCatalogStore implements BaseCatalogStore {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  readonly #now: () => Date;
  #names: { readonly at: number; readonly byName: ReadonlyMap<string, string> } | undefined;

  constructor(client: DocumentClientLike, tableName: string, now: () => Date = () => new Date()) {
    this.#client = client;
    this.#table = tableName;
    this.#now = now;
  }

  async find(foodId: string): Promise<StoredBaseItem | undefined> {
    const row = await this.#get<Row>(foodKey(foodId));
    return row && stored(row);
  }

  async ownerOf(barcode: string): Promise<string | undefined> {
    return (await this.#get<{ foodId: string }>(barcodeKey(barcode)))?.foodId;
  }

  async write({ before, item, entry, event, meta, idempotency, line, suggestion }: BaseItemWrite): Promise<void> {
    const TableName = this.#table;
    const now = this.#now();
    const { foodId, version, at } = entry;
    const put = (Item: object, condition: object = {}) => ({ Put: { TableName, Item, ...condition } });
    const oldBarcode = before?.item.barcode ?? null;
    const barcodeChanged = item.barcode !== oldBarcode;
    const items = [
      put({ ...foodKey(foodId), entity: 'BaseFood', data: item, origin: 'backoffice', loadVersion: before?.loadVersion, loadedAt: before?.loadedAt, version, updatedAt: at }, before ? unchanged(before) : ABSENT),
      put({ PK: HISTORY_PK, SK: historyKey(foodId, version), entity: 'BaseHistory', ...entry }, ABSENT),
      put({ PK: CHANGES_PK, SK: `${at}#${foodId}`, entity: 'BaseChange', foodId }),
      put(toOutboxItem(toCloudEvent(event, meta), now)),
      ...(barcodeChanged && item.barcode !== null
        ? [
            put(
              { ...barcodeKey(item.barcode), entity: 'BaseBarcode', foodId },
              { ConditionExpression: 'attribute_not_exists(PK) OR foodId = :f', ExpressionAttributeValues: { ':f': foodId } },
            ),
          ]
        : []),
      ...(barcodeChanged && oldBarcode !== null
        ? [
            {
              Delete: {
                TableName,
                Key: barcodeKey(oldBarcode),
                ConditionExpression: 'attribute_not_exists(PK) OR foodId = :f',
                ExpressionAttributeValues: { ':f': foodId },
              },
            },
          ]
        : []),
      ...(line
        ? [put(batchLineItem(line.batchId, { index: line.index, line: line.settled }, now), { ConditionExpression: '#line.#result = :valid', ExpressionAttributeNames: { '#line': 'line', '#result': 'result' }, ExpressionAttributeValues: { ':valid': 'valid' } })]
        : []),
      ...(suggestion ? settleItems(TableName, suggestion) : []),
      ...(idempotency ? [idempotencyPut(TableName, idempotency, now)] : []),
    ];
    try {
      await this.#client.send(new TransactWriteCommand({ TransactItems: items }));
    } catch (error) {
      const { name, CancellationReasons: reasons = [] } = error as { name?: string; CancellationReasons?: ReadonlyArray<{ Code?: string }> };
      if (name !== 'TransactionCanceledException') throw error;
      if (idempotency && reasons.at(-1)?.Code === 'ConditionalCheckFailed') throw new DuplicateRequestError();
      if (reasons.some(({ Code }) => Code === 'ConditionalCheckFailed' || Code === 'TransactionConflict')) throw new ConcurrentUpdateError();
      throw error;
    }
  }

  async findMany(foodIds: ReadonlyArray<string>): Promise<ReadonlyMap<string, StoredBaseItem>> {
    return new Map((await this.#getMany<Row>(foodIds.map(foodKey))).map((row) => [row.data.foodId, stored(row)]));
  }

  async ownersOf(barcodes: ReadonlyArray<string>): Promise<ReadonlyMap<string, string>> {
    const rows = await this.#getMany<{ SK: string; foodId: string }>(barcodes.map(barcodeKey));
    return new Map(rows.map(({ SK, foodId }) => [SK.slice('GTIN#'.length), foodId]));
  }

  async entries(keys: ReadonlyArray<Pick<HistoryEntry, 'foodId' | 'version'>>): Promise<ReadonlyMap<string, HistoryEntry>> {
    const rows = await this.#getMany<HistoryEntry>(keys.map(({ foodId, version }) => ({ PK: HISTORY_PK, SK: historyKey(foodId, version) })));
    return new Map(rows.map((entry) => [entry.foodId, entry]));
  }

  async names(): Promise<ReadonlyMap<string, string>> {
    const at = this.#now().getTime();
    if (this.#names && at - this.#names.at < NAMES_TTL_MS) return this.#names.byName;
    const byName = new Map<string, string>();
    const fields = { ProjectionExpression: '#data.foodId, #data.#name, #data.brand', ExpressionAttributeNames: { '#data': 'data', '#name': 'name' } };
    for await (const item of this.#items<Pick<BaseItem, 'foodId' | 'name' | 'brand'>>(fields)) byName.set(nameKey(item), item.foodId);
    this.#names = { at, byName };
    return byName;
  }

  async all(): Promise<ReadonlyArray<BaseItem>> {
    const items: BaseItem[] = [];
    for await (const item of this.#items<BaseItem>({ ProjectionExpression: '#data', ExpressionAttributeNames: { '#data': 'data' }, ConsistentRead: true })) items.push(item);
    return items;
  }

  async *#items<T>(read: object): AsyncGenerator<T> {
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :food)',
          ExpressionAttributeValues: { ':pk': BASE_PK, ':food': 'FOOD#' },
          ...read,
          ExclusiveStartKey: start,
        }),
      )) as { Items?: { data: T }[]; LastEvaluatedKey?: Record<string, unknown> };
      for (const { data } of page.Items ?? []) yield data;
      start = page.LastEvaluatedKey;
    } while (start);
  }

  async #getMany<T>(keys: ReadonlyArray<{ PK: string; SK: string }>): Promise<T[]> {
    const found: T[] = [];
    for (let i = 0; i < keys.length; i += READ_SIZE) {
      let pending: Record<string, unknown>[] | undefined = keys.slice(i, i + READ_SIZE);
      for (let attempt = 0; pending && pending.length > 0; attempt += 1) {
        if (attempt === READ_ATTEMPTS) throw new Error('base catalog: DynamoDB kept keys unprocessed');
        const out = (await this.#client.send(new BatchGetCommand({ RequestItems: { [this.#table]: { Keys: pending, ConsistentRead: true } } }))) as {
          Responses?: Record<string, T[]>;
          UnprocessedKeys?: Record<string, { Keys?: Record<string, unknown>[] }>;
        };
        found.push(...(out.Responses?.[this.#table] ?? []));
        pending = out.UnprocessedKeys?.[this.#table]?.Keys;
      }
    }
    return found;
  }

  async #get<T>(key: { PK: string; SK: string }): Promise<T | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: key, ConsistentRead: true }))) as { Item?: T } | undefined;
    return out?.Item;
  }
}
