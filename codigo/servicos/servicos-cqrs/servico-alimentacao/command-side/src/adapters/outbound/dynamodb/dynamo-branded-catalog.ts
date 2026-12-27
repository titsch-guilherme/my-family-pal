// Table of the branded products of Open Food Facts, apart from the write table: the ODbL asks for the adapted data to be
// kept separate (ADR-0046), and hundreds of thousands of writes would delay the outbox stream of the families.
//   CATALOG#open-food-facts#<shard>  FOOD#<foodId>  { entity: 'BaseFood', data: <item>, origin, itemHash, loadVersion }
//   CATALOG#open-food-facts#<shard>  META#load      { version, report, appliedAt }
// The barcode needs no pointer: the id of a product is its code.
import { setTimeout as sleep } from 'node:timers/promises';
import { BatchWriteCommand, GetCommand, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { brandedIdOf, isBrandedId, shardOf } from '../../../domain/branded-food.ts';
import type { BrandedCatalogLoadStore, HashedItem } from '../../../ports/branded-catalog-load.ts';
import type { BaseCatalogStore } from '../../../ports/base-catalog-store.ts';
import type { BaseCatalog } from '../../../ports/write-store.ts';
import type { DocumentClientLike } from './document-client.ts';

export const brandedPk = (shard: string): string => `CATALOG#open-food-facts#${shard}`;
export const brandedKey = (foodId: string) => ({ PK: brandedPk(shardOf(foodId)), SK: `FOOD#${foodId}` });

const conditionFailed = (error: unknown) => (error as { name?: string }).name === 'ConditionalCheckFailedException';
const throttled = (error: unknown) => ['ProvisionedThroughputExceededException', 'ThrottlingException', 'RequestLimitExceeded'].includes((error as { name?: string }).name ?? '');

const BATCH = 25; // the most a BatchWriteItem takes
const BATCHES_AT_ONCE = 4;
const MAX_ATTEMPTS = 12;

const record = ({ item, itemHash }: HashedItem, version: string) => ({ ...brandedKey(item.foodId), entity: 'BaseFood', data: item, origin: 'carga', itemHash, loadVersion: version });

export class DynamoBrandedCatalogLoadStore implements BrandedCatalogLoadStore {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  readonly #pause: (attempt: number) => Promise<void>;

  constructor(client: DocumentClientLike, tableName: string, pause = async (attempt: number) => { await sleep(Math.random() * Math.min(5000, 50 * 2 ** attempt)); }) {
    this.#client = client;
    this.#table = tableName;
    this.#pause = pause;
  }

  async appliedVersion(shard: string) {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: brandedPk(shard), SK: 'META#load' }, ConsistentRead: true }))) as { Item?: { version: string } } | undefined;
    return out?.Item?.version;
  }

  async listStored(shard: string) {
    const out: { itemId: string; itemHash: string | undefined; origin: string; active: boolean }[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :food)',
          ExpressionAttributeValues: { ':pk': brandedPk(shard), ':food': 'FOOD#' },
          ProjectionExpression: 'SK, origin, itemHash, #d.active',
          ExpressionAttributeNames: { '#d': 'data' },
          ExclusiveStartKey: start,
        }),
      )) as { Items?: { SK: string; origin: string; itemHash?: string; data?: { active?: boolean } }[]; LastEvaluatedKey?: Record<string, unknown> };
      for (const i of page.Items ?? []) out.push({ itemId: i.SK.slice('FOOD#'.length), itemHash: i.itemHash, origin: i.origin, active: i.data?.active !== false });
      start = page.LastEvaluatedKey;
    } while (start);
    return out;
  }

  async create(items: ReadonlyArray<HashedItem>, version: string) {
    const batches: HashedItem[][] = [];
    for (let i = 0; i < items.length; i += BATCH) batches.push(items.slice(i, i + BATCH));
    let next = 0;
    const worker = async () => {
      while (next < batches.length) await this.#writeBatch(batches[next++]!, version);
    };
    await Promise.all(Array.from({ length: BATCHES_AT_ONCE }, worker));
  }

  async #writeBatch(items: ReadonlyArray<HashedItem>, version: string) {
    let requests: unknown[] = items.map((i) => ({ PutRequest: { Item: record(i, version) } }));
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      if (attempt > 0) await this.#pause(attempt);
      try {
        const out = (await this.#client.send(new BatchWriteCommand({ RequestItems: { [this.#table]: requests as never } }))) as { UnprocessedItems?: Record<string, unknown[]> } | undefined;
        requests = out?.UnprocessedItems?.[this.#table] ?? [];
        if (requests.length === 0) return;
      } catch (error) {
        if (!throttled(error)) throw error;
      }
    }
    throw new Error(`${requests.length} branded products not written after ${MAX_ATTEMPTS} attempts`);
  }

  async replace(item: HashedItem, version: string) {
    try {
      await this.#client.send(new PutCommand({ TableName: this.#table, Item: record(item, version), ConditionExpression: 'attribute_not_exists(PK) OR origin <> :bo', ExpressionAttributeValues: { ':bo': 'backoffice' } }));
      return 'written' as const;
    } catch (error) {
      if (conditionFailed(error)) return 'backoffice' as const;
      throw error;
    }
  }

  async deactivate(foodId: string, version: string) {
    try {
      await this.#client.send(
        new UpdateCommand({
          TableName: this.#table,
          Key: brandedKey(foodId),
          UpdateExpression: 'SET #d.active = :no, loadVersion = :v',
          ConditionExpression: 'attribute_exists(PK) AND origin <> :bo',
          ExpressionAttributeNames: { '#d': 'data' },
          ExpressionAttributeValues: { ':no': false, ':v': version, ':bo': 'backoffice' },
        }),
      );
    } catch (error) {
      if (!conditionFailed(error)) throw error;
    }
  }

  async setAppliedVersion(shard: string, version: string, report: Readonly<Record<string, number>>) {
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { PK: brandedPk(shard), SK: 'META#load', entity: 'BaseLoad', version, report, appliedAt: new Date().toISOString() } }));
  }
}

