import { DeleteCommand, GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import type { BaseFoodView, FamilyFoodView } from '../../../domain/food-view.ts';
import type { FamilyDirectory } from '../../../domain/members.ts';
import {
  DirectoryConflictError,
  type BaseCatalogSource,
  type MirroredKind,
  type MirroredRecord,
  type ReadModel,
  type WriteModelSource,
} from '../../../ports/read-model.ts';
import type { DocumentClientLike } from './document-client.ts';

const familyPk = (familyId: string) => `FAMILY#${familyId}`;
const foodSk = (foodId: string) => `FOOD#${foodId}`;
const recordSk = (kind: MirroredKind, id: string) => `${kind.toUpperCase()}#${id}`;
const conditionFailed = (error: unknown) => (error as { name?: string }).name === 'ConditionalCheckFailedException';
/** Tombstones of removed records leave the table on their own after a week (DynamoDB TTL on `expiresAt`). */
const TOMBSTONE_TTL_S = 7 * 24 * 3600;
/** Partition of the base catalog in the write table (kept by operators / the load of RF-ALI-ALIMENTO-017). */
export const BASE_PK = 'CATALOG#base';

const queryAll = async <T>(client: DocumentClientLike, table: string, pk: string, prefix: string, consistent: boolean): Promise<T[]> => {
  const items: T[] = [];
  let start: Record<string, unknown> | undefined;
  do {
    const out = (await client.send(
      new QueryCommand({
        TableName: table,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: { ':pk': pk, ':sk': prefix },
        ConsistentRead: consistent,
        ...(start ? { ExclusiveStartKey: start } : {}),
      }),
    )) as { Items?: T[]; LastEvaluatedKey?: Record<string, unknown> } | undefined;
    items.push(...(out?.Items ?? []));
    start = out?.LastEvaluatedKey;
  } while (start);
  return items;
};

/**
 * Table `mfp-<env>-alimentacao-read`: PK `FAMILY#<id>`; SK `FOOD#<id>` (the view under `view`), `<KIND>#<id>` (copy
 * of a write record under `data`, written only if newer; a removal leaves `deleted=true`) and `DIRECTORY` (the
 * family directory under `directory`, optimistic `directoryVersion`; the command side reads it with ConsistentRead).
 */
export class DynamoReadModel implements ReadModel {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#table = tableName;
  }

  async getFamilyFood(familyId: string, foodId: string) {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: familyPk(familyId), SK: foodSk(foodId) } }))) as
      | { Item?: { view: FamilyFoodView } }
      | undefined;
    return out?.Item?.view;
  }

  async listFamilyFoods(familyId: string) {
    return (await queryAll<{ view: FamilyFoodView }>(this.#client, this.#table, familyPk(familyId), 'FOOD#', false)).map((i) => i.view);
  }

  async putFamilyFoodIfNewer(view: FamilyFoodView): Promise<'applied' | 'skipped'> {
    try {
      await this.#client.send(
        new PutCommand({
          TableName: this.#table,
          Item: { PK: familyPk(view.familyId), SK: foodSk(view.foodId), version: view.version, view },
          ConditionExpression: 'attribute_not_exists(PK) OR version < :v',
          ExpressionAttributeValues: { ':v': view.version },
        }),
      );
      return 'applied';
    } catch (error) {
      if ((error as { name?: string }).name === 'ConditionalCheckFailedException') return 'skipped';
      throw error;
    }
  }

  async deleteFamilyFood(familyId: string, foodId: string) {
    await this.#client.send(new DeleteCommand({ TableName: this.#table, Key: { PK: familyPk(familyId), SK: foodSk(foodId) } }));
  }

  async getRecord<T>(familyId: string, kind: MirroredKind, id: string): Promise<T | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: familyPk(familyId), SK: recordSk(kind, id) } }))) as
      | { Item?: { data?: T; deleted?: boolean } }
      | undefined;
    return out?.Item && !out.Item.deleted ? out.Item.data : undefined;
  }

  async #query(familyId: string, kind: MirroredKind, idPrefix: string) {
    return queryAll<{ id: string; version: number; deleted?: boolean; data?: unknown }>(this.#client, this.#table, familyPk(familyId), recordSk(kind, idPrefix), false);
  }

  async listRecords<T>(familyId: string, kind: MirroredKind, idPrefix: string): Promise<T[]> {
    return (await this.#query(familyId, kind, idPrefix)).filter((i) => !i.deleted).map((i) => i.data as T);
  }

  async listStored(familyId: string, kind: MirroredKind, idPrefix: string) {
    return (await this.#query(familyId, kind, idPrefix)).map((i) => ({ id: i.id, version: i.version, deleted: !!i.deleted }));
  }

  async putRecordIfNewer(record: MirroredRecord): Promise<'applied' | 'skipped'> {
    try {
      await this.#client.send(
        new PutCommand({
          TableName: this.#table,
          Item: { PK: familyPk(record.familyId), SK: recordSk(record.kind, record.id), entity: record.kind, id: record.id, version: record.version, data: record.data },
          ConditionExpression: 'attribute_not_exists(PK) OR version < :v',
          ExpressionAttributeValues: { ':v': record.version },
        }),
      );
      return 'applied';
    } catch (error) {
      if (conditionFailed(error)) return 'skipped';
      throw error;
    }
  }

  async removeRecord(familyId: string, kind: MirroredKind, id: string, version: number) {
    try {
      await this.#client.send(
        new PutCommand({
          TableName: this.#table,
          Item: { PK: familyPk(familyId), SK: recordSk(kind, id), entity: kind, id, version, deleted: true, expiresAt: Math.floor(Date.now() / 1000) + TOMBSTONE_TTL_S },
          ConditionExpression: 'attribute_not_exists(PK) OR version <= :v',
          ExpressionAttributeValues: { ':v': version },
        }),
      );
    } catch (error) {
      if (!conditionFailed(error)) throw error; // a newer copy exists: it wins
    }
  }

  async getDirectory(familyId: string) {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: familyPk(familyId), SK: 'DIRECTORY' }, ConsistentRead: true }))) as
      | { Item?: { directory: FamilyDirectory; directoryVersion?: number } }
      | undefined;
    return out?.Item ? { directory: out.Item.directory, version: Number(out.Item.directoryVersion ?? 0) } : undefined;
  }

  async putDirectory(directory: FamilyDirectory, expectedVersion: number | undefined) {
    try {
      await this.#client.send(
        new PutCommand({
          TableName: this.#table,
          Item: { PK: familyPk(directory.familyId), SK: 'DIRECTORY', entity: 'Directory', directory, directoryVersion: (expectedVersion ?? 0) + 1 },
          ...(expectedVersion === undefined
            ? { ConditionExpression: 'attribute_not_exists(PK)' }
            : { ConditionExpression: 'directoryVersion = :v', ExpressionAttributeValues: { ':v': expectedVersion } }),
        }),
      );
    } catch (error) {
      if (conditionFailed(error)) throw new DirectoryConflictError();
      throw error;
    }
  }

  async deleteDirectory(familyId: string) {
    await this.#client.send(new DeleteCommand({ TableName: this.#table, Key: { PK: familyPk(familyId), SK: 'DIRECTORY' } }));
  }
}

