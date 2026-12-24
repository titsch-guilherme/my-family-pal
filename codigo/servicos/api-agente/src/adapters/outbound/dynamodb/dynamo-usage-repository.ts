import { GetCommand, TransactWriteCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { RequestQuota, UsageRepository } from '../../../ports/usage-repository.ts';
import type { DocumentClientLike } from './document-client.ts';

const DAY_SECONDS = 24 * 60 * 60;

/** The cost of a family stays a while after the month, for the team to compare. */
const COST_TTL_SECONDS = 400 * DAY_SECONDS;

/**
 * Counters in the table of the agent, all with `ttl`:
 * - requests: `PK=USER#<userId>`, `SK=USAGE#<YYYY-MM-DDTHH:mm>` (minute) and `USAGE#<YYYY-MM-DD>` (day), in UTC;
 * - cost: `PK=FAMILY#<familyId>`, `SK=USAGE#<YYYY-MM>`, in millionths of a dollar.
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

  async addFamilyCost(familyId: string, month: string, microUsd: number): Promise<void> {
    await this.#client.send(
      new UpdateCommand({
        TableName: this.#tableName,
        Key: { PK: `FAMILY#${familyId}`, SK: `USAGE#${month}` },
        UpdateExpression: 'SET #ttl = :ttl ADD microUsd :cost',
        ExpressionAttributeNames: { '#ttl': 'ttl' },
        ExpressionAttributeValues: { ':cost': microUsd, ':ttl': Math.floor(Date.parse(`${month}-01T00:00:00Z`) / 1000) + COST_TTL_SECONDS },
      }),
    );
  }
}
