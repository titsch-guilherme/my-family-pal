import { GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { originOf, type HistoryEntry, type ListedBaseFood, type ManagedBaseFood } from '../../../domain/base-catalog.ts';
import type { HistoryPage, ManagedBaseCatalog } from '../../../ports/base-catalog-management.ts';
import type { DocumentClientLike } from './document-client.ts';
import { BaseChangeFeed, readBaseItems, type BaseFoodRow } from './dynamo-base-items.ts';
import { BASE_PK } from './dynamo-read-model.ts';

/** Fields of `ListedBaseFood` in `data`: less than half of an item. */
const LISTED = ['foodId', 'name', 'names', 'brand', 'barcode', 'state', 'category', 'per100', 'verified', 'active', 'source'];
const HISTORY_PK = 'CATALOG#base-history';
/** As the command side writes the key: the versions sort as text. */
const historyKey = (foodId: string, version: number): string => `${foodId}#${String(version).padStart(8, '0')}`;
const LAST_VERSION = 99_999_999;

interface LoadMark {
  readonly version: string;
  readonly appliedAt?: string;
}

/**
 * The base catalog for the operators, from the write table. The whole catalog (thousands of items) is read once per Lambda
 * instance; after that, each search reads only what changed, so an operator sees a correction right after making it.
 */
export class DynamoManagedBaseCatalog implements ManagedBaseCatalog {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  #foods = new Map<string, ListedBaseFood>();
  #changes: BaseChangeFeed;
  /** Load the instance has read; a new one may have written any item. */
  #load: LoadMark | undefined;
  #read = false;

  constructor(client: DocumentClientLike, writeTableName: string) {
    this.#client = client;
    this.#table = writeTableName;
    this.#changes = new BaseChangeFeed(client, writeTableName);
  }

  async list(): Promise<ReadonlyArray<ListedBaseFood>> {
    const load = await this.#loadMark();
    if (!this.#read || load?.version !== this.#load?.version) await this.#readAll(load);
    await this.#changes.follow(async (ids) => {
      for (const [foodId, row] of await readBaseItems(this.#client, this.#table, ids, true)) this.#foods.set(foodId, managed(row, this.#load));
    });
    return [...this.#foods.values()];
  }

  async get(foodId: string): Promise<ManagedBaseFood | undefined> {
    const [rows, load] = await Promise.all([readBaseItems(this.#client, this.#table, [foodId], true), this.#loadMark()]);
    const row = rows.get(foodId);
    return row && managed(row, load);
  }

  async history(foodId: string, { limit, before }: HistoryPage): Promise<ReadonlyArray<HistoryEntry>> {
    const page = (await this.#client.send(
      new QueryCommand({
        TableName: this.#table,
        KeyConditionExpression: 'PK = :pk AND SK BETWEEN :oldest AND :newest',
        ExpressionAttributeValues: { ':pk': HISTORY_PK, ':oldest': historyKey(foodId, 0), ':newest': historyKey(foodId, before === undefined ? LAST_VERSION : before - 1) },
        // `previous` is what an undo goes back to, and the biggest part of the entry.
        ProjectionExpression: '#version, #at, operatorName, #channel, batchId, #reason, #changes',
        ExpressionAttributeNames: { '#version': 'version', '#at': 'at', '#channel': 'channel', '#reason': 'reason', '#changes': 'changes' },
        ScanIndexForward: false,
        ConsistentRead: true,
        Limit: limit,
      }),
    )) as { Items?: HistoryEntry[] };
    return page.Items ?? [];
  }

  async #readAll(load: LoadMark | undefined): Promise<void> {
    const foods = new Map<string, ListedBaseFood>();
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :food)',
          ExpressionAttributeValues: { ':pk': BASE_PK, ':food': 'FOOD#' },
          ProjectionExpression: ['version', 'loadVersion', 'loadedAt', 'updatedAt', ...LISTED.map((field) => `data.${field}`)].map((path) => path.replaceAll(/\w+/g, '#$&')).join(', '),
          ExpressionAttributeNames: Object.fromEntries(['data', 'version', 'loadVersion', 'loadedAt', 'updatedAt', ...LISTED].map((name) => [`#${name}`, name])),
          ExclusiveStartKey: start,
        }),
      )) as { Items?: BaseFoodRow[]; LastEvaluatedKey?: Record<string, unknown> };
      for (const row of page.Items ?? []) foods.set(row.data.foodId, managed(row, load));
      start = page.LastEvaluatedKey;
    } while (start);
    this.#foods = foods;
    this.#load = load;
    this.#read = true;
  }

  async #loadMark(): Promise<LoadMark | undefined> {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: BASE_PK, SK: 'META#load' }, ConsistentRead: true }))) as { Item?: LoadMark } | undefined;
    return out?.Item;
  }
}

/** Items loaded before `loadedAt` existed only have the time of the last load. */
const managed = ({ data, version, loadedAt, loadVersion, updatedAt }: BaseFoodRow, load: LoadMark | undefined): ManagedBaseFood => {
  const loaded = loadedAt ?? (loadVersion === undefined ? undefined : load?.appliedAt);
  return { ...data, origin: originOf(data.source), version: version ?? 1, loadedAt: loaded, updatedAt: updatedAt ?? loaded };
};
