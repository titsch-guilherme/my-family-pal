import { GetCommand, QueryCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import type { RecordKind } from '../../../domain/events.ts';
import { ConcurrentUpdateError, type BaseCatalog, type Commit, type StoredRecord, type WriteStore } from '../../../ports/write-store.ts';
import { toCloudEvent, toOutboxItem } from '../outbox/cloud-event.ts';
import type { DocumentClientLike } from './document-client.ts';
import { idempotencyItem } from './dynamo-idempotency-store.ts';

// Table `mfp-<env>-servico-alimentacao-write` (ADR-0020, 04-dados §3 "Chaves e isolamento por família"):
//   FAMILY#<familyId>     <KIND>#<id>     record of one aggregate (food, ...); `version` = optimistic concurrency
//   FAMILY#<familyId>     EVENT#<ulid>    outbox (TTL 90 days; the Stream + Pipe publish it)
//   CATALOG#base          FOOD#<foodId>   base food catalog (operators; RN-ALI-ALIMENTO-001)
//   IDEMP#<userId>#<key>  IDEMP           idempotency (TTL 24 h)

export const recordKey = (familyId: string, kind: RecordKind, id: string) => ({ PK: `FAMILY#${familyId}`, SK: `${kind.toUpperCase()}#${id}` });
export const BASE_PK = 'CATALOG#base';

interface Item {
  readonly PK: string;
  readonly SK: string;
  readonly entity: string;
  readonly familyId: string;
  readonly kind: RecordKind;
  readonly id: string;
  readonly version: number;
  readonly data: unknown;
}

const toRecord = <T>(item: Item): StoredRecord<T> => ({ familyId: item.familyId, kind: item.kind, id: item.id, version: item.version, data: item.data as T });

interface CancellationReason {
  readonly Code?: string;
}

const isTransactionCanceled = (error: unknown): error is { CancellationReasons?: CancellationReason[] } =>
  error instanceof Error && error.name === 'TransactionCanceledException';

export class DynamoWriteStore implements WriteStore {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  readonly #now: () => Date;

  constructor(client: DocumentClientLike, tableName: string, now: () => Date = () => new Date()) {
    this.#client = client;
    this.#table = tableName;
    this.#now = now;
  }

  async get<T>(familyId: string, kind: RecordKind, id: string): Promise<StoredRecord<T> | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: recordKey(familyId, kind, id), ConsistentRead: true }))) as
      | { Item?: Item }
      | undefined;
    return out?.Item ? toRecord<T>(out.Item) : undefined;
  }

  async list<T>(familyId: string, kind: RecordKind, idPrefix = ''): Promise<ReadonlyArray<StoredRecord<T>>> {
    const items: Item[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const out = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
          ExpressionAttributeValues: { ':pk': `FAMILY#${familyId}`, ':sk': `${kind.toUpperCase()}#${idPrefix}` },
          ConsistentRead: true,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: Item[]; LastEvaluatedKey?: Record<string, unknown> } | undefined;
      items.push(...(out?.Items ?? []));
      start = out?.LastEvaluatedKey;
    } while (start);
    return items.map((i) => toRecord<T>(i));
  }

  async commit(commit: Commit): Promise<void> {
    const TableName = this.#table;
    const now = this.#now();
    const transactItems: Array<Record<string, unknown>> = [];
    for (const { record, expectedVersion } of commit.puts) {
      transactItems.push({
        Put: {
          TableName,
          Item: { ...recordKey(record.familyId, record.kind, record.id), entity: record.kind, familyId: record.familyId, kind: record.kind, id: record.id, version: record.version, data: record.data },
          ...(expectedVersion === 0
            ? { ConditionExpression: 'attribute_not_exists(PK)' }
            : { ConditionExpression: 'version = :v', ExpressionAttributeValues: { ':v': expectedVersion } }),
        },
      });
    }
    for (const d of commit.deletes) {
      transactItems.push({
        Delete: { TableName, Key: recordKey(d.familyId, d.kind, d.id), ConditionExpression: 'version = :v', ExpressionAttributeValues: { ':v': d.expectedVersion } },
      });
    }
    const stateCount = transactItems.length;
    for (const event of commit.events) transactItems.push({ Put: { TableName, Item: toOutboxItem(toCloudEvent(event, commit.meta), now) } });
    if (commit.idempotency) {
      transactItems.push({
        Put: {
          TableName,
          Item: idempotencyItem(commit.idempotency),
          // An expired key may still be in the table (DynamoDB TTL deletes late): the read ignores it, so the write takes it over.
          ConditionExpression: 'attribute_not_exists(PK) OR expiresAt <= :nowSeconds',
          ExpressionAttributeValues: { ':nowSeconds': Math.floor(now.getTime() / 1000) },
        },
      });
    }
    const idempotencyIndex = commit.idempotency ? transactItems.length - 1 : -1;
    try {
      await this.#client.send(new TransactWriteCommand({ TransactItems: transactItems }));
    } catch (error) {
      if (isTransactionCanceled(error)) {
        const reasons = error.CancellationReasons ?? [];
        if (reasons[idempotencyIndex]?.Code === 'ConditionalCheckFailed') throw new DuplicateRequestError();
        if (reasons.slice(0, stateCount).some((r) => r.Code === 'ConditionalCheckFailed')) throw new ConcurrentUpdateError();
        // Two transactions on the same item at the same moment: DynamoDB cancels one with `TransactionConflict` and no
        // condition failed. It is a concurrent change like any other, retried on fresh state and 409 in the end (it was
        // an unhandled 500; DEC-335, as DEC-385 for health and identity).
        if (reasons.some((r) => r?.Code === 'TransactionConflict')) throw new ConcurrentUpdateError();
      }
      throw error;
    }
  }
}

/** Base catalog item `CATALOG#base` / `FOOD#<foodId>` of the write table (loaded by the seed or the initial load). */
export class DynamoBaseCatalog<T> implements BaseCatalog<T> {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#table = tableName;
  }
  async get(foodId: string): Promise<T | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: BASE_PK, SK: `FOOD#${foodId}` } }))) as { Item?: { data: T } } | undefined;
    return out?.Item?.data;
  }
}
