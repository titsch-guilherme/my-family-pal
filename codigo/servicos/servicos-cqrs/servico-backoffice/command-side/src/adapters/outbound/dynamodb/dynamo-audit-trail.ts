import { PutCommand } from '@aws-sdk/lib-dynamodb';
import type { AuditRecord, AuditTrail } from '../../../ports/backoffice.ts';
import type { DocumentClientLike } from './document-client.ts';

/** RN-BKO-AUDIT-004: kept for 2 years, then deleted by itself. */
const RETENTION_SECONDS = 2 * 366 * 24 * 60 * 60;

/** Table `mfp-<env>-backoffice-audit`, one partition per day. The functions may only put items in it (IAM). */
export class DynamoAuditTrail implements AuditTrail {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  async append({ at, ...record }: AuditRecord): Promise<void> {
    const time = at.toISOString();
    await this.#client.send(
      new PutCommand({
        TableName: this.#table,
        Item: { PK: `DAY#${time.slice(0, 10)}`, SK: `${time}#${record.id}`, ...record, at: time, expiresAt: Math.floor(at.getTime() / 1000) + RETENTION_SECONDS },
        ConditionExpression: 'attribute_not_exists(PK)',
      }),
    );
  }
}
