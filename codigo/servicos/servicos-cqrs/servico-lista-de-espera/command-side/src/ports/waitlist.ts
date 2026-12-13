import type { ActorType } from '@mfp/service-kit';
import type { DomainEvent, WaitlistEntry } from '../domain/waitlist-entry.ts';

export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  next(): string;
}

export interface EventMetadata {
  readonly correlationId: string;
  readonly traceparent?: string;
  readonly causationId?: string;
  readonly actorType: ActorType;
}

export type TokenKind = 'confirm' | 'leave';

export interface EntryCommit {
  readonly entry: WaitlistEntry;
  /** Version the stored entry must have (`null`: the entry must not exist yet). */
  readonly expectedVersion: number | null;
  /** Confirmation token hash replaced by this commit (its lookup item is deleted). */
  readonly replacedConfirmTokenHash?: string;
  readonly events: ReadonlyArray<DomainEvent>;
  readonly meta: EventMetadata;
}

export interface EntryRemoval {
  readonly entry: WaitlistEntry;
  readonly events: ReadonlyArray<DomainEvent>;
  readonly meta: EventMetadata;
}

/**
 * The write table of the service (ADR-0020): the entry, its lookups by email hash and by token hash, and the outbox,
 * always written together. Lookups of an entry that no longer exists return `undefined`.
 */
export interface WaitlistRepository {
  findById(entryId: string): Promise<WaitlistEntry | undefined>;
  findByEmailHash(emailHash: string): Promise<WaitlistEntry | undefined>;
  findByTokenHash(tokenHash: string): Promise<{ readonly entry: WaitlistEntry; readonly kind: TokenKind } | undefined>;
  /** Writes the entry and its lookups; throws `ConcurrentChangeError` when `expectedVersion` does not match. */
  save(commit: EntryCommit): Promise<void>;
  /** Deletes the entry and every lookup that points to it; idempotent. */
  remove(removal: EntryRemoval): Promise<void>;
}

export class ConcurrentChangeError extends Error {
  constructor() {
    super('The waitlist entry changed concurrently.');
    this.name = 'ConcurrentChangeError';
  }
}

/** Keys of the environment secret (ADR-0037 §3): email hash, link tokens derived from a nonce, token hash. */
export interface TokenKeys {
  hashEmail(normalizedEmail: string): string;
  nonce(): string;
  confirmToken(entryId: string, nonce: string): string;
  leaveToken(entryId: string, nonce: string): string;
  hashToken(token: string): string;
  /** Keyed hash of the caller's network address, so the request counters never store the address itself. */
  hashSource(address: string): string;
}

/**
 * Fixed-window request counter per caller (ADR-0037 §6, until a WAF rule at the edge does it): adds one hit to the
 * window of `key` that starts at `windowStart` and returns the hits counted in that window so far.
 */
export interface RequestCounter {
  hit(key: string, windowStart: Date, windowMs: number): Promise<number>;
}

export interface OutgoingEmail {
  readonly to: string;
  readonly subject: string;
  readonly text: string;
  readonly html: string;
  /** RFC 8058 one-click unsubscribe (List-Unsubscribe and List-Unsubscribe-Post headers). */
  readonly unsubscribeUrl: string;
}

export interface Mailer {
  send(email: OutgoingEmail): Promise<void>;
}

