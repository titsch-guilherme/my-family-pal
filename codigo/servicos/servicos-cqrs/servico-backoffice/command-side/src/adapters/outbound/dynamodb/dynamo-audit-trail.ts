import { PutCommand, QueryCommand, type QueryCommandOutput } from '@aws-sdk/lib-dynamodb';
import type { AuditRecord, AuditTrail } from '../../../ports/backoffice.ts';
import type { DocumentClientLike } from './document-client.ts';

const DAY_MS = 24 * 60 * 60_000;
/** RN-BKO-AUDIT-004: kept for 2 years, then deleted by itself. */
const RETENTION_SECONDS = 2 * 366 * 24 * 60 * 60;
/** Days read at the same time: most are short, and a long period would take a call after the other. */
const DAYS_AT_ONCE = 8;
const PAGE_SIZE = 250;

const dayOf = (at: Date): string => at.toISOString().slice(0, 10);

/** Table `mfp-<env>-backoffice-audit`, one partition per day. The functions may only add to it and read it (IAM). */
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
        Item: { PK: `DAY#${dayOf(at)}`, SK: `${time}#${record.id}`, ...record, at: time, expiresAt: Math.floor(at.getTime() / 1000) + RETENTION_SECONDS },
        ConditionExpression: 'attribute_not_exists(PK)',
      }),
    );
  }

  async *read({ from, to }: { readonly from: Date; readonly to: Date }): AsyncGenerator<AuditRecord> {
    const days: string[] = [];
    for (let at = Date.parse(dayOf(to)); at >= Date.parse(dayOf(from)); at -= DAY_MS) days.push(dayOf(new Date(at)));
    for (let i = 0; i < days.length; i += DAYS_AT_ONCE) {
      const group = days.slice(i, i + DAYS_AT_ONCE);
      const first = await Promise.all(group.map((day) => this.#page(day, from, to)));
      for (const [index, day] of group.entries()) {
        let page = first[index];
        while (page) {
          yield* (page.Items ?? []).map(({ PK: _pk, SK: _sk, expiresAt: _expiresAt, at, ...item }) => ({ ...item, at: new Date(at as string) }) as AuditRecord);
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
