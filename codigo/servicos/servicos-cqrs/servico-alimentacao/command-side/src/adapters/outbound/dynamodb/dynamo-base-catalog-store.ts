// The base catalog as the operators change it (RF-BKO-CATBASE-*), in the write table:
//   CATALOG#base          FOOD#<foodId>               { ..., origin: 'backoffice', version, updatedAt }: the load leaves it alone (ADR-0074 item 4)
//   CATALOG#base          GTIN#<code>                 { foodId }
//   CATALOG#base-history  <foodId>#<version>          the history entry; an item no operator touched has none
//   CATALOG#base-changes  <instant>#<foodId>          what the searches read to follow the changes
//   CATALOG#events        EVENT#<ulid>                outbox
import { GetCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import type { BaseItem, StoredBaseItem } from '../../../domain/base-catalog.ts';
import type { BaseCatalogStore, BaseItemWrite } from '../../../ports/base-catalog-store.ts';
import { ConcurrentUpdateError } from '../../../ports/write-store.ts';
import { toCloudEvent, toOutboxItem } from '../outbox/cloud-event.ts';
import type { DocumentClientLike } from './document-client.ts';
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

export class DynamoBaseCatalogStore implements BaseCatalogStore {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  readonly #now: () => Date;

  constructor(client: DocumentClientLike, tableName: string, now: () => Date = () => new Date()) {
    this.#client = client;
    this.#table = tableName;
    this.#now = now;
  }

  async find(foodId: string): Promise<StoredBaseItem | undefined> {
    const row = await this.#get<Row>(foodKey(foodId));
    return row && { item: row.data, version: row.version ?? 1, loadVersion: row.loadVersion, loadedAt: row.loadedAt };
  }

  async ownerOf(barcode: string): Promise<string | undefined> {
    return (await this.#get<{ foodId: string }>(barcodeKey(barcode)))?.foodId;
  }

  async write({ before, item, entry, event, meta, idempotency }: BaseItemWrite): Promise<void> {
    const TableName = this.#table;
    const now = this.#now();
    const { foodId, version, at } = entry;
    const put = (Item: object, condition: object = {}) => ({ Put: { TableName, Item, ...condition } });
    const barcodeChanged = item.barcode !== before.item.barcode;
    const items = [
      put({ ...foodKey(foodId), entity: 'BaseFood', data: item, origin: 'backoffice', loadVersion: before.loadVersion, loadedAt: before.loadedAt, version, updatedAt: at }, unchanged(before)),
      put({ PK: HISTORY_PK, SK: historyKey(foodId, version), entity: 'BaseHistory', ...entry }, { ConditionExpression: 'attribute_not_exists(PK)' }),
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
      ...(barcodeChanged && before.item.barcode !== null
        ? [
            {
              Delete: {
                TableName,
                Key: barcodeKey(before.item.barcode),
                ConditionExpression: 'attribute_not_exists(PK) OR foodId = :f',
                ExpressionAttributeValues: { ':f': foodId },
              },
            },
          ]
        : []),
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

  async #get<T>(key: { PK: string; SK: string }): Promise<T | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: key, ConsistentRead: true }))) as { Item?: T } | undefined;
    return out?.Item;
  }
}
