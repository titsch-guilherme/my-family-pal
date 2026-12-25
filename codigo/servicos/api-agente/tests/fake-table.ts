import { BatchWriteCommand, GetCommand, PutCommand, QueryCommand, TransactWriteCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { expect } from 'vitest';

export type Item = Record<string, unknown> & { PK: string; SK: string };

interface Names {
  readonly TableName?: string;
  readonly ExpressionAttributeNames?: Readonly<Record<string, string>>;
  readonly ExpressionAttributeValues?: Readonly<Record<string, unknown>>;
}
interface Update extends Names {
  readonly Key: Item;
  readonly UpdateExpression: string;
  readonly ConditionExpression?: string;
}
interface Write {
  readonly Put?: Names & { readonly Item: Item; readonly ConditionExpression?: string };
  readonly Update?: Update;
  readonly Delete?: Names & { readonly Key: Item; readonly ConditionExpression?: string };
}

/** `parts[1].#undo`: where it is inside an item. */
const PATH = /^(\w+)\[(\d+)\]\.(\w+)$/;

/** Reserved words among the fields of the agent: DynamoDB refuses an expression that names one of them. */
const RESERVED = /(?<![\w#:])(state|ttl|undo)(?!\w)/i;

const read = (item: Record<string, unknown>, name: string): unknown => {
  const [, list = '', index, field = ''] = PATH.exec(name) ?? [];
  return index === undefined ? item[name] : (item[list] as Array<Record<string, unknown>> | undefined)?.[Number(index)]?.[field];
};

const write = (item: Item, name: string, value: unknown): void => {
  const [, list = '', index, field = ''] = PATH.exec(name) ?? [];
  if (index === undefined) item[name] = value;
  else item[list] = (item[list] as Array<Record<string, unknown>>).map((each, n) => (n === Number(index) ? { ...each, [field]: value } : each));
};

const nameOf = (token: string, { ExpressionAttributeNames }: Names): string => token.replace(/#\w+/g, (alias) => ExpressionAttributeNames?.[alias] ?? alias);

/** `a AND (b OR c)`, where each term is `attribute_exists(x)`, `attribute_not_exists(x)` or a comparison with a value. */
const holds = (expression: string, item: Record<string, unknown>, names: Names): boolean => {
  const term = (text: string): boolean => {
    const exists = /^attribute_(not_)?exists\((\S+)\)$/.exec(text);
    if (exists) return (item[nameOf(exists[2] as string, names)] !== undefined) !== Boolean(exists[1]);
    const [field = '', operator, value = ''] = text.split(' ');
    const left = read(item, nameOf(field, names)) as string | number | undefined;
    const right = names.ExpressionAttributeValues?.[value] as string | number;
    if (left === undefined) return false;
    if (operator === '=') return left === right;
    if (operator === '>') return left > right;
    if (operator === '<') return left < right;
    if (operator === '<=') return left <= right;
    throw new Error(`Unknown condition: ${text}`);
  };
  return expression
    .split(/ AND (?![^(]*\)\s*$)/)
    .every((part) => part.replace(/^\((.*)\)$/, '$1').split(' OR ').some((each) => term(each.trim())));
};

const updated = (item: Item, { UpdateExpression, ...names }: Update): Item => {
  const next: Item = { ...item };
  const value = (token: string) => names.ExpressionAttributeValues?.[token];
  for (const [, action, body = ''] of UpdateExpression.matchAll(/(SET|REMOVE|ADD) (.*?)(?= (?:SET|REMOVE|ADD) |$)/g)) {
    for (const change of body.split(', ')) {
      const [field = '', ...rest] = change.split(' ');
      const name = nameOf(field, names);
      if (action === 'REMOVE') delete next[name];
      else if (action === 'SET') write(next, name, value(rest[1] as string));
      else next[name] = ((next[name] as number | undefined) ?? 0) + (value(rest[0] as string) as number);
    }
  }
  return next;
};

/** What is sent to the team has a table of its own; everything else is in the other. */
const expectTable = (tableName: string | undefined, sortKey: string): void => expect(tableName).toBe(sortKey.startsWith('SHARED#') ? 'agente-shared' : 'agente');

/** Just enough DynamoDB for the adapters of the agent: keys, conditions, updates, transactions, pages and refused batches. */
export class FakeTable {
  items: Item[];
  readonly pageSize: number;
  refuseNext = 0;
  /** Writes refused because another one of the same item is in progress. */
  conflicts = 0;
  failMessagesDelete = false;

  constructor(items: Item[], pageSize = 100) {
    this.items = items;
    this.pageSize = pageSize;
  }

  async send(command: unknown): Promise<unknown> {
    if (command instanceof GetCommand) {
      const { PK, SK } = command.input.Key as Item;
      return { Item: this.items.find((item) => item.PK === PK && item.SK === SK) };
    }
    if (command instanceof QueryCommand) {
      const { TableName, Select, ProjectionExpression } = command.input;
      // What the role of the functions allows there (agente-stack.ts).
      if (TableName?.endsWith('-shared') && (Select !== 'SPECIFIC_ATTRIBUTES' || ProjectionExpression !== 'PK, SK, conversationId')) throw new Error('AccessDeniedException');
      return this.#query(command.input);
    }
    if (command instanceof BatchWriteCommand) {
      const [[tableName, requests]] = Object.entries(command.input.RequestItems ?? {}) as unknown as [[string, Array<{ DeleteRequest: { Key: Item } }>]];
      for (const { DeleteRequest } of requests) expectTable(tableName, DeleteRequest.Key.SK);
      expect(requests.length).toBeLessThanOrEqual(25);
      if (this.failMessagesDelete) throw new Error('throttled');
      const refused = requests.splice(0, this.refuseNext);
      this.refuseNext = 0;
      for (const { DeleteRequest: { Key } } of requests) this.items = this.items.filter((item) => item.PK !== Key.PK || item.SK !== Key.SK);
      return { UnprocessedItems: refused.length > 0 ? { [tableName]: refused } : {} };
    }
    if (command instanceof PutCommand) return this.#write([{ Put: command.input as unknown as NonNullable<Write['Put']> }], 'ConditionalCheckFailedException');
    if (command instanceof UpdateCommand) return this.#write([{ Update: command.input as unknown as Update }], 'ConditionalCheckFailedException');
    if (command instanceof TransactWriteCommand) return this.#write(command.input.TransactItems as unknown as Write[], 'TransactionCanceledException');
    throw new Error('unexpected command');
  }

  /** All or nothing, as in DynamoDB. */
  #write(writes: Write[], errorName: string): unknown {
    const keyOf = ({ Put, Update, Delete }: Write): Item => (Put?.Item ?? Update?.Key ?? Delete?.Key) as Item;
    for (const each of writes) expectTable((each.Put ?? each.Update ?? each.Delete)?.TableName, keyOf(each).SK);
    const current = (write: Write) => this.items.find((item) => item.PK === keyOf(write).PK && item.SK === keyOf(write).SK);
    if (this.conflicts > 0) {
      this.conflicts -= 1;
      const name = errorName === 'TransactionCanceledException' ? errorName : 'TransactionConflictException';
      throw Object.assign(new Error('conflict'), { name, CancellationReasons: writes.map(() => ({ Code: 'TransactionConflict' })) });
    }
    const reasons = writes.map((write) => {
      const { ConditionExpression, UpdateExpression = '', ...names } = (write.Put ?? write.Update ?? write.Delete) as Update;
      const reserved = RESERVED.exec(`${ConditionExpression ?? ''} ${UpdateExpression}`);
      if (reserved) throw new Error(`ValidationException: Attribute name is a reserved keyword; reserved keyword: ${reserved[1]}`);
      return { Code: !ConditionExpression || holds(ConditionExpression, current(write) ?? {}, names) ? 'None' : 'ConditionalCheckFailed' };
    });
    if (reasons.some(({ Code }) => Code !== 'None')) throw Object.assign(new Error('refused'), { name: errorName, CancellationReasons: reasons });
    for (const write of writes) {
      const before = current(write);
      const { PK, SK } = keyOf(write);
      this.items = this.items.filter((item) => item !== before);
      if (write.Delete) continue;
      const after = write.Put ? write.Put.Item : updated({ ...before, PK, SK }, write.Update as Update);
      this.items = [...this.items, after];
    }
    return {};
  }

  /** The index of the use by month: a global one, so it has no strong reads. */
  #queryMonth({ ConsistentRead, ExclusiveStartKey }: QueryCommand['input'], values: Record<string, string>): unknown {
    if (ConsistentRead) throw new Error('ValidationException: Consistent reads are not supported on global secondary indexes');
    const found = this.items.filter((item) => item.usageMonth === values[':month'] && (values[':family'] === undefined || item.PK === values[':family'])).toSorted((a, b) => (a.PK < b.PK ? -1 : 1));
    const start = ExclusiveStartKey ? found.findIndex((item) => item.PK === ExclusiveStartKey.PK) + 1 : 0;
    const page = found.slice(start, start + this.pageSize);
    return { Items: page, ...(start + this.pageSize < found.length ? { LastEvaluatedKey: { PK: page.at(-1)?.PK } } : {}) };
  }

  #query(input: QueryCommand['input']): unknown {
    const values = input.ExpressionAttributeValues as Record<string, string>;
    if (input.IndexName === 'byMonth') return this.#queryMonth(input, values);
    expect(input.ConsistentRead).toBe(true);
    expectTable(input.TableName, values[':prefix'] ?? '');
    const byDate = input.IndexName === 'byUpdatedAt';
    if (byDate && input.ExclusiveStartKey && String(input.ExclusiveStartKey.updatedAt) <= (values[':after'] as string)) {
      throw new Error('ValidationException: The provided starting key is outside the range of the key condition');
    }
    const field = byDate ? 'updatedAt' : 'SK';
    const found = this.items
      .filter((item) => item.PK === values[':pk'])
      .filter((item) => (byDate ? item.updatedAt !== undefined && String(item.updatedAt) > (values[':after'] as string) : item.SK.startsWith(values[':prefix'] ?? '') && (values[':before'] === undefined || item.SK < values[':before']) && item.SK >= (values[':from'] ?? '')))
      .sort((a, b) => (String(a[field]) < String(b[field]) ? -1 : 1) * (input.ScanIndexForward === false ? -1 : 1));
    const start = input.ExclusiveStartKey ? found.findIndex((item) => item.SK === input.ExclusiveStartKey?.SK) + 1 : 0;
    const end = start + (input.Limit ?? this.pageSize);
    const last = found[end - 1];
    return { Items: found.slice(start, end), ...(last && end < found.length ? { LastEvaluatedKey: { PK: last.PK, SK: last.SK, updatedAt: last.updatedAt } } : {}) };
  }
}
