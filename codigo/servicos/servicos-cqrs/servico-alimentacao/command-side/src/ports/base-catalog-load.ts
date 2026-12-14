/** What the load of the base catalog (ADR-0074 item 3) knows of each stored item, to write only what changed. */
export interface StoredBaseItem {
  readonly foodId: string;
  readonly itemHash: string | undefined;
  /** `carga` (the load), `backoffice` (an operator's correction) or `seed` (the synthetic local catalog). */
  readonly origin: string;
  readonly active: boolean;
  readonly barcode: string | null;
}

/** Base catalog partition `CATALOG#base` of the write table, as the load sees it. */
export interface BaseCatalogLoadStore {
  appliedVersion(): Promise<string | undefined>;
  listStored(): Promise<StoredBaseItem[]>;
  /** Writes the item as the load's version (origin `carga`), unless the stored one became `backoffice` meanwhile. */
  put(item: Readonly<Record<string, unknown>> & { readonly foodId: string; readonly barcode: string | null }, itemHash: string, version: string): Promise<'written' | 'backoffice'>;
  deactivate(foodId: string, version: string): Promise<void>;
  putBarcode(barcode: string, foodId: string): Promise<void>;
  setAppliedVersion(version: string, report: Readonly<Record<string, unknown>>): Promise<void>;
}
