import { ScanCommand } from '@aws-sdk/lib-dynamodb';
import type { RecipeRef, RecipeUsage } from '../../../ports/recipe-usage.ts';
import type { DocumentClientLike } from './document-client.ts';

interface RecipeRow {
  readonly familyId: string;
  readonly id: string;
  readonly data: { readonly ingredients: ReadonlyArray<{ readonly foodId: string }> };
}

/**
 * Reads the whole write table, which has no index by food: corrections are rare, and one reading serves every item of a batch
 * (DEC-1423 says when to change it).
 */
export class DynamoRecipeUsage implements RecipeUsage {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#table = tableName;
  }

  async *recipesWith(foodIds: ReadonlySet<string>): AsyncIterable<RecipeRef> {
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new ScanCommand({
          TableName: this.#table,
          FilterExpression: '#kind = :recipe',
          ProjectionExpression: 'familyId, #id, #data.ingredients',
          ExpressionAttributeNames: { '#kind': 'kind', '#id': 'id', '#data': 'data' },
          ExpressionAttributeValues: { ':recipe': 'recipe' },
          ExclusiveStartKey: start,
        }),
      )) as { Items?: RecipeRow[]; LastEvaluatedKey?: Record<string, unknown> };
      for (const { familyId, id, data } of page.Items ?? []) {
        if (data.ingredients.some(({ foodId }) => foodIds.has(foodId))) yield { familyId, recipeId: id };
      }
      start = page.LastEvaluatedKey;
    } while (start);
  }
}
