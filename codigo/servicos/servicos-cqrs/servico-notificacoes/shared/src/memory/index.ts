// The table in memory, for `STORE=memory` and the tests: it answers the commands the DynamoDB adapters send, so there is
// one adapter to keep and the tests run it for real. Local only (ADR-0067).
import type { DocumentClientLike } from '../dynamodb/index.ts';

type Item = Record<string, unknown>;
interface Write {
  readonly Item?: Item;
  readonly Key?: Item;
  readonly ConditionExpression?: string;
  readonly ExpressionAttributeValues?: Item;
}

const idOf = (key: Item): string => `${String(key.PK)}|${String(key.SK)}`;
const named = (name: string, more: object = {}) => Object.assign(new Error(name), { name, ...more });

/** `attribute_not_exists(X)` and `attribute <|<=|= :value`, joined by OR: the conditions this service uses. */
const holds = (current: Item | undefined, { ConditionExpression, ExpressionAttributeValues: values = {} }: Write): boolean =>
  !ConditionExpression ||
  ConditionExpression.split(' OR ').some((part) => {
    if (part === 'attribute_not_exists(PK)') return !current;
    const [, name, operator, value] = /^(\w+) (=|<|<=) (:\w+)$/.exec(part) ?? [];
    if (!name || !value) throw new Error(`MemoryTable does not know the condition ${part}`);
    const [a, b] = [current?.[name] as string | undefined, values[value] as string];
    if (a === undefined) return false;
    return operator === '=' ? a === b : operator === '<' ? a < b : a <= b;
  });

export class MemoryTable implements DocumentClientLike {
  readonly items = new Map<string, Item>();
  /** Runs before the next write (somebody else writing at the same moment). */
  beforeNextWrite: (() => Promise<unknown>) | undefined;

  #apply(write: Write): void {
    if (write.Item) this.items.set(idOf(write.Item), structuredClone(write.Item));
    else this.items.delete(idOf(write.Key as Item));
  }

  async #interrupt(): Promise<void> {
    const hook = this.beforeNextWrite;
    this.beforeNextWrite = undefined;
    await hook?.();
  }

  async send(command: unknown): Promise<unknown> {
    const name = (command as object).constructor.name;
    if (name === 'BatchWriteCommand') {
      const tables = Object.values((command as { input: { RequestItems: Record<string, ReadonlyArray<{ DeleteRequest: { Key: Item } }>> } }).input.RequestItems);
      for (const { DeleteRequest } of tables.flat()) this.items.delete(idOf(DeleteRequest.Key));
      return {};
    }
    const { input } = command as { input: Item & Write };
    if (name === 'GetCommand') return { Item: structuredClone(this.items.get(idOf(input.Key as Item))) };
    if (name === 'QueryCommand') {
      const { ':pk': pk, ':sk': prefix = '' } = input.ExpressionAttributeValues as Record<string, string>;
      const fields = input.ExpressionAttributeNames ? Object.values(input.ExpressionAttributeNames as Record<string, string>) : undefined;
      const found = [...this.items.values()].filter((item) => item.PK === pk && String(item.SK).startsWith(prefix)).sort((a, b) => (String(a.SK) < String(b.SK) ? -1 : 1));
      return { Items: found.map((item) => structuredClone(fields ? Object.fromEntries(fields.flatMap((f) => (f in item ? [[f, item[f]]] : []))) : item)) };
    }
    if (name === 'PutCommand' || name === 'DeleteCommand') {
      await this.#interrupt();
      const current = this.items.get(idOf((input.Item ?? input.Key) as Item));
      if (!holds(current, input)) throw named('ConditionalCheckFailedException');
      this.#apply(input);
      return input.ReturnValues === 'ALL_OLD' && current ? { Attributes: current } : {};
    }
    if (name === 'TransactWriteCommand') {
      await this.#interrupt();
      const writes = (input.TransactItems as ReadonlyArray<{ Put?: Write; Delete?: Write; ConditionCheck?: Write }>).map((w) => (w.Put ?? w.Delete ?? w.ConditionCheck) as Write);
      const ids = writes.map((w) => idOf((w.Item ?? w.Key) as Item));
      if (new Set(ids).size !== ids.length) throw new Error('Transaction request cannot include multiple operations on one item');
      const reasons = writes.map((w, i) => ({ Code: holds(this.items.get(ids[i] as string), w) ? 'None' : 'ConditionalCheckFailed' }));
      if (reasons.some(({ Code }) => Code !== 'None')) throw named('TransactionCanceledException', { CancellationReasons: reasons });
      const checks = (input.TransactItems as ReadonlyArray<{ ConditionCheck?: Write }>).map((w) => w.ConditionCheck);
      for (const write of writes) if (!checks.includes(write)) this.#apply(write);
      return {};
    }
    throw new Error(`MemoryTable does not know ${name}`);
  }
}
