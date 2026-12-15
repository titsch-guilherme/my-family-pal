import { GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { CodeRequestCounter } from '../../../ports/password-accounts.ts';
import type { DocumentClientLike } from './document-client.ts';

/**
 * `PK=CODELIMIT#<keyed hash>#<window start>`, `SK=CODELIMIT` in the write table (no `Event` entity: the outbox pipe
 * ignores it). The item expires with the table TTL after two windows (RN-IDF-SENHA-008).
 */
export class DynamoCodeRequestCounter implements CodeRequestCounter {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#tableName = tableName;
  }

  async hit(key: string, windowStart: Date, windowMs: number): Promise<number> {
    const result = (await this.#client.send(
      new UpdateCommand({
        TableName: this.#tableName,
        Key: { PK: `CODELIMIT#${key}#${windowStart.getTime()}`, SK: 'CODELIMIT' },
        UpdateExpression: 'ADD hits :one SET entity = :entity, expiresAt = if_not_exists(expiresAt, :ttl)',
        ExpressionAttributeValues: { ':one': 1, ':entity': 'CodeLimit', ':ttl': Math.floor((windowStart.getTime() + 2 * windowMs) / 1000) },
        ReturnValues: 'UPDATED_NEW',
      }),
    )) as { Attributes?: { hits?: number } };
    return result.Attributes?.hits ?? 1;
  }

  async count(key: string, windowStart: Date): Promise<number> {
    const result = (await this.#client.send(
      new GetCommand({ TableName: this.#tableName, Key: { PK: `CODELIMIT#${key}#${windowStart.getTime()}`, SK: 'CODELIMIT' }, ConsistentRead: true }),
    )) as { Item?: { hits?: number } };
    return result.Item?.hits ?? 0;
  }
}
