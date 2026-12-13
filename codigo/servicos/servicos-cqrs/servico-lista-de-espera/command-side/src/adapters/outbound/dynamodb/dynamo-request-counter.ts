import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { RequestCounter } from '../../../ports/waitlist.ts';
import type { DocumentClientLike } from './document-client.ts';

/**
 * Request counters in the write table: `RATE#<sourceHash>#<windowStart>` / `RATE`, one atomic `ADD` per request, TTL one
 * window after it closes. The key holds a keyed hash of the address, never the address (RNF-PRIV-001).
 */
export class DynamoRequestCounter implements RequestCounter {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#table = tableName;
  }

  async hit(key: string, windowStart: Date, windowMs: number): Promise<number> {
    const result = (await this.#client.send(
      new UpdateCommand({
        TableName: this.#table,
        Key: { PK: `RATE#${key}#${windowStart.getTime()}`, SK: 'RATE' },
        UpdateExpression: 'ADD hits :one SET expiresAt = if_not_exists(expiresAt, :ttl)',
        ExpressionAttributeValues: { ':one': 1, ':ttl': Math.floor((windowStart.getTime() + 2 * windowMs) / 1000) },
        ReturnValues: 'UPDATED_NEW',
      }),
    )) as { Attributes?: { hits?: number } };
    return result.Attributes?.hits ?? 1;
  }
}
