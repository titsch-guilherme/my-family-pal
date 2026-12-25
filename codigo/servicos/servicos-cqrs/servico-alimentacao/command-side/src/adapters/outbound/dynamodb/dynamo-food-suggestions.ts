// The products the families registered (RF-BKO-CATBASE-006), in the write table:
//   CATALOG#suggestions          <suggestionId>                 the suggestion; once reviewed, also how it ended
//   CATALOG#suggestions-pending  <firstSeenAt>#<suggestionId>   the queue, oldest first
//   FAMILY#<familyId>            SUGGESTED#<suggestionId>       the family counts once; it goes away with the family's data
import { BatchGetCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import type { IdempotencyRecord } from '@mfp/service-kit';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import type { FoodSuggestion, Settlement } from '../../../domain/food-suggestion.ts';
import type { FoodSuggestionStore } from '../../../ports/food-suggestions.ts';
import { ConcurrentUpdateError } from '../../../ports/write-store.ts';
import type { DocumentClientLike } from './document-client.ts';
import { idempotencyPut } from './dynamo-idempotency-store.ts';

export const SUGGESTIONS_PK = 'CATALOG#suggestions';
export const PENDING_PK = 'CATALOG#suggestions-pending';

const suggestionKey = (suggestionId: string) => ({ PK: SUGGESTIONS_PK, SK: suggestionId });
const pendingKey = ({ firstSeenAt, suggestionId }: Pick<FoodSuggestion, 'firstSeenAt' | 'suggestionId'>) => ({ PK: PENDING_PK, SK: `${firstSeenAt}#${suggestionId}` });

/** A review, as part of a transaction: refused when another one came first. */
export const settleItems = (TableName: string, { suggestionId, firstSeenAt, state, ...review }: Settlement): object[] => [
  {
    Update: {
      TableName,
      Key: suggestionKey(suggestionId),
      UpdateExpression: 'SET suggestion.#state = :state, #review = :review',
      ConditionExpression: 'suggestion.#state = :pending',
      ExpressionAttributeNames: { '#state': 'state', '#review': 'review' },
      ExpressionAttributeValues: { ':state': state, ':pending': 'pending', ':review': review },
    },
  },
  { Delete: { TableName, Key: pendingKey({ firstSeenAt, suggestionId }) } },
];

const READ_SIZE = 100;
const ATTEMPTS = 5;

type Reasons = ReadonlyArray<{ readonly Code?: string }>;
/** Why the transaction was refused; anything else is thrown. */
const refusalOf = (error: unknown): Reasons => {
  const { name, CancellationReasons = [] } = error as { name?: string; CancellationReasons?: Reasons };
  if (name !== 'TransactionCanceledException' || !CancellationReasons.some(({ Code }) => Code === 'ConditionalCheckFailed' || Code === 'TransactionConflict')) throw error;
  return CancellationReasons;
};
const refused = (reason: Reasons[number] | undefined): boolean => reason?.Code === 'ConditionalCheckFailed';

export class DynamoFoodSuggestions implements FoodSuggestionStore {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  readonly #now: () => Date;

  constructor(client: DocumentClientLike, tableName: string, now: () => Date = () => new Date()) {
    this.#client = client;
    this.#table = tableName;
    this.#now = now;
  }

  async add(familyId: string, suggestion: FoodSuggestion): Promise<boolean> {
    const TableName = this.#table;
    const { suggestionId } = suggestion;
    const absent = { ConditionExpression: 'attribute_not_exists(PK)' };
    const mark = { Put: { TableName, Item: { PK: `FAMILY#${familyId}`, SK: `SUGGESTED#${suggestionId}`, entity: 'Suggested' }, ...absent } };
    for (let attempt = 1; ; attempt += 1) {
      const known = (await this.findMany([suggestionId])).has(suggestionId);
      const change = known
        ? [{ Update: { TableName, Key: suggestionKey(suggestionId), UpdateExpression: 'SET suggestion.families = suggestion.families + :one', ConditionExpression: 'attribute_exists(PK)', ExpressionAttributeValues: { ':one': 1 } } }]
        : [
            { Put: { TableName, Item: { ...suggestionKey(suggestionId), entity: 'FoodSuggestion', suggestion }, ...absent } },
            { Put: { TableName, Item: { ...pendingKey(suggestion), entity: 'PendingSuggestion', suggestionId } } },
          ];
      try {
        await this.#client.send(new TransactWriteCommand({ TransactItems: [mark, ...change] }));
        return true;
      } catch (error) {
        if (refused(refusalOf(error)[0])) return false;
        // Two families at the same time.
        if (attempt === ATTEMPTS) throw new ConcurrentUpdateError();
      }
    }
  }

  async findMany(suggestionIds: ReadonlyArray<string>): Promise<ReadonlyMap<string, FoodSuggestion>> {
    const found = new Map<string, FoodSuggestion>();
    for (let i = 0; i < suggestionIds.length; i += READ_SIZE) {
      let keys: Record<string, unknown>[] | undefined = suggestionIds.slice(i, i + READ_SIZE).map(suggestionKey);
      for (let attempt = 0; keys && keys.length > 0; attempt += 1) {
        if (attempt === ATTEMPTS) throw new Error('suggestions: DynamoDB kept keys unprocessed');
        const out = (await this.#client.send(new BatchGetCommand({ RequestItems: { [this.#table]: { Keys: keys, ConsistentRead: true } } }))) as {
          Responses?: Record<string, { suggestion: FoodSuggestion }[]>;
          UnprocessedKeys?: Record<string, { Keys?: Record<string, unknown>[] }>;
        };
        for (const { suggestion } of out.Responses?.[this.#table] ?? []) found.set(suggestion.suggestionId, suggestion);
        keys = out.UnprocessedKeys?.[this.#table]?.Keys;
      }
    }
    return found;
  }

  async settle(settlement: Settlement, idempotency?: IdempotencyRecord): Promise<boolean> {
    const TransactItems = [...settleItems(this.#table, settlement), ...(idempotency ? [idempotencyPut(this.#table, idempotency, this.#now())] : [])];
    for (let attempt = 1; ; attempt += 1) {
      try {
        await this.#client.send(new TransactWriteCommand({ TransactItems: TransactItems as never }));
        return true;
      } catch (error) {
        const reasons = refusalOf(error);
        if (idempotency && refused(reasons.at(-1))) throw new DuplicateRequestError();
        if (refused(reasons[0])) return false;
        // A family counted in it at the same time.
        if (attempt === ATTEMPTS) throw new ConcurrentUpdateError();
      }
    }
  }
}
