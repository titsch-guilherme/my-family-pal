import type { IdempotencyRecord } from '@mfp/service-kit';
import type { BaseItem, HistoryEntry, StoredBaseItem } from '../domain/base-catalog.ts';
import type { DomainEvent } from '../domain/events.ts';
import type { EventMetadata } from './write-store.ts';

export interface BaseItemWrite {
  readonly before: StoredBaseItem;
  readonly item: BaseItem;
  readonly entry: HistoryEntry;
  readonly event: DomainEvent;
  readonly meta: EventMetadata;
  readonly idempotency?: IdempotencyRecord;
}

/** The base catalog as the operators change it (RF-BKO-CATBASE-*). Nothing is ever deleted. */
export interface BaseCatalogStore {
  find(foodId: string): Promise<StoredBaseItem | undefined>;
  /** Item a barcode belongs to, active or not: a code is unique in the catalog (RN-BKO-CATBASE-003). */
  ownerOf(barcode: string): Promise<string | undefined>;
  /**
   * Writes the item's new version, its history, its barcode, the event and the idempotency record in one transaction.
   * @throws DuplicateRequestError if the Idempotency-Key was written by another request.
   * @throws ConcurrentUpdateError if the item or the barcode changed since they were read.
   */
  write(change: BaseItemWrite): Promise<void>;
}
