import { DeleteCommand, GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { deleteFamilyDirectory, putFamilyDirectory, putFamilyItem } from '@mfp/service-kit/family-directory';
import type { BaseRecipeView } from '../../../domain/base-recipe-view.ts';
import { BRANDED_PREFIX, brandedIdOf, type BaseFoodView, type FamilyFoodView } from '../../../domain/food-view.ts';
import type { BrandedProducts } from '../../../ports/branded-products.ts';
import type { FamilyDirectory } from '../../../domain/members.ts';
import {
  DirectoryConflictError,
  FamilyDeletedError,
  REMOVED_FOR_GOOD,
  type BaseCatalogSource,
  type BaseRecipeSource,
  type BaseSearch,
  type DocProgress,
  type MirroredKind,
  type MirroredRecord,
  type ReadModel,
  type WriteModelSource,
} from '../../../ports/read-model.ts';
import type { Reveal } from '../../../domain/reveal.ts';
import type { MemberHealth } from '../../../domain/member-health.ts';
import type { DocumentClientLike } from './document-client.ts';
import { logStage, msSince } from '../search/stage-log.ts';
import { BaseChangeFeed, readBaseItems } from './dynamo-base-items.ts';

const familyPk = (familyId: string) => `FAMILY#${familyId}`;
const foodSk = (foodId: string) => `FOOD#${foodId}`;
const recordSk = (kind: 'food' | MirroredKind, id: string) => `${kind.toUpperCase()}#${id}`;
const revealSk = (memberId: string, operatorId: string) => `REVEAL#${memberId}#${operatorId}`;
const conditionFailed = (error: unknown) => (error as { name?: string }).name === 'ConditionalCheckFailedException';
/** Tombstones of removed records leave the table on their own after a week (DynamoDB TTL on `expiresAt`). */
const TOMBSTONE_TTL_S = 7 * 24 * 3600;
const tombstoneExpiry = () => Math.floor(Date.now() / 1000) + TOMBSTONE_TTL_S;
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
 * Table `mfp-<env>-alimentacao-read`: PK `FAMILY#<id>`; SK `FOOD#<id>` (the view under `view`, or
 * `deleted=true` once removed), `<KIND>#<id>` (copy
 * of a write record under `data`, written only if newer; a removal leaves `deleted=true`) and `DIRECTORY` (the
 * family directory under `directory`, optimistic `directoryVersion`; the command side reads it with ConsistentRead).
 * `REVEAL#<memberId>#<operatorId>` is a reveal of the backoffice, gone by TTL after its deadline.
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
      | { Item?: { view?: FamilyFoodView } }
      | undefined;
    return out?.Item?.view;
  }

  async listFamilyFoods(familyId: string) {
    const items = await queryAll<{ view?: FamilyFoodView; deleted?: boolean }>(this.#client, this.#table, familyPk(familyId), 'FOOD#', false);
    return items.flatMap((i) => (i.view && !i.deleted ? [i.view] : []));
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
    await this.#client.send(
      new PutCommand({ TableName: this.#table, Item: { PK: familyPk(familyId), SK: foodSk(foodId), version: REMOVED_FOR_GOOD, deleted: true, expiresAt: tombstoneExpiry() } }),
    );
  }

  async progressOf(familyId: string, kind: 'food' | MirroredKind, id: string): Promise<DocProgress> {
    const out = (await this.#client.send(
      new GetCommand({
        TableName: this.#table,
        Key: { PK: familyPk(familyId), SK: recordSk(kind, id) },
        ProjectionExpression: '#v, #d',
        ExpressionAttributeNames: { '#v': 'version', '#d': 'deleted' },
      }),
    )) as { Item?: { version?: number; deleted?: boolean } } | undefined;
    if (!out?.Item) return undefined;
    return out.Item.deleted ? 'removed' : { version: Number(out.Item.version ?? 0) };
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
          Item: { PK: familyPk(familyId), SK: recordSk(kind, id), entity: kind, id, version, deleted: true, expiresAt: tombstoneExpiry() },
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
    const outcome = await putFamilyDirectory(this.#client, this.#table, familyPk(directory.familyId), { directory }, expectedVersion);
    if (outcome === 'conflict') throw new DirectoryConflictError();
    if (outcome === 'deleted') throw new FamilyDeletedError();
  }

  async deleteDirectory(familyId: string) {
    await deleteFamilyDirectory(this.#client, this.#table, familyPk(familyId));
  }

  async getHealth(familyId: string, memberId: string) {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: familyPk(familyId), SK: `HEALTH#${memberId}` }, ConsistentRead: true }))) as
      | { Item?: { health: MemberHealth; healthVersion?: number } }
      | undefined;
    return out?.Item ? { health: out.Item.health, version: Number(out.Item.healthVersion ?? 0) } : undefined;
  }

  async putHealth(health: MemberHealth, expectedVersion: number | undefined) {
    const item = { PK: familyPk(health.familyId), SK: `HEALTH#${health.memberId}`, entity: 'MemberHealth', health };
    const outcome = await putFamilyItem(this.#client, this.#table, item, 'healthVersion', expectedVersion);
    if (outcome === 'conflict') throw new DirectoryConflictError();
    if (outcome === 'deleted') throw new FamilyDeletedError();
  }

  async deleteHealth(familyId: string, memberId: string) {
    await this.#client.send(new DeleteCommand({ TableName: this.#table, Key: { PK: familyPk(familyId), SK: `HEALTH#${memberId}` } }));
  }

  async putReveal(reveal: Reveal) {
    const { familyId, memberId, operatorId, revealedUntil } = reveal;
    try {
      await this.#client.send(
        new PutCommand({
          TableName: this.#table,
          Item: { PK: familyPk(familyId), SK: revealSk(memberId, operatorId), entity: 'Reveal', reveal, revealedUntil, expiresAt: Math.ceil(Date.parse(revealedUntil) / 1000) },
          ConditionExpression: 'attribute_not_exists(PK) OR revealedUntil < :until',
          ExpressionAttributeValues: { ':until': revealedUntil },
        }),
      );
    } catch (error) {
      if (!conditionFailed(error)) throw error;
    }
  }

  async getReveal(familyId: string, memberId: string, operatorId: string) {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: familyPk(familyId), SK: revealSk(memberId, operatorId) }, ConsistentRead: true }))) as
      | { Item?: { reveal: Reveal } }
      | undefined;
    return out?.Item?.reveal;
  }
}

