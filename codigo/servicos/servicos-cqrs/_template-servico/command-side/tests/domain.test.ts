import { DomainError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import { newItem } from '../src/domain/item.ts';

const base = {
  itemId: 'item-1',
  eventId: 'evt-1',
  familyId: 'fam-1',
  createdBy: 'user-1',
  now: new Date('2026-12-07T12:00:00.000Z'),
};

describe('Item (domain)', () => {
  it('creates the item at version 1 and emits ItemCreated with the family key', () => {
    const { item, events } = newItem({ ...base, name: '  Arroz  ' });
    expect(item).toMatchObject({ name: 'Arroz', quantity: 1, version: 1, familyId: 'fam-1' });
    expect(events).toEqual([
      {
        type: 'ItemCreated',
        major: 1,
        eventId: 'evt-1',
        aggregateId: 'item-1',
        familyId: 'fam-1',
        occurredAt: '2026-12-07T12:00:00.000Z',
        data: { itemId: 'item-1', name: 'Arroz', quantity: 1, version: 1 },
      },
    ]);
  });

  it('rejects an empty or too long name and an invalid quantity', () => {
    expect(() => newItem({ ...base, name: '   ' })).toThrow(DomainError);
    expect(() => newItem({ ...base, name: 'x'.repeat(81) })).toThrow(/1 to 80/);
    expect(() => newItem({ ...base, name: 'a', quantity: 0 })).toThrow(DomainError);
    expect(() => newItem({ ...base, name: 'a', quantity: 1.5 })).toThrow(DomainError);
  });
});