/** The whole base catalog for the commands: a branded product comes from its table, the rest from the write table. */
export class CatalogWithBrands<T> implements BaseCatalog<T> {
  readonly #base: BaseCatalog<T>;
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(base: BaseCatalog<T>, client: DocumentClientLike, brandedTable: string) {
    this.#base = base;
    this.#client = client;
    this.#table = brandedTable;
  }

  async get(foodId: string): Promise<T | undefined> {
    if (!isBrandedId(foodId)) return this.#base.get(foodId);
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: brandedKey(foodId) }))) as { Item?: { data: T } } | undefined;
    return out?.Item?.data;
  }
}

/** Which item each code belongs to, branded products included. One that left the load is out: a family no longer finds it by its code. */
export class OwnersWithBrands implements Pick<BaseCatalogStore, 'ownersOf'> {
  readonly #base: Pick<BaseCatalogStore, 'ownersOf'>;
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(base: Pick<BaseCatalogStore, 'ownersOf'>, client: DocumentClientLike, brandedTable: string) {
    this.#base = base;
    this.#client = client;
    this.#table = brandedTable;
  }

  async ownersOf(barcodes: ReadonlyArray<string>): Promise<ReadonlyMap<string, string>> {
    const owners = new Map(await this.#base.ownersOf(barcodes));
    // The lengths of one code are one product.
    const ids = [...new Set(barcodes.filter((barcode) => !owners.has(barcode)).map(brandedIdOf))];
    const read = (foodId: string) => new GetCommand({ TableName: this.#table, Key: brandedKey(foodId), ProjectionExpression: 'SK, #d.active', ExpressionAttributeNames: { '#d': 'data' } });
    const found = (await Promise.all(ids.map((foodId) => this.#client.send(read(foodId))))) as ({ Item?: { data?: { active?: boolean } } } | undefined)[];
    const products = new Set(ids.filter((_, i) => found[i]?.Item && found[i].Item.data?.active !== false));
    for (const barcode of barcodes) if (!owners.has(barcode) && products.has(brandedIdOf(barcode))) owners.set(barcode, brandedIdOf(barcode));
    return owners;
  }
}
