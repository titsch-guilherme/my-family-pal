import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { CallCounter } from '../ports.ts';
import type { AwsClientLike } from './clients.ts';

/** How long a count outlives its second or its day, until the table drops it. */
const KEEP_SECONDS = 60 * 60;

/** Table `mfp-<env>-backoffice-control`: `CALLS#<subject>#<second or day>`, one counter that every service adds to. */
export class DynamoCallCounter implements CallCounter {
  readonly #client: AwsClientLike;
  readonly #table: string;

  constructor(client: AwsClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  async add(subject: string, now: Date): Promise<{ readonly inSecond: number; readonly inDay: number }> {
    const instant = now.toISOString();
    const [inSecond, inDay] = await Promise.all([this.#count(subject, instant.slice(0, 19), now, 1), this.#count(subject, instant.slice(0, 10), now, 24 * 60 * 60)]);
    return { inSecond, inDay };
  }

  async #count(subject: string, period: string, now: Date, seconds: number): Promise<number> {
    const out = (await this.#client.send(
      new UpdateCommand({
        TableName: this.#table,
        Key: { PK: `CALLS#${subject}#${period}` },
        UpdateExpression: 'ADD calls :one SET expiresAt = if_not_exists(expiresAt, :end)',
        ExpressionAttributeValues: { ':one': 1, ':end': Math.floor(now.getTime() / 1000) + seconds + KEEP_SECONDS },
        ReturnValues: 'UPDATED_NEW',
      }),
    )) as { readonly Attributes: { readonly calls: number } };
    return out.Attributes.calls;
  }
}
