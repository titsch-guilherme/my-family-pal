// The base catalog of the write table (`CATALOG#base`) as both searches read it, the families' and the operators'.
import { BatchGetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import type { BaseFoodView } from '../../../domain/food-view.ts';
import type { DocumentClientLike } from './document-client.ts';

const BASE_PK = 'CATALOG#base';
const CHANGES_PK = 'CATALOG#base-changes';
export const foodKey = (foodId: string) => ({ PK: BASE_PK, SK: `FOOD#${foodId}` });

/** Row of an item. The load writes `loadVersion` and `loadedAt`; an operator's change, `version` and `updatedAt`. */
export interface BaseFoodRow {
  /** `source`: the dataset of the load or the origin given by the backoffice. */
  readonly data: BaseFoodView & { readonly source?: string };
  readonly version?: number;
  readonly loadVersion?: string;
  readonly loadedAt?: string;
  readonly updatedAt?: string;
}

const READ_SIZE = 100;

export const readBaseItems = async (client: DocumentClientLike, table: string, ids: ReadonlyArray<string>, consistent = false, keyOf = foodKey): Promise<Map<string, BaseFoodRow>> => {
  const found = new Map<string, BaseFoodRow>();
  for (let i = 0; i < ids.length; i += READ_SIZE) {
    let keys: Record<string, unknown>[] | undefined = ids.slice(i, i + READ_SIZE).map(keyOf);
    for (let attempt = 0; keys && keys.length > 0 && attempt < 5; attempt++) {
      const out = (await client.send(new BatchGetCommand({ RequestItems: { [table]: { Keys: keys, ...(consistent ? { ConsistentRead: true } : {}) } } }))) as {
        Responses?: Record<string, BaseFoodRow[]>;
        UnprocessedKeys?: Record<string, { Keys?: Record<string, unknown>[] }>;
      };
      for (const row of out.Responses?.[table] ?? []) found.set(row.data.foodId, row);
      keys = out.UnprocessedKeys?.[table]?.Keys;
    }
    if (keys && keys.length > 0) throw new Error('base catalog: DynamoDB kept keys unprocessed');
  }
  return found;
};

/** A change is written with the time of its command, so it may appear after a later one. */
const OVERLAP_MS = 60_000;

/** Follows the changes the operators make (`CATALOG#base-changes`, `<instant>#<foodId>`). */
export class BaseChangeFeed {
  readonly #client: DocumentClientLike;
  readonly #table: string;
  #latest: string | undefined;
  #seen: ReadonlySet<string> = new Set();

  constructor(client: DocumentClientLike, writeTableName: string) {
    this.#client = client;
    this.#table = writeTableName;
  }

  /** Gives `apply` the items changed since the last call; if it fails, they come again on the next one. */
  async follow(apply: (foodIds: ReadonlyArray<string>) => Promise<void>): Promise<void> {
    const from = this.#latest === undefined ? '0' : new Date(Date.parse(this.#latest) - OVERLAP_MS).toISOString();
    const rows: { SK: string; foodId: string }[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          KeyConditionExpression: 'PK = :pk AND SK >= :from',
          ExpressionAttributeValues: { ':pk': CHANGES_PK, ':from': from },
          ConsistentRead: true,
          ExclusiveStartKey: start,
        }),
      )) as { Items?: { SK: string; foodId: string }[]; LastEvaluatedKey?: Record<string, unknown> } | undefined;
      rows.push(...(page?.Items ?? []));
      start = page?.LastEvaluatedKey;
    } while (start);
    const changed = new Set(rows.filter(({ SK }) => !this.#seen.has(SK)).map(({ foodId }) => foodId));
    if (changed.size > 0) await apply([...changed]);
    this.#seen = new Set(rows.map(({ SK }) => SK));
    this.#latest = rows.at(-1)?.SK.split('#')[0] ?? this.#latest;
  }
}
