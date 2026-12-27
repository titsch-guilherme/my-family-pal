import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import type { AuditReader, AuditRecord } from '../ports.ts';
import type { AwsClientLike } from './clients.ts';

/** Index of the trail by the family or the account a record is about. */
export const AUDIT_ABOUT_INDEX = 'about';
const PAGE = 100;

export class DynamoAuditReader implements AuditReader {
  readonly #client: AwsClientLike;
  readonly #table: string;

  constructor(client: AwsClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  async *about(id: string, before?: string): AsyncGenerator<AuditRecord> {
    let start: Record<string, unknown> | undefined;
    do {
      const page = (await this.#client.send(
        new QueryCommand({
          TableName: this.#table,
          IndexName: AUDIT_ABOUT_INDEX,
          KeyConditionExpression: before ? 'about = :about AND SK < :before' : 'about = :about',
          ExpressionAttributeValues: { ':about': id, ...(before ? { ':before': before } : {}) },
          ScanIndexForward: false,
          Limit: PAGE,
          ...(start ? { ExclusiveStartKey: start } : {}),
        }),
      )) as { readonly Items?: ReadonlyArray<Record<string, unknown>>; readonly LastEvaluatedKey?: Record<string, unknown> };
      for (const { PK: _pk, SK: _sk, about: _about, expiresAt: _expiresAt, at, ...record } of page.Items ?? []) yield { ...record, at: new Date(at as string) } as AuditRecord;
      start = page.LastEvaluatedKey;
    } while (start);
  }
}
