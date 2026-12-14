import { ConflictError, DuplicateRequestError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import { DynamoIdempotencyStore } from '../src/adapters/outbound/dynamodb/dynamo-idempotency-store.ts';
import { DynamoItemRepository } from '../src/adapters/outbound/dynamodb/dynamo-item-repository.ts';
import { newItem } from '../src/domain/item.ts';
import type { CreateItemCommit } from '../src/ports/item-repository.ts';
import { FAMILY, KEY } from './helpers.ts';

const now = new Date('2026-12-07T12:00:00.000Z');
const { item, events } = newItem({ itemId: 'ITEM1', eventId: 'EVT1', familyId: FAMILY, name: 'Arroz', createdBy: 'user-1', now });
const commit: CreateItemCommit = {
  item,
  events,
  meta: {
    correlationId: 'corr-1',
    traceparent: '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01',
    causationId: KEY,
    actorType: 'user',
  },
  idempotency: {
    scope: 'user-1',
    key: KEY,
    operation: 'CreateItem',
    fingerprint: 'fp',
    status: 200,
    body: { commandId: KEY },
    createdAt: now.toISOString(),
    expiresAt: 1_800_000_000,
  },
};

interface Put {
  TableName: string;
  Item: Record<string, unknown>;
  ConditionExpression?: string;
}
interface SentCommand {
  constructor: { name: string };
  input: { TransactItems?: Array<{ Put: Put }>; Key?: unknown };
}

const fakeClient = (respond: (cmd: SentCommand) => unknown = () => ({})) => {
  const sent: SentCommand[] = [];
  return {
    sent,
    send: (command: unknown) => {
      sent.push(command as SentCommand);
      try {
        return Promise.resolve(respond(command as SentCommand));
      } catch (e) {
        return Promise.reject(e instanceof Error ? e : new Error(String(e)));
      }
    },
  };
};

const canceled = (...codes: string[]) =>
  Object.assign(new Error('Transaction cancelled'), {
    name: 'TransactionCanceledException',
    CancellationReasons: codes.map((Code) => ({ Code })),
  });

describe('DynamoItemRepository (client mockado)', () => {
  it('writes state + outbox + idempotency in ONE transaction, with per-family keys', async () => {
    const client = fakeClient();
    await new DynamoItemRepository(client, 'mfp-dev-template-servico-write', () => now).create(commit);

    expect(client.sent).toHaveLength(1);
    const cmd = client.sent[0]!;
    expect(cmd.constructor.name).toBe('TransactWriteCommand');
    const puts = cmd.input.TransactItems!.map((t) => t.Put);
    expect(puts).toHaveLength(3);
    expect(puts.every((p) => p.TableName === 'mfp-dev-template-servico-write')).toBe(true);

    expect(puts[0]!.Item).toMatchObject({ PK: `FAMILY#${FAMILY}`, SK: 'ITEM#ITEM1', name: 'Arroz', version: 1 });
    expect(puts[0]!.ConditionExpression).toBe('attribute_not_exists(PK)');
    expect(puts[1]!.Item).toMatchObject({ PK: `FAMILY#${FAMILY}`, SK: 'EVENT#EVT1', detailType: 'mfp.template.ItemCreated.v1' });
    expect(puts[1]!.Item.expiresAt).toBe(Math.floor(now.getTime() / 1000) + 90 * 24 * 3600);
    expect(puts[2]!.Item).toMatchObject({ PK: `IDEMP#user-1#${KEY}`, SK: 'IDEMP' });
    expect(puts[2]!.ConditionExpression).toBe('attribute_not_exists(PK) OR expiresAt <= :nowSeconds');
  });

  it('idempotency key already written -> DuplicateRequestError', async () => {
    const client = fakeClient(() => {
      throw canceled('None', 'None', 'ConditionalCheckFailed');
    });
    await expect(new DynamoItemRepository(client, 't').create(commit)).rejects.toBeInstanceOf(DuplicateRequestError);
  });

  it('two transactions on the same item at once (TransactionConflict) -> ConflictError concurrent-update, not a 500', async () => {
    const conflict = fakeClient(() => {
      throw canceled('TransactionConflict', 'None', 'None');
    });
    await expect(new DynamoItemRepository(conflict, 't').create(commit)).rejects.toMatchObject({ code: 'concurrent-update', status: 409 });
  });

  it('existing item -> ConflictError; other errors propagate', async () => {
    const exists = fakeClient(() => {
      throw canceled('ConditionalCheckFailed', 'None', 'None');
    });
    await expect(new DynamoItemRepository(exists, 't').create(commit)).rejects.toBeInstanceOf(ConflictError);
    const boom = fakeClient(() => {
      throw new Error('ThrottlingException');
    });
    await expect(new DynamoItemRepository(boom, 't').create(commit)).rejects.toThrow('ThrottlingException');
  });
});

describe('DynamoIdempotencyStore (client mockado)', () => {
  it('reads with strong consistency, discards an expired record and never writes', async () => {
    const live = fakeClient(() => ({ Item: { ...commit.idempotency, expiresAt: 2_000_000_000 } }));
    const store = new DynamoIdempotencyStore(live, 't', () => 1_900_000_000);
    expect(await store.find('user-1', KEY)).toMatchObject({ key: KEY });
    expect(live.sent[0]!.input).toMatchObject({ Key: { PK: `IDEMP#user-1#${KEY}`, SK: 'IDEMP' }, ConsistentRead: true });

    const expired = new DynamoIdempotencyStore(fakeClient(() => ({ Item: commit.idempotency })), 't', () => 1_900_000_000);
    expect(await expired.find('user-1', KEY)).toBeUndefined();
    await expect(store.save()).rejects.toThrow(/transactional/);
  });
});
