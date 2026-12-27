// The base catalog as the operators see it (RF-BKO-CATBASE-001, -005, -008).

export type Origin = 'usda' | 'open-food-facts' | 'reviewed-suggestion' | 'team';
export type ItemStatus = 'active' | 'inactive';
export type FoodState = 'solid' | 'liquid';
export type Channel = 'web' | 'api' | 'mcp' | 'system';

/** For 100 g, or 100 ml of a liquid. */
export interface Macros {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
}
export type Macro = keyof Macros;
export const MACROS: readonly Macro[] = ['kcal', 'proteinG', 'carbsG', 'fatG'];

export interface ItemSummary {
  readonly id: string;
  readonly name: string;
  readonly barcode: string | null;
  readonly category: string;
  readonly origin: Origin;
  readonly status: ItemStatus;
  readonly verified: boolean;
  readonly kcalPer100: number | null;
  readonly state: FoodState;
}

export interface Measure {
  readonly kind: string;
  readonly name: string | null;
  /** In g, or ml of a liquid. */
  readonly amount: number;
}

export interface CatalogItem {
  readonly id: string;
  readonly name: string;
  readonly brand: string | null;
  readonly barcode: string | null;
  readonly origin: Origin;
  readonly status: ItemStatus;
  readonly verified: boolean;
  readonly version: number;
  readonly updatedAt: Date | null;
  readonly state: FoodState;
  readonly values: Macros;
  readonly measures: readonly Measure[];
}

/** A field with the name the management contract gives it, such as `values.proteinG`. */
export interface FieldChange {
  readonly field: string;
  readonly before: unknown;
  readonly after: unknown;
}

export interface HistoryEntry {
  readonly version: number;
  readonly at: Date;
  readonly by: string;
  readonly channel: Channel;
  readonly batchId: string | null;
  readonly reason: string | null;
  readonly changes: readonly FieldChange[];
}

export interface ItemRecord {
  readonly item: CatalogItem;
  /** Newest first. */
  readonly history: readonly HistoryEntry[];
}

/** What is left out does not filter. */
export interface CatalogFilter {
  readonly term?: string;
  readonly status?: ItemStatus;
  readonly verified?: boolean;
  readonly origin?: Origin;
}
/** RF-BKO-CATBASE-001 C02. */
export const PAGE_SIZE = 50;

export interface CatalogPage {
  readonly items: readonly ItemSummary[];
  readonly total: number;
  readonly nextCursor: string | null;
}

/** Only what changes. */
export interface ItemChanges {
  readonly name?: string;
  readonly brand?: string | null;
  readonly values?: Macros;
  readonly status?: ItemStatus;
}

export interface ItemRevision {
  readonly itemId: string;
  /** The version the operator was looking at. */
  readonly version: number;
  readonly changes: ItemChanges;
  readonly labelChecked: boolean;
  readonly reason: string;
}

export interface ExportedFile {
  readonly items: number;
  readonly url: string;
  readonly fileName: string;
}

/** `outcome-unknown`: the API may have made the change, but its answer never came. */
export type CatalogRefusalReason = 'version-conflict' | 'invalid-values' | 'duplicate-barcode' | 'role-not-allowed' | 'not-done' | 'outcome-unknown';

export class CatalogRefusal extends Error {
  readonly reason: CatalogRefusalReason;

  constructor(reason: CatalogRefusalReason, options?: { readonly cause?: unknown }) {
    super(`catalog change refused: ${reason}`, options);
    this.name = 'CatalogRefusal';
    this.reason = reason;
  }
}

export interface ReadOptions {
  readonly signal?: AbortSignal | undefined;
}

/** Port: the base catalog of the environment. Changes reject with `CatalogRefusal`. */
export interface BaseCatalog {
  search(filter: CatalogFilter, options?: ReadOptions & { readonly cursor?: string | undefined; readonly limit?: number }): Promise<CatalogPage>;
  get(itemId: string, options?: ReadOptions): Promise<ItemRecord>;
  /** Answers the id the second step needs (RN-BKO-MCP-004). */
  prepareRevision(revision: ItemRevision): Promise<string>;
  revise(revision: ItemRevision, confirmationId: string): Promise<{ readonly version: number }>;
  /** The whole result of the search, in the format of a batch file. */
  export(filter: CatalogFilter): Promise<ExportedFile>;
}
