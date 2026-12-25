import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { aboutOf, type AuditRecord, type AuditWriter } from '../ports.ts';
import type { AwsClientLike } from './clients.ts';

/** RN-BKO-AUDIT-004: kept for 2 years, then deleted by itself. */
const RETENTION_SECONDS = 2 * 366 * 24 * 60 * 60;

/** Table `mfp-<env>-backoffice-audit`, one partition per day. The functions may only put items in it (IAM). */
export class DynamoAuditWriter implements AuditWriter {
  readonly #client: AwsClientLike;
  readonly #table: string;

  constructor(client: AwsClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  async append(entry: AuditRecord): Promise<void> {
    const { at, ...record } = entry;
    const time = at.toISOString();
    const about = aboutOf(entry);
    await this.#client.send(
      new PutCommand({
        TableName: this.#table,
        Item: { PK: `DAY#${time.slice(0, 10)}`, SK: `${time}#${record.id}`, ...record, ...(about ? { about } : {}), at: time, expiresAt: Math.floor(at.getTime() / 1000) + RETENTION_SECONDS },
        ConditionExpression: 'attribute_not_exists(PK)',
      }),
    );
  }
}
