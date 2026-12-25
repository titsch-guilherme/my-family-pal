// The base catalog partitions of the write table as the load sees them (ADR-0074 items 3, 4 and 8):
//   CATALOG#base  FOOD#<foodId>   { entity: 'BaseFood', data: <item>, origin, itemHash, loadVersion, loadedAt }
//   CATALOG#base  GTIN#<code>     { entity: 'BaseBarcode', foodId }      direct barcode read (ADR-0074 item 5)
//   CATALOG#base  META#load       { version, report, appliedAt }        the version applied last
//   CATALOG#recipes-base  RECIPE#<recipeId>  { entity: 'BaseRecipe', ... } and its own META#load
// Base items are not events: the outbox Pipe only forwards `entity = Event`, so a load does not reach the bus.
import { GetCommand, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { BaseCatalogLoadStore, StoredBaseItem } from '../../../ports/base-catalog-load.ts';
import type { DocumentClientLike } from './document-client.ts';
import { BASE_PK } from './dynamo-write-store.ts';

const conditionFailed = (error: unknown) => (error as { name?: string }).name === 'ConditionalCheckFailedException';

export interface BasePartition {
  readonly pk: string;
  readonly prefix: string;
  readonly entity: string;
}

export const FOOD_PARTITION: BasePartition = { pk: BASE_PK, prefix: 'FOOD#', entity: 'BaseFood' };
export const RECIPE_PARTITION: BasePartition = { pk: 'CATALOG#recipes-base', prefix: 'RECIPE#', entity: 'BaseRecipe' };

export class DynamoBaseCatalogLoadStore implements BaseCatalogLoadStore {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  readonly #partition: BasePartition;

  constructor(client: DocumentClientLike, tableName: string, partition: BasePartition = FOOD_PARTITION) {
    this.#client = client;
    this.#table = tableName;
    this.#partition = partition;
  }

  async appliedVersion() {
    const out = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: { PK: this.#partition.pk, SK: 'META#load' }, ConsistentRead: true }))) as { Item?: { version: string } } | undefined;
    return out?.Item?.version;
  }

  async listStored(): Promise<StoredBaseItem[]> {
    const out: StoredBaseItem[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :item)',
          ExpressionAttributeValues: { ':pk': this.#partition.pk, ':item': this.#partition.prefix },
          ProjectionExpression: 'SK, origin, itemHash, #d.active, #d.barcode, #d.origin',
          ExpressionAttributeNames: { '#d': 'data' },
          ExclusiveStartKey: start,
        }),
      )) as { Items?: { SK: string; origin?: string; itemHash?: string; data?: { active?: boolean; barcode?: string | null; origin?: string } }[]; LastEvaluatedKey?: Record<string, unknown> };
      for (const i of page.Items ?? []) {
        out.push({
          itemId: i.SK.slice(this.#partition.prefix.length),
          itemHash: i.itemHash,
          origin: i.origin ?? i.data?.origin ?? 'seed',
          active: i.data?.active !== false,
          barcode: i.data?.barcode ?? null,
        });
      }
      start = page.LastEvaluatedKey;
    } while (start);
    return out;
  }

  async put(itemId: string, item: Readonly<Record<string, unknown>>, itemHash: string, version: string) {
    try {
      await this.#client.send(
        new PutCommand({
          TableName: this.#table,
          Item: { PK: this.#partition.pk, SK: `${this.#partition.prefix}${itemId}`, entity: this.#partition.entity, data: item, origin: 'carga', itemHash, loadVersion: version, loadedAt: new Date().toISOString() },
          ConditionExpression: 'attribute_not_exists(PK) OR attribute_not_exists(origin) OR origin <> :bo',
          ExpressionAttributeValues: { ':bo': 'backoffice' },
        }),
      );
      return 'written' as const;
    } catch (error) {
      if (conditionFailed(error)) return 'backoffice' as const;
      throw error;
    }
  }

  async deactivate(itemId: string, version: string) {
    try {
      await this.#client.send(
        new UpdateCommand({
          TableName: this.#table,
          Key: { PK: this.#partition.pk, SK: `${this.#partition.prefix}${itemId}` },
          UpdateExpression: 'SET #d.active = :no, loadVersion = :v',
          ConditionExpression: 'attribute_exists(PK) AND (attribute_not_exists(origin) OR origin <> :bo)',
          ExpressionAttributeNames: { '#d': 'data' },
          ExpressionAttributeValues: { ':no': false, ':v': version, ':bo': 'backoffice' },
        }),
      );
    } catch (error) {
      if (!conditionFailed(error)) throw error;
    }
  }

  async putBarcode(barcode: string, foodId: string) {
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { PK: this.#partition.pk, SK: `GTIN#${barcode}`, entity: 'BaseBarcode', foodId } }));
  }

  async setAppliedVersion(version: string, report: Readonly<Record<string, unknown>>) {
    await this.#client.send(new PutCommand({ TableName: this.#table, Item: { PK: this.#partition.pk, SK: 'META#load', entity: 'BaseLoad', version, report, appliedAt: new Date().toISOString() } }));
  }
}
