import type { IdempotencyRecord } from '@mfp/service-kit';
import type { PreviewedLine } from '../domain/catalog-batch.ts';
import type { BaseItem, HistoryEntry, StoredBaseItem } from '../domain/base-catalog.ts';
import type { Settlement } from '../domain/food-suggestion.ts';
import type { DomainEvent } from '../domain/events.ts';
import type { EventMetadata } from './write-store.ts';

export interface BaseItemWrite {
  /** `undefined` when the write creates the item. */
  readonly before: StoredBaseItem | undefined;
  readonly item: BaseItem;
  readonly entry: HistoryEntry;
  readonly event: DomainEvent;
  readonly meta: EventMetadata;
  readonly idempotency?: IdempotencyRecord;
  /** The suggestion the item comes from, which leaves the queue with it. */
  readonly suggestion?: Settlement | undefined;
  /** The line of a batch that asked for it, already with its result: a line is applied once, whoever repeats it. */
  readonly line?: { readonly batchId: string; readonly index: number; readonly settled: PreviewedLine } | undefined;
}

/** The base catalog as the operators change it (RF-BKO-CATBASE-*). Nothing is ever deleted. */
export interface BaseCatalogStore {
  find(foodId: string): Promise<StoredBaseItem | undefined>;
  /** Item a barcode belongs to, active or not: a code is unique in the catalog (RN-BKO-CATBASE-003). */
  ownerOf(barcode: string): Promise<string | undefined>;
  /**
   * Writes the item's new version, its history, its barcode, the event and the idempotency record in one transaction.
   * @throws DuplicateRequestError if the Idempotency-Key was written by another request.
   * @throws ConcurrentUpdateError if the item, the barcode, the line or the suggestion changed since they were read.
   */
  write(change: BaseItemWrite): Promise<void>;
  findMany(foodIds: ReadonlyArray<string>): Promise<ReadonlyMap<string, StoredBaseItem>>;
  /** Item of each barcode that has one. */
  ownersOf(barcodes: ReadonlyArray<string>): Promise<ReadonlyMap<string, string>>;
  /** Item of each name and brand in the catalog (`nameKey`), as it was a few minutes ago at most: it only backs a warning. */
  names(): Promise<ReadonlyMap<string, string>>;
  /** Every item, active or not. */
  all(): Promise<ReadonlyArray<BaseItem>>;
  /** The entries of the history that exist, by `foodId`. */
  entries(keys: ReadonlyArray<Pick<HistoryEntry, 'foodId' | 'version'>>): Promise<ReadonlyMap<string, HistoryEntry>>;
}
