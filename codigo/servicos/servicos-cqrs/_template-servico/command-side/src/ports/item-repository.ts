import type { IdempotencyRecord } from '@mfp/service-kit';
import type { DomainEvent, Item } from '../domain/item.ts';

/** Dados de correlação que acompanham os eventos produzidos por um command. */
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
   * Registro de idempotência a gravar NA MESMA transação do estado e do outbox (ADR-0019/0020).
   * Adaptadores cujo `IdempotencyStore` é `after-response` (memória) podem ignorá-lo.
   */
  readonly idempotency: IdempotencyRecord;
}

/** Porta de saída do command-side: persiste estado + outbox (+ idempotência) atomicamente. */
export interface ItemRepository {
  /**
   * @throws DuplicateRequestError se a Idempotency-Key já foi gravada por outra requisição.
   * @throws ConflictError se o item já existe.
   */
  create(commit: CreateItemCommit): Promise<void>;
}

export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  /** Identificador ordenável no tempo (ULID). */
  next(): string;
}
