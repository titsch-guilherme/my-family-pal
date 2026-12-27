import { BatchWriteCommand, GetCommand, PutCommand, QueryCommand, TransactWriteCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { Signal } from '../../../domain/alerts.ts';
import { monthOf } from '../../../domain/limits.ts';
import type { FamilyUse, RequestQuota, UsageRepository } from '../../../ports/usage-repository.ts';
import type { DocumentClientLike } from './document-client.ts';
import { forgetFamilyName } from './family-name.ts';

const DAY_SECONDS = 24 * 60 * 60;

/** The cost of a family stays a while after the month, for the team to compare. */
const COST_TTL_SECONDS = 400 * DAY_SECONDS;
/** The team looks at the last 7 days. */
const CUTS_TTL_SECONDS = 40 * DAY_SECONDS;

const SIGNALS_TTL_SECONDS = 30 * DAY_SECONDS;
/** Deletes of one `BatchWriteItem`. */
const BATCH = 25;

export const FAMILY_PREFIX = 'FAMILY#';
/** Index of the use of the families by month (`usageMonth` + `PK`): only their use has the attribute. */
export const BY_MONTH = 'byMonth';
export const CUTS_BY_DAY = 'USAGE#CUTS';
export const SIGNALS = 'USAGE#SIGNALS';

/**
 * Counters in the table of the agent, all with `ttl`:
 * - requests: `PK=USER#<userId>`, `SK=USAGE#<YYYY-MM-DDTHH:mm>` (minute) and `USAGE#<YYYY-MM-DD>` (day), in UTC;
 * - use of a family: `PK=FAMILY#<familyId>`, `SK=USAGE#<YYYY-MM>`: cost in millionths of a dollar, requests stopped by each
 *   limit, and the name of the family, for the ranking of the team;
 * - requests stopped by each limit, of all families: `PK=USAGE#CUTS`, `SK=<YYYY-MM-DD>`;
 * - what the alerts are made of, one item per request that had any: `PK=USAGE#SIGNALS`, `SK=<time>#<userId>`.
 */
export class DynamoUsageRepository implements UsageRepository {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#tableName = tableName;
  }

  async takeRequest(userId: string, now: Date, quota: RequestQuota): Promise<boolean> {
    const at = now.toISOString();
    const count = (period: string, max: number) => ({
      Update: {
        TableName: this.#tableName,
        Key: { PK: `USER#${userId}`, SK: `USAGE#${period}` },
        UpdateExpression: 'SET #ttl = :ttl ADD requests :one',
        ConditionExpression: 'attribute_not_exists(requests) OR requests < :max',
        ExpressionAttributeNames: { '#ttl': 'ttl' },
        ExpressionAttributeValues: { ':one': 1, ':max': max, ':ttl': Math.floor(now.getTime() / 1000) + 2 * DAY_SECONDS },
      },
    });
    try {
      await this.#client.send(new TransactWriteCommand({ TransactItems: [count(at.slice(0, 16), quota.perMinute), count(at.slice(0, 10), quota.perDay)] }));
      return true;
    } catch (error) {
      // Over a limit, or several requests of the same person at the same instant.
      if ((error as Error).name === 'TransactionCanceledException') return false;
      throw error;
    }
  }

  async familyCost(familyId: string, month: string): Promise<number> {
    const out = (await this.#client.send(
      new GetCommand({ TableName: this.#tableName, Key: { PK: `FAMILY#${familyId}`, SK: `USAGE#${month}` }, ConsistentRead: true }),
    )) as { Item?: { microUsd?: number } };
    return out.Item?.microUsd ?? 0;
  }

  async addFamilyUse({ familyId, familyName }: { readonly familyId: string; readonly familyName: string }, at: Date, { microUsd, cut }: FamilyUse): Promise<void> {
    const month = monthOf(at);
    const updates = [
      new UpdateCommand({
        TableName: this.#tableName,
        Key: { PK: `${FAMILY_PREFIX}${familyId}`, SK: `USAGE#${month}` },
        UpdateExpression: `SET #ttl = :ttl, usageMonth = :month, familyName = :name ADD microUsd :cost${cut ? `, ${cut} :one` : ''}`,
        ExpressionAttributeNames: { '#ttl': 'ttl' },
        ExpressionAttributeValues: {
          ':cost': microUsd,
          ':month': month,
          ':name': familyName,
          ':ttl': Math.floor(Date.parse(`${month}-01T00:00:00Z`) / 1000) + COST_TTL_SECONDS,
          ...(cut ? { ':one': 1 } : {}),
        },
      }),
    ];
    if (cut) {
      updates.push(
        new UpdateCommand({
          TableName: this.#tableName,
          Key: { PK: CUTS_BY_DAY, SK: at.toISOString().slice(0, 10) },
          UpdateExpression: `SET #ttl = :ttl ADD ${cut} :one`,
          ExpressionAttributeNames: { '#ttl': 'ttl' },
          ExpressionAttributeValues: { ':one': 1, ':ttl': Math.floor(at.getTime() / 1000) + CUTS_TTL_SECONDS },
        }),
      );
    }
    await Promise.all(updates.map((update) => this.#client.send(update)));
  }

  async addSignal(signal: Signal): Promise<void> {
    const ttl = Math.floor(Date.parse(signal.at) / 1000) + SIGNALS_TTL_SECONDS;
    await this.#client.send(new PutCommand({ TableName: this.#tableName, Item: { PK: SIGNALS, SK: `${signal.at}#${signal.userId}`, ...signal, ttl } }));
  }

  async forgetSignals(userId: string): Promise<void> {
    const keys = (await this.#signals()).filter((item) => item.userId === userId).map(({ PK, SK }) => ({ PK, SK }));
    for (let from = 0; from < keys.length; from += BATCH) {
      const batch = keys.slice(from, from + BATCH).map((Key) => ({ DeleteRequest: { Key } }));
      const { UnprocessedItems } = (await this.#client.send(new BatchWriteCommand({ RequestItems: { [this.#tableName]: batch } }))) as { UnprocessedItems?: Record<string, unknown[]> };
      // The event goes back to the queue, and the next delivery takes what is left.
      if ((UnprocessedItems?.[this.#tableName]?.length ?? 0) > 0) throw new Error('Signals left to erase.');
    }
  }

  async forgetFamilyName(familyId: string): Promise<void> {
    // At most 14 months (`COST_TTL_SECONDS`): one page.
    const { Items = [] } = (await this.#client.send(
      new QueryCommand({
        TableName: this.#tableName,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
        ExpressionAttributeValues: { ':pk': `${FAMILY_PREFIX}${familyId}`, ':prefix': 'USAGE#' },
        ConsistentRead: true,
      }),
    )) as { Items?: Array<{ PK: string; SK: string }> };
    await Promise.all(Items.map(({ PK, SK }) => this.#client.send(new UpdateCommand({ TableName: this.#tableName, Key: { PK, SK }, UpdateExpression: 'REMOVE familyName' }))));
    // The alerts are of its people too, who may still have an account: only the name goes.
    const signals = (await this.#signals()).filter((item) => item.familyId === familyId);
    await Promise.all(signals.map(({ PK, SK }) => forgetFamilyName(this.#client, this.#tableName, { PK, SK }, familyId)));
  }

  /** Every one still kept: `SIGNALS_TTL_SECONDS`. */
  async #signals(): Promise<ReadonlyArray<Pick<Signal, 'userId' | 'familyId'> & { readonly PK: string; readonly SK: string }>> {
    const items: Array<Pick<Signal, 'userId' | 'familyId'> & { PK: string; SK: string }> = [];
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#tableName,
          KeyConditionExpression: 'PK = :pk',
          ExpressionAttributeValues: { ':pk': SIGNALS },
          ConsistentRead: true,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { Items?: typeof items; LastEvaluatedKey?: Record<string, unknown> };
      items.push(...(page.Items ?? []));
      start = page.LastEvaluatedKey;
    } while (start);
    return items;
  }
}
