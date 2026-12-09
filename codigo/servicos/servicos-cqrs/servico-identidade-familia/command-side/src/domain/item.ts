import { DomainError } from '@mfp/service-kit/errors';

/** Agregado de exemplo. Estado atual é a fonte da verdade (ADR-0020); eventos saem pelo outbox. */
export interface Item {
  readonly itemId: string;
  readonly familyId: string;
  readonly name: string;
  readonly quantity: number;
  readonly createdAt: string;
  readonly createdBy: string;
  /** Versão do agregado (escrita condicional / ordem das projeções). */
  readonly version: number;
}

/** Evento de domínio. O envelope CloudEvent é montado no adaptador de outbox. */
export interface ItemCreated {
  readonly type: 'ItemCreated';
  /** Major do contrato do evento (`mfp.<slug>.ItemCreated.v1`). */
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

/** Regras puras: sem I/O, sem framework. */
export const newItem = (input: NewItem): { item: Item; events: ReadonlyArray<DomainEvent> } => {
  const name = input.name.trim();
  if (name.length === 0 || name.length > NAME_MAX_LENGTH) {
    throw new DomainError('invalid-item-name', `O nome do item deve ter de 1 a ${NAME_MAX_LENGTH} caracteres.`);
  }
  const quantity = input.quantity ?? 1;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > QUANTITY_MAX) {
    throw new DomainError('invalid-item-quantity', `A quantidade deve ser um inteiro de 1 a ${QUANTITY_MAX}.`);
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