/**
 * Reads the command side's table `mfp-<env>-alimentacao-write` (read only; the IaC grants GetItem/Query): family
 * food records (`FAMILY#<id>` / `FOOD#<id>`, the record under `data`) for the projector, and the base catalog
 * partition for the query API, cached per Lambda instance for a few minutes.
 */
export class DynamoWriteModelSource implements WriteModelSource, BaseCatalogSource {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  readonly #ttlMs: number;
  #cache: { at: number; items: BaseFoodView[] } | undefined;

  constructor(client: DocumentClientLike, writeTableName: string, ttlMs = 5 * 60_000) {
    this.#client = client;
    this.#table = writeTableName;
    this.#ttlMs = ttlMs;
  }

  async getFamilyFood(familyId: string, foodId: string) {
    const out = (await this.#client.send(
      new GetCommand({ TableName: this.#table, Key: { PK: familyPk(familyId), SK: foodSk(foodId) }, ConsistentRead: true }),
    )) as { Item?: { data: FamilyFoodView } } | undefined;
    return out?.Item?.data;
  }

  async listRecords(familyId: string, kind: MirroredKind, idPrefix: string): Promise<MirroredRecord[]> {
    const items = await queryAll<{ id: string; version: number; data: unknown }>(this.#client, this.#table, familyPk(familyId), recordSk(kind, idPrefix), true);
    return items.map((i) => ({ familyId, kind, id: i.id, version: i.version, data: i.data }));
  }

  async list() {
    if (!this.#cache || Date.now() - this.#cache.at > this.#ttlMs) {
      const items = (await queryAll<{ data: BaseFoodView }>(this.#client, this.#table, BASE_PK, 'FOOD#', false)).map((i) => i.data);
      this.#cache = { at: Date.now(), items };
    }
    return this.#cache.items;
  }

  async get(foodId: string) {
    return (await this.list()).find((i) => i.foodId === foodId);
  }
}
