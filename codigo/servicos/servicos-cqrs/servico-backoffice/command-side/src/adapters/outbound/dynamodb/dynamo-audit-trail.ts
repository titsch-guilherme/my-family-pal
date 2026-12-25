import { QueryCommand, type QueryCommandOutput } from '@aws-sdk/lib-dynamodb';
import { DynamoAuditWriter, type AwsClientLike } from '@mfp/admin-kit/aws';
import type { AuditRecord } from '@mfp/admin-kit/core';
import type { AuditTrail } from '../../../ports/backoffice.ts';

const DAY_MS = 24 * 60 * 60_000;
/** Days read at the same time: most are short, and a long period would take a call after the other. */
const DAYS_AT_ONCE = 8;
const PAGE_SIZE = 250;

const dayOf = (at: Date): string => at.toISOString().slice(0, 10);

/** The trail every service writes, and the only place that reads it. */
export class DynamoAuditTrail extends DynamoAuditWriter implements AuditTrail {
  readonly #client: AwsClientLike;
  readonly #table: string;

  constructor(client: AwsClientLike, table: string) {
    super(client, table);
    this.#client = client;
    this.#table = table;
  }

  async *read({ from, to }: { readonly from: Date; readonly to: Date }): AsyncGenerator<AuditRecord> {
    // DynamoDB refuses a range that ends before it starts.
    if (from > to) return;
    const days: string[] = [];
    for (let at = Date.parse(dayOf(to)); at >= Date.parse(dayOf(from)); at -= DAY_MS) days.push(dayOf(new Date(at)));
    for (let i = 0; i < days.length; i += DAYS_AT_ONCE) {
      const group = days.slice(i, i + DAYS_AT_ONCE);
      const first = await Promise.all(group.map((day) => this.#page(day, from, to)));
      for (const [index, day] of group.entries()) {
        let page = first[index];
        while (page) {
          yield* (page.Items ?? []).map(({ PK: _pk, SK: _sk, about: _about, expiresAt: _expiresAt, at, ...item }) => ({ ...item, at: new Date(at as string) }) as AuditRecord);
          page = page.LastEvaluatedKey ? await this.#page(day, from, to, page.LastEvaluatedKey) : undefined;
        }
      }
    }
  }

  #page(day: string, from: Date, to: Date, after?: Record<string, unknown>): Promise<QueryCommandOutput> {
    return this.#client.send(
      new QueryCommand({
        TableName: this.#table,
        KeyConditionExpression: 'PK = :day AND SK BETWEEN :from AND :to',
        // `~` sorts after any id: the last instant is included.
        ExpressionAttributeValues: { ':day': `DAY#${day}`, ':from': from.toISOString(), ':to': `${to.toISOString()}#~` },
        ScanIndexForward: false,
        ConsistentRead: true,
        Limit: PAGE_SIZE,
        ...(after ? { ExclusiveStartKey: after } : {}),
      }),
    ) as Promise<QueryCommandOutput>;
  }
}
