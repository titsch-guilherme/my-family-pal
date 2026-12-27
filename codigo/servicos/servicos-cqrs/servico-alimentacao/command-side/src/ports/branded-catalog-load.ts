import type { StoredBaseItem } from './base-catalog-load.ts';

export type BrandedItem = Readonly<Record<string, unknown>> & { readonly foodId: string };
export interface HashedItem { readonly item: BrandedItem; readonly itemHash: string }

/** The table of the branded products (ADR-0074 item 6) as the load sees it: 100 shards, applied one by one. */
export interface BrandedCatalogLoadStore {
  /** Version applied last to the shard. */
  appliedVersion(shard: string): Promise<string | undefined>;
  listStored(shard: string): Promise<Omit<StoredBaseItem, 'barcode'>[]>;
  /** Writes items the shard does not have yet: nobody can have corrected them, so they go in batches. */
  create(items: ReadonlyArray<HashedItem>, version: string): Promise<void>;
  /** Replaces an item, unless an operator corrected it meanwhile. */
  replace(item: HashedItem, version: string): Promise<'written' | 'backoffice'>;
  deactivate(foodId: string, version: string): Promise<void>;
  setAppliedVersion(shard: string, version: string, report: Readonly<Record<string, number>>): Promise<void>;
}
