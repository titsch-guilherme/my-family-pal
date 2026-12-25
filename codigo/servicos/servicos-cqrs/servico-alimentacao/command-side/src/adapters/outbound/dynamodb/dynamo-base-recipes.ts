import { GetCommand } from '@aws-sdk/lib-dynamodb';
import type { BaseRecipes } from '../../../ports/write-store.ts';
import type { DocumentClientLike } from './document-client.ts';
import { RECIPE_PARTITION } from './dynamo-base-catalog-load.ts';

/** The recipes of the app, in the partition the deploy load writes (ADR-0074 item 8). */
export class DynamoBaseRecipes<T> implements BaseRecipes<T> {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#table = tableName;
  }

  async get(recipeId: string): Promise<T | undefined> {
    const out = (await this.#client.send(
      new GetCommand({ TableName: this.#table, Key: { PK: RECIPE_PARTITION.pk, SK: `${RECIPE_PARTITION.prefix}${recipeId}` } }),
    )) as { Item?: { data: T } } | undefined;
    return out?.Item?.data;
  }
}