/**
 * Reads the command side's table `mfp-<env>-alimentacao-write` (read only; the IaC grants GetItem/Query): family
 * food records (`FAMILY#<id>` / `FOOD#<id>`, the record under `data`) for the projector.
 */
export class DynamoWriteModelSource implements WriteModelSource {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, writeTableName: string) {
    this.#client = client;
    this.#table = writeTableName;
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
}

/** What the base catalog needs of the name indexes: the branded one is opened from S3, so the answer may take a moment. */
export interface BaseIndex {
  search(q: BaseSearch): { ids: string[]; total: number } | Promise<{ ids: string[]; total: number }>;
  /** Items the backoffice changed since the index was built. */
  update(items: ReadonlyArray<BaseFoodView>): void;
  /** Starts to open what the search waits for, so that it loads while the changes are read. Settles when done and never rejects. */
  prepare?(): Promise<unknown>;
}

/** How long an instance may take to notice a change of the backoffice. */
const FOLLOW_EVERY_MS = 60_000;

/** The branded products of Open Food Facts live in a table of their own, spread by the last two digits of the id. */
const brandedKey = (foodId: string) => ({ PK: `CATALOG#open-food-facts#${foodId.slice(-2)}`, SK: `FOOD#${foodId}` });

export class DynamoBrandedProducts implements BrandedProducts {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, brandedTable: string) {
    this.#client = client;
    this.#table = brandedTable;
  }

  async existing(foodIds: ReadonlyArray<string>): Promise<ReadonlySet<string>> {
    const products = await readBaseItems(this.#client, this.#table, foodIds, false, brandedKey);
    return new Set([...products.values()].flatMap(({ data: { foodId, active } }) => (active === false ? [] : [foodId])));
  }
}

/**
 * Base catalog of the write table (`CATALOG#base`, ADR-0046 and ADR-0074) and, where the environment has it, of the
 * branded table: the search pages through the name indexes and reads only the page from DynamoDB (BatchGet); a barcode is
 * one read of its pointer `GTIN#<code>` and, for a branded product, of the id made of the code. Items are cached per
 * Lambda instance for a few minutes. What the backoffice changes reaches the index and the cache within a minute
 * (RN-BKO-CATBASE-004, -005).
 */
export class DynamoBaseCatalog implements BaseCatalogSource {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  readonly #brandedTable: string | undefined;
  readonly #index: BaseIndex;
  readonly #ttlMs: number;
  readonly #cache = new Map<string, { at: number; item: BaseFoodView | undefined }>();
  readonly #changes: BaseChangeFeed;
  #followedAt = Number.NEGATIVE_INFINITY;
  /** The first search opens the indexes: its stages go to the log, once (DIV-2935). */
  #searched = false;

