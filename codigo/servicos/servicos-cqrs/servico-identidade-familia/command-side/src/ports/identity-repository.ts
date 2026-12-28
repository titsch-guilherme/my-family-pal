import type { ActorOrigin, IdempotencyRecord } from '@mfp/service-kit';
import type { Change } from '../domain/draft.ts';
import type { Family, UserAccount } from '../domain/model.ts';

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

/** State a command read, kept to commit only the differences under optimistic concurrency. */
export interface Snapshot {
  readonly family: Family | undefined;
  readonly users: ReadonlyMap<string, UserAccount>;
  /** The family the actor leaves in the same command, read first (RF-IDF-CONVITE-013, cr01 IDF-006). */
  readonly leaving?: Family | undefined;
}

export interface Commit {
  readonly before: Snapshot;
  readonly change: Change;
  readonly meta: EventMetadata;
  /** Written in the SAME transaction as state and outbox (ADR-0019/0020); `after-response` stores ignore it. */
  readonly idempotency: IdempotencyRecord;
}

/** Where an invite lives, found by the hash of its token or by its id. */
export interface InviteLocation {
  readonly familyId: string;
  readonly inviteId: string;
}

/** Output port of the command side: reads the write model and commits state + outbox (+ idempotency) atomically. */
export interface IdentityRepository {
  getUser(userId: string): Promise<UserAccount | undefined>;
  getFamily(familyId: string): Promise<Family | undefined>;
  findInviteByTokenHash(tokenHash: string): Promise<InviteLocation | undefined>;
  findInviteById(inviteId: string): Promise<InviteLocation | undefined>;
  /** Open invites whose validity ended before `now`: what the expiry sweep turns into `expired` (RF-IDF-CONVITE-005). */
  listOverdueInvites(now: Date): Promise<InviteLocation[]>;
  /**
   * @throws DuplicateRequestError if the Idempotency-Key was written by another request.
   * @throws ConcurrentUpdateError if the family, a family in `change.otherFamilies` or an account changed since it was read.
   */
  commit(commit: Commit): Promise<void>;
}

/** The family or an account changed between read and commit; the use case reads again and retries. */
export class ConcurrentUpdateError extends Error {
  constructor() {
    super('Concurrent update of the family or of an account.');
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

/** Invite tokens: ≥ 128 bits of randomness; only the hash is stored (catalog, domain rules). */
/** Encrypts the invite token for storage (ADR-0041); `@mfp/service-kit/crypto` provides KMS and local adapters. */
export interface InviteTokenSealer {
  seal(token: string, context: { readonly familyId: string; readonly tokenHash: string }): Promise<string>;
  /** Opens a sealed token with the same context; only to rebuild a replayed link (cr01 IDF-005). */
  open(ciphertext: string, context: { readonly familyId: string; readonly tokenHash: string }): Promise<string>;
}

export interface InviteTokens {
  generate(): { readonly token: string; readonly tokenHash: string };
  hash(token: string): string;
}
