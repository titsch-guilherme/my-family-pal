// A table in memory that answers the commands the adapters send: enough of DynamoDB (keys, ranges, conditions used here,
// pages and unprocessed keys) to run them for real instead of comparing the text of each request.
import type { DocumentClientLike } from '../src/dynamodb/index.ts';

type Item = Record<string, unknown>;
type Write = { TableName: string; Item: Item; Key: Item; ConditionExpression?: string; ExpressionAttributeValues?: Item };
const id = (key: Item) => `${String(key.PK)}|${String(key.SK)}`;

export class FakeDynamo implements DocumentClientLike {
  readonly tables = new Map<string, Map<string, Item>>();
  readonly sent: Array<{ name: string; input: Item }> = [];
  pageSize = 2;
  /** Runs before the next write (another writer at the same moment). */
  beforeNextWrite: (() => Promise<unknown>) | undefined;
  /** Makes the next write fail with this error. */
  failNextWrite: Error | undefined;

  table(name: string): Map<string, Item> {
    const table = this.tables.get(name) ?? new Map<string, Item>();
    this.tables.set(name, table);
    return table;
  }

  sortKeys(name: string): string[] {
    return [...this.table(name).values()].map((item) => String(item.SK)).sort();
  }

  #allowed({ TableName, Item: item, Key, ConditionExpression, ExpressionAttributeValues: values = {} }: Write): boolean {
    const current = this.table(TableName).get(id(item ?? Key));
    if (!ConditionExpression || (!current && ConditionExpression.startsWith('attribute_not_exists(PK)'))) return true;
    if (ConditionExpression.includes('expiresAt <= :nowSeconds')) return Number(current?.expiresAt) <= Number(values[':nowSeconds']);
    const attribute = /^(version|directoryVersion) = :v$/.exec(ConditionExpression)?.[1];
    return attribute !== undefined && current?.[attribute] === values[':v'];
  }

  async send(command: unknown): Promise<unknown> {
    const name = (command as object).constructor.name;
    const input = (command as { input: Item }).input;
    this.sent.push({ name, input });
    switch (name) {
      case 'GetCommand':
        return { Item: this.table(input.TableName as string).get(id(input.Key as Item)) };
      case 'QueryCommand': {
        const values = input.ExpressionAttributeValues as Record<string, string>;
        const [pk, from, to] = [values[':pk'], values[':from'] ?? '', values[':to']];
        const inside = (sk: string) => (to === undefined ? sk.startsWith(from) : sk >= from && sk <= to);
        const back = input.ScanIndexForward === false;
        const start = input.ExclusiveStartKey ? String((input.ExclusiveStartKey as Item).SK) : undefined;
        const later = (sk: string) => start === undefined || (back ? sk < start : sk > start);
        const found = [...this.table(input.TableName as string).values()]
          .filter((item) => item.PK === pk && inside(String(item.SK)) && later(String(item.SK)))
          .sort((a, b) => (String(a.SK) < String(b.SK) === back ? 1 : -1));
        const page = found.slice(0, Math.min(this.pageSize, Number(input.Limit ?? Infinity)));
        const last = page.at(-1);
        return { Items: page, ...(found.length > page.length && last ? { LastEvaluatedKey: { PK: last.PK, SK: last.SK } } : {}) };
      }
      case 'BatchGetCommand': {
        const [[table, request]] = Object.entries(input.RequestItems as Record<string, { Keys: Item[] }>) as [[string, { Keys: Item[] }]];
        if (new Set(request.Keys.map(id)).size !== request.Keys.length) throw new Error('Provided list of item keys contains duplicates');
        const now = request.Keys.slice(0, this.pageSize);
        const later = request.Keys.slice(this.pageSize);
        return {
          Responses: { [table]: now.flatMap((key) => this.table(table).get(id(key)) ?? []) },
          ...(later.length > 0 ? { UnprocessedKeys: { [table]: { Keys: later } } } : {}),
        };
      }
      case 'BatchWriteCommand': {
        const [[table, requests]] = Object.entries(input.RequestItems as Record<string, Array<{ PutRequest?: { Item: Item }; DeleteRequest?: { Key: Item } }>>) as [[string, Array<{ PutRequest?: { Item: Item }; DeleteRequest?: { Key: Item } }>]];
        if (requests.length > 25) throw new Error('Too many items requested for the BatchWriteItem call');
        for (const { PutRequest, DeleteRequest } of requests.slice(0, this.pageSize)) {
          if (PutRequest) this.table(table).set(id(PutRequest.Item), PutRequest.Item);
          if (DeleteRequest) this.table(table).delete(id(DeleteRequest.Key));
        }
        const later = requests.slice(this.pageSize);
        return later.length > 0 ? { UnprocessedItems: { [table]: later } } : {};
      }
      case 'PutCommand':
        if (!this.#allowed(input as unknown as Write)) throw Object.assign(new Error('refused'), { name: 'ConditionalCheckFailedException' });
        this.table(input.TableName as string).set(id(input.Item as Item), input.Item as Item);
        return {};
      case 'DeleteCommand':
        this.table(input.TableName as string).delete(id(input.Key as Item));
        return {};
      case 'TransactWriteCommand': {
        const hook = this.beforeNextWrite;
        this.beforeNextWrite = undefined;
        await hook?.();
        const failure = this.failNextWrite;
        this.failNextWrite = undefined;
        if (failure) throw failure;
        const writes = (input.TransactItems as Array<{ Put?: Write; Delete?: Write; ConditionCheck?: Write }>).map((w) => (w.Put ?? w.Delete ?? w.ConditionCheck) as Write);
        if (new Set(writes.map((w) => id(w.Item ?? w.Key))).size !== writes.length) throw new Error('Transaction request cannot include multiple operations on one item');
        const reasons = writes.map((w) => (this.#allowed(w) ? { Code: 'None' } : { Code: 'ConditionalCheckFailed' }));
        if (reasons.some((r) => r.Code !== 'None')) throw Object.assign(new Error('canceled'), { name: 'TransactionCanceledException', CancellationReasons: reasons });
        for (const w of writes) {
          if (w.Item) this.table(w.TableName).set(id(w.Item), w.Item);
          else if (!w.ConditionExpression) this.table(w.TableName).delete(id(w.Key));
        }
        return {};
      }
      default:
        throw new Error(`FakeDynamo does not know ${name}`);
    }
  }
}
