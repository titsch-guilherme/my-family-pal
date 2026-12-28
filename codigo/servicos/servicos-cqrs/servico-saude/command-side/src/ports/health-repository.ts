import type { ActorOrigin, IdempotencyRecord } from '@mfp/service-kit';
import type { DocKind, DocMap, FamilyDirectory } from '../domain/model.ts';
import type { Change } from '../domain/work.ts';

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

export interface Commit {
  readonly familyId: string;
  readonly change: Change;
  readonly meta: EventMetadata;
  /**
   * Written in the SAME transaction as the documents and the outbox (ADR-0019/0020). Absent only in the leading batches
   * of a command too big for one transaction: the last batch carries the events and the idempotency record.
   */
  readonly idempotency: IdempotencyRecord | undefined;
}

/** Limits of one DynamoDB `TransactWriteItems`: 100 items and 4 MB in total. */
export const MAX_TRANSACTION_ITEMS = 100;
export const MAX_TRANSACTION_BYTES = 4 * 1024 * 1024;
/** Room kept for the attributes the adapter adds to each item (keys, entity, envelope of an outbox event). */
const ITEM_OVERHEAD_BYTES = 1024;

const bytes = (value: unknown): number => new TextEncoder().encode(JSON.stringify(value)).length + ITEM_OVERHEAD_BYTES;

/** Items and estimated size of a commit, as one transaction would write them (documents + outbox + idempotency). */
export const transactionSize = (commit: Pick<Commit, 'change' | 'idempotency'>): { items: number; bytes: number } => {
  const { change, idempotency } = commit;
  const items = change.puts.length + change.deletes.length + change.events.length + (idempotency ? 1 : 0);
  const total =
    change.puts.reduce((sum, doc) => sum + bytes(doc), 0) +
    change.deletes.reduce((sum, ref) => sum + bytes(ref), 0) +
    change.events.reduce((sum, event) => sum + bytes(event), 0) +
    (idempotency ? bytes(idempotency) : 0);
  return { items, bytes: total };
};

/** A commit beyond the limits of one transaction (the application splits big commands before getting here). */
export class TransactionTooLargeError extends Error {
  constructor(items: number, size: number) {
    super(`Transaction too large: ${items} items, ${size} bytes (limits ${MAX_TRANSACTION_ITEMS} items, ${MAX_TRANSACTION_BYTES} bytes).`);
    this.name = 'TransactionTooLargeError';
  }
}

/** @throws TransactionTooLargeError when the commit does not fit in one transaction. */
export const assertFitsOneTransaction = (commit: Pick<Commit, 'change' | 'idempotency'>): void => {
  const size = transactionSize(commit);
  if (size.items > MAX_TRANSACTION_ITEMS || size.bytes > MAX_TRANSACTION_BYTES) throw new TransactionTooLargeError(size.items, size.bytes);
};

/**
 * Output port of the command side over the `-write` table. Every read requires the family (ADR-0020); `list` of a
 * member's documents filters by the owner (`null`: documents of the whole family, the custom exercises).
 */
export interface HealthRepository {
  get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined>;
  list<K extends DocKind>(familyId: string, kind: K, memberId?: string | null): Promise<DocMap[K][]>;
  /**
   * @throws DuplicateRequestError if the Idempotency-Key was written by another request.
   * @throws ConcurrentUpdateError if a document changed since it was read.
   */
  commit(commit: Commit): Promise<void>;
}

/**
 * Members of the family as known by this service: the projection of the identity events kept by the query side's
 * projector (`FAMILY#<id>`/`DIRECTORY` in the `-read` table). The final authorization uses it, not the token claims
 * (05-seguranca-e-autenticacao, "Claims de família e papel").
 */
export interface MemberDirectory {
  get(familyId: string): Promise<FamilyDirectory | undefined>;
}

/** A document changed between read and commit; the use case reads again and retries. */
export class ConcurrentUpdateError extends Error {
  constructor() {
    super('Concurrent update of a health document.');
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
