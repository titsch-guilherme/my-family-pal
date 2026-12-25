import { DuplicateRequestError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import { DynamoBaseCatalogStore } from '../src/adapters/outbound/dynamodb/dynamo-base-catalog-store.ts';
import { DynamoCatalogBatchStore } from '../src/adapters/outbound/dynamodb/dynamo-catalog-batch-store.ts';
import { S3BatchFiles } from '../src/adapters/outbound/s3/s3-batch-files.ts';
import { newBatch, type PreviewedLine } from '../src/domain/catalog-batch.ts';
import { NO_FAMILY, event } from '../src/domain/events.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { ConcurrentUpdateError } from '../src/ports/write-store.ts';
import { NOW } from './helpers.ts';

type Input = Record<string, unknown> & { TransactItems: { Put: { Item: Record<string, unknown>; ConditionExpression?: string } }[] };
const recording = (answers: ReadonlyArray<unknown> = []) => {
  const sent: Input[] = [];
  return { sent, client: { send: async (command: unknown) => answers[sent.push((command as { input: Input }).input) - 1] } };
};
const canceled = (...codes: string[]) => Object.assign(new Error('x'), { name: 'TransactionCanceledException', CancellationReasons: codes.map((Code) => ({ Code })) });
const idempotency = { scope: 'caio', key: 'k', operation: 'o', fingerprint: 'f', status: 200, body: {}, createdAt: '', expiresAt: 0 };
const batch = newBatch({ batchId: 'L-0043', kind: 'change', submitted: { operatorId: 'caio', operatorName: 'Caio', channel: 'web', reason: 'r', at: NOW.toISOString() } });
const line = (over: Partial<PreviewedLine> = {}): PreviewedLine => ({ line: 1, op: 'verify', baseFoodId: 'a', barcode: null, name: 'A', result: 'valid', errors: [], changes: [], ...over });

describe('DynamoCatalogBatchStore (RF-BKO-CATBASE-002, -003)', () => {
  it('numera os lotes em sequência e guarda cada um na ordem', async () => {
    const { client, sent } = recording([{ Attributes: { last: 43 } }]);
    const store = new DynamoCatalogBatchStore(client, 't', () => NOW);
    expect(await store.nextId()).toBe('L-0043');
    await store.create(batch, idempotency);
    expect(sent[1]?.TransactItems.map(({ Put }) => `${String(Put.Item.PK)} ${String(Put.Item.SK)}`)).toEqual(['CATALOG#batches BATCH#00000043', 'IDEMP#caio#k IDEMP']);
  });

  it('só acha o lote pelo id inteiro', async () => {
    const { client } = recording([{ Item: { batch } }, { Item: { batch } }]);
    const store = new DynamoCatalogBatchStore(client, 't', () => NOW);
    expect((await store.find('L-0043'))?.batchId).toBe('L-0043');
    expect(await store.find('43')).toBeUndefined();
  });

  it('só grava o estado seguinte de quem leu o último, com o evento na mesma transação', async () => {
    const { client, sent } = recording();
    const store = new DynamoCatalogBatchStore(client, 't', () => NOW);
    const applied = event('CatalogBatchApplied', { eventId: 'E1', kind: 'catalogbatch', aggregateId: 'L-0043', familyId: NO_FAMILY, now: NOW, data: {} });
    expect((await store.save(batch, { event: applied, meta: { correlationId: 'c', traceparent: 't', causationId: 'L-0043', actorType: 'admin' } })).revision).toBe(2);
    expect(sent[0]?.TransactItems[0]?.Put).toMatchObject({ ConditionExpression: '#batch.revision = :read', ExpressionAttributeValues: { ':read': 1 } });
    expect(sent[0]?.TransactItems[1]?.Put.Item.PK).toBe('CATALOG#events');
    const failing = (...codes: string[]) => new DynamoCatalogBatchStore({ send: () => Promise.reject(canceled(...codes)) }, 't');
    await expect(failing('ConditionalCheckFailed').save(batch)).rejects.toBeInstanceOf(ConcurrentUpdateError);
    await expect(failing('None', 'ConditionalCheckFailed').create(batch, idempotency)).rejects.toBeInstanceOf(DuplicateRequestError);
  });

  it('grava as linhas de 25 em 25, insiste no que o DynamoDB devolveu e lê por posição', async () => {
    const left = [{ PutRequest: { Item: {} } }];
    const { client, sent } = recording([{ UnprocessedItems: { t: left } }, {}, {}, { Items: [{ PK: 'x', index: 3, line: line() }] }]);
    const store = new DynamoCatalogBatchStore(client, 't', () => NOW);
    await store.putLines('L-0043', Array.from({ length: 30 }, (_, index) => ({ index, line: line() })));
    expect(sent.slice(0, 3).map(({ RequestItems }) => (RequestItems as { t: unknown[] }).t.length)).toEqual([25, 1, 5]);
    expect(await store.lines('L-0043', 3, 4)).toEqual([{ index: 3, line: line() }]);
    expect(sent[3]).toMatchObject({ ExpressionAttributeValues: { ':pk': 'CATALOG#batch#L-0043', ':from': 'LINE#00003', ':to': 'LINE#00003' } });
  });

  it('a linha é resolvida na transação do item, e só uma vez', async () => {
    const { client, sent } = recording();
    const item = seedBaseFoods()[0]!;
    await new DynamoBaseCatalogStore(client, 't', () => NOW).write({
      before: undefined,
      item,
      entry: { foodId: item.foodId, version: 1, at: NOW.toISOString(), change: 'created', changes: [], previous: null, operatorId: 'caio', operatorName: 'Caio', channel: 'api', reason: 'r', batchId: 'L-0043' },
      event: event('BaseFoodChanged', { eventId: 'E1', kind: 'basefood', aggregateId: item.foodId, familyId: NO_FAMILY, now: NOW, data: {} }),
      meta: { correlationId: 'c', traceparent: 't', causationId: 'L-0043', actorType: 'admin' },
      line: { batchId: 'L-0043', index: 7, settled: line({ result: 'applied', version: 1 }) },
    });
    const [food, ...others] = sent[0]!.TransactItems.map(({ Put }) => Put);
    expect(food).toMatchObject({ Item: { version: 1, origin: 'backoffice' }, ConditionExpression: 'attribute_not_exists(PK)' });
    expect(others.at(-1)).toMatchObject({ Item: { PK: 'CATALOG#batch#L-0043', SK: 'LINE#00007', line: { result: 'applied' } }, ConditionExpression: '#line.#result = :valid' });
  });
});

describe('S3BatchFiles', () => {
  it('o endereço de envio só aceita o tipo e o tamanho pedidos, por 15 minutos', async () => {
    process.env.AWS_ACCESS_KEY_ID ??= 'test';
    process.env.AWS_SECRET_ACCESS_KEY ??= 'test';
    process.env.AWS_REGION ??= 'us-east-1';
    const { url } = await new S3BatchFiles('lotes').uploadAddress('u1', { contentType: 'text/csv', sizeBytes: 1200 });
    const { pathname, searchParams } = new URL(url);
    expect(pathname).toBe('/uploads/u1');
    expect(searchParams.get('X-Amz-SignedHeaders')).toBe('content-length;content-type;host');
    expect(searchParams.get('X-Amz-Expires')).toBe('900');
    expect([...searchParams.keys()].filter((key) => key.includes('checksum-crc32'))).toEqual([]);
  });
});
