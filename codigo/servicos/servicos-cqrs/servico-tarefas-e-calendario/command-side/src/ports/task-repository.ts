import type { DocKind, DocMap, FamilyDirectory, TaskReader } from '@mfp/servico-tarefas-e-calendario-shared';
import type { IdempotencyRecord } from '@mfp/service-kit';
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
  /** Written in the SAME transaction as the documents and the outbox (ADR-0019, ADR-0020); absent when nobody asked for it. */
  readonly idempotency?: IdempotencyRecord;
}

/** Output port of the command side over the `-write` table (consistent reads). */
export interface TaskRepository extends TaskReader {
  get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined>;
  /**
   * @throws DuplicateRequestError if the Idempotency-Key was written by another request.
   * @throws ConcurrentUpdateError if a document changed since it was read.
   */
  commit(commit: Commit): Promise<void>;
}

/** Members of the family as known by this service: the projection kept by the query side (ADR-0086, item 3). */
export interface MemberDirectory {
  get(familyId: string): Promise<FamilyDirectory | undefined>;
}

/** A document changed between read and commit; the use case reads again and retries. */
export class ConcurrentUpdateError extends Error {
  constructor() {
    super('Concurrent update of a task document.');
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
