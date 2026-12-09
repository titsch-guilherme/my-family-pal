import type { Actor, CommandOutput } from '@mfp/service-kit';
import { ForbiddenError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import { MemoryItemRepository } from '../src/adapters/outbound/memory/memory-item-repository.ts';
import { createItemHandler } from '../src/application/create-item.ts';
import { FAMILY, KEY, OTHER_FAMILY } from './helpers.ts';

const actor: Actor = { userId: 'user-1', familyId: FAMILY, roles: ['admin'], memberships: { [FAMILY]: 'admin' }, type: 'user' };

const setup = () => {
  const items = new MemoryItemRepository();
  let seq = 0;
  const handler = createItemHandler({
    items,
    clock: { now: () => new Date('2026-12-07T12:00:00.000Z') },
    ids: { next: () => `ID${++seq}` },
  });
  const command = (familyId: string, name = 'Arroz') => ({
    actor,
    familyId,
    name,
    correlationId: 'corr-1',
    traceparent: '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01',
    idempotency: {
      key: KEY,
      scope: actor.userId,
      operation: 'CreateItem',
      fingerprint: 'fp',
      recordFor: (output: CommandOutput) => ({
        scope: actor.userId,
        key: KEY,
        operation: 'CreateItem',
        fingerprint: 'fp',
        status: 200,
        body: output,
        createdAt: '2026-12-07T12:00:00.000Z',
        expiresAt: 0,
      }),
    },
  });
  return { items, handler, command };
};

describe('CreateItem (caso de uso com adaptadores em memória)', () => {
  it('persiste o estado e grava o evento no outbox em envelope CloudEvent', async () => {
    const { items, handler, command } = setup();
    const out = await handler(command(FAMILY));
    expect(out).toEqual({ aggregateId: 'ID1', result: { version: 1, eventIds: ['ID2'] } });
    expect(items.items.get(`${FAMILY}#ID1`)).toMatchObject({ name: 'Arroz', createdBy: 'user-1' });
    expect(items.outbox).toEqual([
      {
        specversion: '1.0',
        id: 'ID2',
        source: 'mfp/servico-identidade-familia',
        type: 'mfp.family.ItemCreated.v1',
        time: '2026-12-07T12:00:00.000Z',
        datacontenttype: 'application/json',
        subject: 'item/ID1',
        familyid: FAMILY,
        aggregateid: 'ID1',
        correlationid: 'corr-1',
        causationid: KEY,
        actortype: 'user',
        traceparent: '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01',
        data: { itemId: 'ID1', name: 'Arroz', quantity: 1, version: 1 },
      },
    ]);
  });

  it('nega quando o ator não pertence à família e não grava nada', async () => {
    const { items, handler, command } = setup();
    await expect(handler(command(OTHER_FAMILY))).rejects.toBeInstanceOf(ForbiddenError);
    expect(items.items.size).toBe(0);
    expect(items.outbox).toHaveLength(0);
  });
});
