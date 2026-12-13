import type { IdempotencyRecord } from '@mfp/service-kit';
import type { DomainEvent, Item } from '../domain/item.ts';

/** Correlation data that goes with the events produced by a command. */
export interface EventMetadata {
  readonly correlationId: string;
  readonly traceparent: string;
  readonly causationId: string;
  readonly actorType: 'user' | 'assistant' | 'admin' | 'system';
}

export interface CreateItemCommit {
  readonly item: Item;
  readonly events: ReadonlyArray<DomainEvent>;
  readonly meta: EventMetadata;
  /**
   * Idempotency record to write IN THE SAME transaction as the state and the outbox (ADR-0019/0020).
   * Adapters whose `IdempotencyStore` is `after-response` (memory) may ignore it.
   */
  readonly idempotency: IdempotencyRecord;
}

/** Command-side outbound port: persists state + outbox (+ idempotency) atomically. */
export interface ItemRepository {
  /**
   * @throws DuplicateRequestError if the Idempotency-Key was already written by another request.
   * @throws ConflictError if the item already exists.
   */
  create(commit: CreateItemCommit): Promise<void>;
}

export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  /** Time-sortable identifier (ULID). */
  next(): string;
}
