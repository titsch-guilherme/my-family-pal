import { DuplicateRequestError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import { DynamoWriteStore } from '../src/adapters/outbound/dynamodb/dynamo-write-store.ts';
import { ConcurrentUpdateError, type Commit } from '../src/ports/write-store.ts';

const canceled = (codes: Array<string | undefined>) =>
  Object.assign(new Error('Transaction cancelled'), {
    name: 'TransactionCanceledException',
    CancellationReasons: codes.map((Code) => (Code ? { Code } : {})),
  });

const failing = (error: Error) => ({ send: () => Promise.reject(error) });

// One record, no event: items 0 (record) and 1 (idempotency).
const commit = {
  puts: [{ record: { familyId: 'F1', kind: 'food', id: 'A1', version: 2, data: {} }, expectedVersion: 1 }],
  deletes: [],
  events: [],
  meta: { correlationId: 'c', traceparent: 't', causationId: 'k', actorType: 'user' },
  idempotency: { scope: 'u1', key: 'k', expiresAt: 0 },
} as unknown as Commit;

describe('DynamoWriteStore (tabela -write, uma TransactWriteItems)', () => {
  it('versão diferente é alteração concorrente; chave de idempotência repetida é pedido duplicado', async () => {
    await expect(new DynamoWriteStore(failing(canceled(['ConditionalCheckFailed', 'None'])), 't').commit(commit)).rejects.toBeInstanceOf(ConcurrentUpdateError);
    await expect(new DynamoWriteStore(failing(canceled(['None', 'ConditionalCheckFailed'])), 't').commit(commit)).rejects.toBeInstanceOf(DuplicateRequestError);
  });

  it('duas transações no mesmo item ao mesmo tempo (TransactionConflict) são uma alteração concorrente, não um erro interno', async () => {
    await expect(new DynamoWriteStore(failing(canceled(['TransactionConflict', 'None'])), 't').commit(commit)).rejects.toBeInstanceOf(ConcurrentUpdateError);
    await expect(new DynamoWriteStore(failing(canceled([undefined, 'TransactionConflict'])), 't').commit(commit)).rejects.toBeInstanceOf(ConcurrentUpdateError);
  });

  it('outros erros seguem como estão', async () => {
    await expect(new DynamoWriteStore(failing(new Error('ThrottlingException')), 't').commit(commit)).rejects.toThrow('ThrottlingException');
  });

  it('um commit de continuação (DEC-338) vai sem o item de idempotência', async () => {
    const sent: Array<{ input: { TransactItems: Array<{ Put?: { Item: { PK: string } } }> } }> = [];
    await new DynamoWriteStore({ send: (c) => (sent.push(c as never), Promise.resolve({})) }, 't').commit({ ...commit, idempotency: undefined } as unknown as Commit);
    expect(sent[0]!.input.TransactItems.map((i) => i.Put?.Item.PK)).toEqual(['FAMILY#F1']);
  });
});

describe('events published by the command itself (ADR-0019, evolution of 2026-12-28)', () => {
  const event = { type: 'FoodUpdated', major: 1, eventId: 'E1', kind: 'food', aggregateId: 'A1', familyId: 'F1', occurredAt: '2026-12-28T12:00:00.000Z', data: { foodId: 'A1' } };
  const withEvent = { ...commit, events: [event] } as unknown as Commit;

  const storeWith = (send: () => Promise<unknown>) => {
    const steps: string[] = [];
    const items: Array<{ entity?: string; detail?: unknown }> = [];
    const published: unknown[] = [];
    const client = {
      send: (command: unknown) => {
        steps.push('transaction');
        items.push(...(command as { input: { TransactItems: Array<{ Put: { Item: object } }> } }).input.TransactItems.map((i) => i.Put.Item));
        return send();
      },
    };
    const relay = {
      publish: async (events: ReadonlyArray<unknown>) => {
        steps.push('publish');
        published.push(...events);
      },
    };
    return { store: new DynamoWriteStore(client, 't', undefined, relay), steps, items, published };
  };

  it('go out after the transaction, the same ones the outbox keeps', async () => {
    const { store, steps, items, published } = storeWith(() => Promise.resolve({}));
    await store.commit(withEvent);
    expect(steps).toEqual(['transaction', 'publish']);
    expect(published).toEqual(items.flatMap((i) => (i.entity === 'Event' ? [i.detail] : [])));
    expect(published).toHaveLength(1);
  });

  it('do not go out when the transaction fails', async () => {
    const { store, steps } = storeWith(() => Promise.reject(canceled(['ConditionalCheckFailed', 'None', 'None'])));
    await expect(store.commit(withEvent)).rejects.toBeInstanceOf(ConcurrentUpdateError);
    expect(steps).toEqual(['transaction']);
  });
});
