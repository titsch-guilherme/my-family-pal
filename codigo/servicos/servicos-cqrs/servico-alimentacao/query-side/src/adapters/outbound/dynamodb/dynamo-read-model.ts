import { DeleteCommand, GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import type { BaseFoodView, FamilyFoodView } from '../../../domain/food-view.ts';
import type { BaseCatalogSource, FoodReadModel, WriteModelSource } from '../../../ports/read-model.ts';
import type { DocumentClientLike } from './document-client.ts';

const familyPk = (familyId: string) => `FAMILY#${familyId}`;
const foodSk = (foodId: string) => `FOOD#${foodId}`;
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

/** Table `mfp-<env>-alimentacao-read`: PK `FAMILY#<id>`, SK `FOOD#<id>`, the view under `view`. */
export class DynamoReadModel implements FoodReadModel {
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
