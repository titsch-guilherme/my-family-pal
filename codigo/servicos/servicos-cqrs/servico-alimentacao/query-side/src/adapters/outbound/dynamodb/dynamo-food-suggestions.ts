import { BatchGetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import type { StoredSuggestion } from '../../../domain/food-suggestion.ts';
import type { FoodSuggestions } from '../../../ports/food-suggestions.ts';
import type { DocumentClientLike } from './document-client.ts';

const SUGGESTIONS_PK = 'CATALOG#suggestions';
const PENDING_PK = 'CATALOG#suggestions-pending';
const READ_ATTEMPTS = 5;

/** The queue as the command side keeps it in the write table: a review takes the suggestion out right away. */
export class DynamoFoodSuggestions implements FoodSuggestions {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, writeTableName: string) {
    this.#client = client;
    this.#table = writeTableName;
  }

  async pending({ after, limit }: Parameters<FoodSuggestions['pending']>[0]): ReturnType<FoodSuggestions['pending']> {
    const page = (await this.#client.send(
      new QueryCommand({
        TableName: this.#table,
        KeyConditionExpression: 'PK = :pk',
        ExpressionAttributeValues: { ':pk': PENDING_PK },
        ...(after === undefined ? {} : { ExclusiveStartKey: { PK: PENDING_PK, SK: after } }),
        ConsistentRead: true,
        Limit: limit + 1,
      }),
    )) as { Items?: { SK: string; suggestionId: string }[] };
    const rows = page.Items ?? [];
    const shown = rows.slice(0, limit);
    const found = await this.#read(shown.map(({ suggestionId }) => suggestionId));
    return {
      // One reviewed between the two readings is no longer in the queue.
      suggestions: shown.flatMap(({ suggestionId }) => found.get(suggestionId) ?? []).filter(({ state }) => state === 'pending'),
      next: rows.length > limit ? shown.at(-1)?.SK : undefined,
    };
  }

  async #read(ids: ReadonlyArray<string>): Promise<Map<string, StoredSuggestion>> {
    const found = new Map<string, StoredSuggestion>();
    let keys: Record<string, unknown>[] | undefined = ids.map((suggestionId) => ({ PK: SUGGESTIONS_PK, SK: suggestionId }));
    for (let attempt = 0; keys && keys.length > 0; attempt += 1) {
      if (attempt === READ_ATTEMPTS) throw new Error('suggestions: DynamoDB kept keys unprocessed');
      const out = (await this.#client.send(new BatchGetCommand({ RequestItems: { [this.#table]: { Keys: keys, ConsistentRead: true } } }))) as {
        Responses?: Record<string, { suggestion: StoredSuggestion }[]>;
        UnprocessedKeys?: Record<string, { Keys?: Record<string, unknown>[] }>;
      };
      for (const { suggestion } of out.Responses?.[this.#table] ?? []) found.set(suggestion.suggestionId, suggestion);
      keys = out.UnprocessedKeys?.[this.#table]?.Keys;
    }
    return found;
  }
}
