import type { HistoryEntry, ListedBaseFood, ManagedBaseFood } from '../domain/base-catalog.ts';

export interface HistoryPage {
  readonly limit: number;
  /** Only the versions below this one. */
  readonly before?: number | undefined;
}

/** The base catalog as the operators see it: every item, active or not, always as the last change left it. */
export interface ManagedBaseCatalog {
  /** The whole catalog, for the filters and the totals. */
  list(): Promise<ReadonlyArray<ListedBaseFood>>;
  get(foodId: string): Promise<ManagedBaseFood | undefined>;
  /** Newest first. The load is not in it: it only keeps when it last wrote the item. */
  history(foodId: string, page: HistoryPage): Promise<ReadonlyArray<HistoryEntry>>;
}
