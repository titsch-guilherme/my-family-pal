import { GetCommand, QueryCommand, TransactWriteCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { monthOf } from '../../../domain/limits.ts';
import type { FamilyUse, RequestQuota, UsageRepository } from '../../../ports/usage-repository.ts';
import type { DocumentClientLike } from './document-client.ts';

const DAY_SECONDS = 24 * 60 * 60;

/** The cost of a family stays a while after the month, for the team to compare. */
const COST_TTL_SECONDS = 400 * DAY_SECONDS;
/** The team looks at the last 7 days. */
const CUTS_TTL_SECONDS = 40 * DAY_SECONDS;

export const FAMILY_PREFIX = 'FAMILY#';
/** Index of the use of the families by month (`usageMonth` + `PK`): only their use has the attribute. */
export const BY_MONTH = 'byMonth';
export const CUTS_BY_DAY = 'USAGE#CUTS';

/**
 * Counters in the table of the agent, all with `ttl`:
 * - requests: `PK=USER#<userId>`, `SK=USAGE#<YYYY-MM-DDTHH:mm>` (minute) and `USAGE#<YYYY-MM-DD>` (day), in UTC;
 * - use of a family: `PK=FAMILY#<familyId>`, `SK=USAGE#<YYYY-MM>`: cost in millionths of a dollar, requests stopped by each
 *   limit, and the name of the family, for the ranking of the team;
 * - requests stopped by each limit, of all families: `PK=USAGE#CUTS`, `SK=<YYYY-MM-DD>`.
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
  }
}
