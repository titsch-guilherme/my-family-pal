import type { IdempotencyRecord } from '@mfp/service-kit';
import type { DocKind, DocMap, FamilyDirectory } from '../domain/model.ts';
import type { Change } from '../domain/work.ts';

/** Correlation data that goes with the events of a command. */
export interface EventMetadata {
  readonly correlationId: string;
  readonly traceparent: string;
  readonly causationId: string;
  readonly actorType: 'user' | 'assistant' | 'admin' | 'system';
}

export interface Commit {
  readonly familyId: string;
  readonly change: Change;
  readonly meta: EventMetadata;
  /** Written in the SAME transaction as the documents and the outbox (ADR-0019/0020). */
  readonly idempotency: IdempotencyRecord;
}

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
