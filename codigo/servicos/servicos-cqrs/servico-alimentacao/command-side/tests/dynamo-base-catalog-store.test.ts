import { DuplicateRequestError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import { DynamoBaseCatalogStore } from '../src/adapters/outbound/dynamodb/dynamo-base-catalog-store.ts';
import type { BaseItem } from '../src/domain/base-catalog.ts';
import { NO_FAMILY, event } from '../src/domain/events.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import type { BaseItemWrite } from '../src/ports/base-catalog-store.ts';
import { ConcurrentUpdateError } from '../src/ports/write-store.ts';
import { NOW } from './helpers.ts';

const item = seedBaseFoods()[0] as BaseItem;
const change = (after: Partial<BaseItem>, before: Partial<BaseItemWrite['before']> = {}): BaseItemWrite => ({
  before: { item, version: 1, loadVersion: 'v1', ...before },
  item: { ...item, ...after },
  entry: {
    foodId: item.foodId, version: (before.version ?? 1) + 1, at: NOW.toISOString(), change: 'updated', changes: [], previous: item,
    operatorId: 'caio', operatorName: 'Caio', channel: 'web', reason: 'r', batchId: null,
  },
  event: event('BaseFoodChanged', { eventId: 'E1', kind: 'basefood', aggregateId: item.foodId, familyId: NO_FAMILY, now: NOW, data: {} }),
  meta: { correlationId: 'c', traceparent: 't', causationId: 'k', actorType: 'admin' },
  idempotency: { scope: 'caio', key: 'k', operation: 'o', fingerprint: 'f', status: 200, body: {}, createdAt: '', expiresAt: 0 },
});

interface Write { Item?: Record<string, unknown>; Key?: { PK: string; SK: string }; ConditionExpression?: string; ExpressionAttributeValues?: Record<string, unknown> }
const writes = async (write: BaseItemWrite): Promise<Write[]> => {
  const sent: Array<{ input: { TransactItems: Array<{ Put?: Write; Delete?: Write }> } }> = [];
  await new DynamoBaseCatalogStore({ send: async (c) => void sent.push(c as never) }, 't', () => NOW).write(write);
  return sent[0]!.input.TransactItems.map((i) => (i.Put ?? i.Delete)!);
};
const keyOf = ({ Item, Key }: Write) => `${String((Item ?? Key)?.PK)} ${String((Item ?? Key)?.SK)}`;

describe('DynamoBaseCatalogStore (RF-BKO-CATBASE-005, -008)', () => {
  it('grava item, histórico, aviso às buscas, evento e idempotência em uma transação, e o item passa a ser do backoffice', async () => {
    const [food, ...others] = await writes(change({ name: 'Novo' }));
    expect(food).toMatchObject({
      Item: { PK: 'CATALOG#base', SK: `FOOD#${item.foodId}`, origin: 'backoffice', version: 2, loadVersion: 'v1', data: { name: 'Novo' } },
      ExpressionAttributeValues: { ':v': 1, ':l': 'v1' },
    });
    expect(food?.ConditionExpression).toContain('attribute_not_exists(version)');
    expect(others.map(keyOf)).toEqual([
      `CATALOG#base-history ${item.foodId}#00000002`,
      `CATALOG#base-changes ${NOW.toISOString()}#${item.foodId}`,
      'CATALOG#events EVENT#E1',
      'IDEMP#caio#k IDEMP',
    ]);
  });

  it('troca o código de barras na mesma transação, sem tomar o de outro item', async () => {
    const codes = (await writes(change({ barcode: '0012345678905' }, { version: 4, loadVersion: undefined }))).filter((w) => keyOf(w).includes('GTIN#'));
    expect(codes.map(keyOf)).toEqual(['CATALOG#base GTIN#0012345678905', `CATALOG#base GTIN#${String(item.barcode)}`]);
    for (const code of codes) expect(code).toMatchObject({ ConditionExpression: 'attribute_not_exists(PK) OR foodId = :f', ExpressionAttributeValues: { ':f': item.foodId } });
    expect((await writes(change({ barcode: null }))).filter((w) => keyOf(w).includes('GTIN#')).map((w) => w.Key?.SK)).toEqual([`GTIN#${String(item.barcode)}`]);
  });

  it('diz se foi alteração concorrente ou pedido repetido', async () => {
    const failing = (codes: string[]) =>
      new DynamoBaseCatalogStore({ send: () => Promise.reject(Object.assign(new Error('x'), { name: 'TransactionCanceledException', CancellationReasons: codes.map((Code) => ({ Code })) })) }, 't').write(change({ name: 'Novo' }));
    await expect(failing(['ConditionalCheckFailed', 'None', 'None', 'None', 'None'])).rejects.toBeInstanceOf(ConcurrentUpdateError);
    await expect(failing(['None', 'None', 'None', 'None', 'ConditionalCheckFailed'])).rejects.toBeInstanceOf(DuplicateRequestError);
    await expect(failing(['ThrottlingError', 'None', 'None', 'None', 'None'])).rejects.toThrow('x');
  });
});
