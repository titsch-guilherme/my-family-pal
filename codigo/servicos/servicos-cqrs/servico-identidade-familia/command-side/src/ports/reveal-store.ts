import type { IdempotencyRecord } from '@mfp/service-kit';
import type { DomainEvent } from '../domain/events.ts';
import type { Reveal } from '../domain/reveal.ts';
import type { EventMetadata } from './identity-repository.ts';

export interface RevealCommit {
  readonly reveal: Reveal;
  readonly event: DomainEvent<'SensitiveDataRevealed'>;
  readonly meta: EventMetadata;
  readonly idempotency: IdempotencyRecord;
}

export interface RevealStore {
  /**
   * The reveal, its event and the idempotency record in one transaction. It replaces the reveal the operator had of the
   * same member.
   * @throws DuplicateRequestError if the Idempotency-Key was written by another request.
   */
  save(commit: RevealCommit): Promise<void>;
}