  constructor(client: DocumentClientLike, writeTableName: string, index: BaseIndex, { ttlMs = 5 * 60_000, brandedTable }: { readonly ttlMs?: number; readonly brandedTable?: string | undefined } = {}) {
    this.#client = client;
    this.#table = writeTableName;
    this.#brandedTable = brandedTable;
    this.#index = index;
    this.#ttlMs = ttlMs;
    this.#changes = new BaseChangeFeed(client, writeTableName);
  }

  async search(q: BaseSearch) {
    const start = performance.now();
    const prepared = this.#index.prepare?.();
    try {
      await this.#follow();
    } catch (error) {
      // Lambda freezes the instance with the answer: a download left halfway would break, and the next search would miss the products.
      await prepared;
      throw error;
    }
    const changesMs = msSince(start);
    const followed = performance.now();
    const { ids, total } = await this.#index.search(q);
    const indexMs = msSince(followed);
    const found = performance.now();
    const items = await this.getMany(ids);
    if (!this.#searched) logStage({ stage: 'first search', changesMs, indexMs, itemsMs: msSince(found) });
    this.#searched = true;
    // An item deactivated since the last look at the changes drops out of the page (RN-ALI-ALIMENTO-001).
    return { items: ids.flatMap((id) => { const i = items.get(id); return i && i.active ? [i] : []; }), total };
  }

  async get(foodId: string) {
    return (await this.getMany([foodId])).get(foodId);
  }

  async byBarcode(barcode: string) {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: BASE_PK, SK: `GTIN#${barcode}` } }))) as { Item?: { foodId: string } } | undefined;
    // The USDA item first when both sources have the code (RN-ALI-ALIMENTO-022 b).
    for (const id of [out?.Item?.foodId, ...(this.#brandedTable ? [brandedIdOf(barcode)] : [])]) {
      const item = id === undefined ? undefined : await this.get(id);
      if (item?.active) return item;
    }
    return undefined;
  }

  /** Only the search needs it: the index was built before the changes. */
  async #follow(): Promise<void> {
    if (Date.now() - this.#followedAt < FOLLOW_EVERY_MS) return;
    await this.#changes.follow(async (ids) => {
      for (const id of ids) this.#cache.delete(id);
      this.#index.update([...(await this.getMany(ids, true)).values()]);
    });
    this.#followedAt = Date.now();
  }

  async getMany(ids: ReadonlyArray<string>, consistent = false): Promise<Map<string, BaseFoodView>> {
    const now = Date.now();
    const found = new Map<string, BaseFoodView>();
    const missing: string[] = [];
    for (const id of ids) {
      const c = this.#cache.get(id);
      if (c && now - c.at < this.#ttlMs) { if (c.item) found.set(id, c.item); } else missing.push(id);
    }
    const branded = this.#brandedTable;
    const [generic, products] = await Promise.all([
      readBaseItems(this.#client, this.#table, missing.filter((id) => !id.startsWith(BRANDED_PREFIX)), consistent),
      branded ? readBaseItems(this.#client, branded, missing.filter((id) => id.startsWith(BRANDED_PREFIX)), consistent, brandedKey) : undefined,
    ]);
    for (const id of missing) {
      const item = (generic.get(id) ?? products?.get(id))?.data;
      this.#cache.set(id, { at: now, item });
      if (item) found.set(id, item);
    }
    return found;
  }
}

/** The recipes of the app, in the partition of the write table the deploy load writes (ADR-0074 item 8), cached for a few minutes. */
export class DynamoBaseRecipes implements BaseRecipeSource {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  readonly #ttlMs: number;
  #cache: { readonly at: number; readonly items: ReadonlyArray<BaseRecipeView> } | undefined;

  constructor(client: DocumentClientLike, writeTableName: string, ttlMs = 5 * 60_000) {
    this.#client = client;
    this.#table = writeTableName;
    this.#ttlMs = ttlMs;
  }

  async list() {
    const now = Date.now();
    if (!this.#cache || now - this.#cache.at >= this.#ttlMs) {
      const items = await queryAll<{ data: BaseRecipeView }>(this.#client, this.#table, 'CATALOG#recipes-base', 'RECIPE#', false);
      this.#cache = { at: now, items: items.map((i) => i.data) };
    }
    return this.#cache.items;
  }
}
