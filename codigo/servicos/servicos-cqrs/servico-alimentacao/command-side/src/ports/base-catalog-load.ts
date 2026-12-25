/** The base catalogs of the service, each in its own partition: foods and recipes (ADR-0074 item 8). */
export type BaseItemKey = 'foodId' | 'recipeId';

/** What the load of a base catalog (ADR-0074 item 3) knows of each stored item, to write only what changed. */
export interface StoredBaseItem {
  readonly itemId: string;
  readonly itemHash: string | undefined;
  /** `carga` (the load), `backoffice` (an operator's correction) or `seed` (the synthetic local catalog). */
  readonly origin: string;
  readonly active: boolean;
  readonly barcode: string | null;
}

/** One base catalog partition of the write table (`CATALOG#base` or `CATALOG#recipes-base`), as the load sees it. */
export interface BaseCatalogLoadStore {
  appliedVersion(): Promise<string | undefined>;
  listStored(): Promise<StoredBaseItem[]>;
  /** Writes the item as the load's version (origin `carga`), unless the stored one became `backoffice` meanwhile. */
  put(itemId: string, item: Readonly<Record<string, unknown>>, itemHash: string, version: string): Promise<'written' | 'backoffice'>;
  deactivate(itemId: string, version: string): Promise<void>;
  putBarcode(barcode: string, itemId: string): Promise<void>;
  setAppliedVersion(version: string, report: Readonly<Record<string, unknown>>): Promise<void>;
}
