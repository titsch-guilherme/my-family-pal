import { DomainError } from '@mfp/service-kit/errors';

/** Sample aggregate. Current state is the source of truth (ADR-0020); events leave through the outbox. */
export interface Item {
  readonly itemId: string;
  readonly familyId: string;
  readonly name: string;
  readonly quantity: number;
  readonly createdAt: string;
  readonly createdBy: string;
  /** Aggregate version (conditional write / projection order). */
  readonly version: number;
}

/** Domain event. The CloudEvent envelope is built in the outbox adapter. */
export interface ItemCreated {
  readonly type: 'ItemCreated';
  /** Major version of the event contract (`mfp.<slug>.ItemCreated.v1`). */
  readonly major: 1;
  readonly eventId: string;
  readonly aggregateId: string;
  readonly familyId: string;
  readonly occurredAt: string;
  readonly data: { readonly itemId: string; readonly name: string; readonly quantity: number; readonly version: number };
}

export type DomainEvent = ItemCreated;

export const NAME_MAX_LENGTH = 80;
export const QUANTITY_MAX = 1000;

export interface NewItem {
  readonly itemId: string;
  readonly eventId: string;
  readonly familyId: string;
  readonly name: string;
  readonly quantity?: number | undefined;
  readonly createdBy: string;
  readonly now: Date;
}

/** Pure rules: no I/O, no framework. */
export const newItem = (input: NewItem): { item: Item; events: ReadonlyArray<DomainEvent> } => {
  const name = input.name.trim();
  if (name.length === 0 || name.length > NAME_MAX_LENGTH) {
    throw new DomainError('invalid-item-name', `The item name must have 1 to ${NAME_MAX_LENGTH} characters.`);
  }
  const quantity = input.quantity ?? 1;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > QUANTITY_MAX) {
    throw new DomainError('invalid-item-quantity', `The quantity must be an integer from 1 to ${QUANTITY_MAX}.`);
  }
  const createdAt = input.now.toISOString();
  const item: Item = {
    itemId: input.itemId,
    familyId: input.familyId,
    name,
    quantity,
    createdAt,
    createdBy: input.createdBy,
    version: 1,
  };
  const event: ItemCreated = {
    type: 'ItemCreated',
    major: 1,
    eventId: input.eventId,
    aggregateId: item.itemId,
    familyId: item.familyId,
    occurredAt: createdAt,
    data: { itemId: item.itemId, name: item.name, quantity: item.quantity, version: item.version },
  };
  return { item, events: [event] };
};
