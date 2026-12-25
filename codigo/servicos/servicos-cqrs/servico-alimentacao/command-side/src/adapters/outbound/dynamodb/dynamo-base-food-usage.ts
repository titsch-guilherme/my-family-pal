import { ScanCommand } from '@aws-sdk/lib-dynamodb';
import type { BaseFoodUsage } from '../../../ports/base-food-usage.ts';
import type { DocumentClientLike } from './document-client.ts';

interface MadeWith {
  readonly ingredients?: ReadonlyArray<{ readonly foodId: string }> | undefined;
}

interface Row {
  readonly familyId: string;
  /** A recipe has the ingredients itself; a composite food, in its composition. */
  readonly data: MadeWith & { readonly composition?: MadeWith | undefined };
}

/**
 * Reads the whole write table, which has no index by food: corrections are rare, and one reading serves every item of a batch
 * (DEC-1423 says when to change it).
 */
export class DynamoBaseFoodUsage implements BaseFoodUsage {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#table = tableName;
  }

  async familiesUsing(foodIds: ReadonlySet<string>): Promise<ReadonlySet<string>> {
    const families = new Set<string>();
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new ScanCommand({
          TableName: this.#table,
          FilterExpression: '#kind = :recipe OR (#kind = :food AND attribute_exists(#data.composition))',
          ProjectionExpression: 'familyId, #data.ingredients, #data.composition.ingredients',
          ExpressionAttributeNames: { '#kind': 'kind', '#data': 'data' },
          ExpressionAttributeValues: { ':recipe': 'recipe', ':food': 'food' },
          ExclusiveStartKey: start,
        }),
      )) as { Items?: Row[]; LastEvaluatedKey?: Record<string, unknown> };
      for (const { familyId, data } of page.Items ?? []) {
        if ((data.ingredients ?? data.composition?.ingredients ?? []).some(({ foodId }) => foodIds.has(foodId))) families.add(familyId);
      }
      start = page.LastEvaluatedKey;
    } while (start);
    return families;
  }
}
