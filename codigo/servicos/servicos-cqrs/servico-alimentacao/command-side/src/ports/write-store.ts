import type { ActorOrigin, IdempotencyRecord } from '@mfp/service-kit';
import type { DomainEvent, RecordKind } from '../domain/events.ts';

/** Correlation data that goes with the events of a command. */
export interface EventMetadata {
  readonly correlationId: string;
  readonly traceparent: string;
  readonly causationId: string;
  readonly actorType: 'user' | 'assistant' | 'admin' | 'system';
  /** Account of the person who did it, or for whom the assistant did. */
  readonly actorId?: string | undefined;
  readonly origin?: ActorOrigin | undefined;
}

/** A record of the write model: one aggregate (`FAMILY#<familyId>` / `<KIND>#<id>`) with its version. */
export interface StoredRecord<T = unknown> {
  readonly familyId: string;
  readonly kind: RecordKind;
  readonly id: string;
  readonly version: number;
  readonly data: T;
}

export interface Put {
  readonly record: StoredRecord;
  /** Version read before the change; `0` means the record must not exist yet (optimistic concurrency). */
  readonly expectedVersion: number;
}

export interface Delete {
  readonly familyId: string;
  readonly kind: RecordKind;
  readonly id: string;
  readonly expectedVersion: number;
}

export interface Commit {
  readonly puts: ReadonlyArray<Put>;
  readonly deletes: ReadonlyArray<Delete>;
  readonly events: ReadonlyArray<DomainEvent>;
  readonly meta: EventMetadata;
  /**
   * Written in the SAME transaction as state and outbox (ADR-0019/0020); `after-response` stores ignore it. Absent only
   * in the follow-up commits of a command that did not fit in one transaction (DEC-338): the command's own commit
   * carries it.
   */
  readonly idempotency?: IdempotencyRecord;
}

/**
 * Output port of the command side: reads the write model and commits state + outbox (+ idempotency) atomically.
 * One store for every capability of the service (foods, recipes, targets, diary, restrictions, menus).
 */
export interface WriteStore {
  get<T>(familyId: string, kind: RecordKind, id: string): Promise<StoredRecord<T> | undefined>;
  /** Records of a kind; with `idPrefix`, only the ids that start with it (a member's day, a member's favorites). */
  list<T>(familyId: string, kind: RecordKind, idPrefix?: string): Promise<ReadonlyArray<StoredRecord<T>>>;
  /**
   * @throws DuplicateRequestError if the Idempotency-Key was written by another request.
   * @throws ConcurrentUpdateError if a record changed since it was read.
   */
  commit(commit: Commit): Promise<void>;
}

/** Read-only reference data the operators keep (base food catalog, RN-ALI-ALIMENTO-001). */
export interface BaseCatalog<T> {
  get(foodId: string): Promise<T | undefined>;
}

/** The recipes of the app (base recipe catalog, RN-ALI-RECEITA-011), read only like the foods. */
export interface BaseRecipes<T> {
  get(recipeId: string): Promise<T | undefined>;
}

/** A record changed between read and commit; the use case reads again and retries. */
export class ConcurrentUpdateError extends Error {
  constructor() {
    super('Concurrent update of a nutrition record.');
    this.name = 'ConcurrentUpdateError';
  }
}

export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  /** Time-ordered id (ULID). */
  next(): string;
}
