// Release twin of `local-adapters.local.ts` (ADR-0067). Same exports, no simulated code.
import type { BaseCatalog } from '../domain/base-catalog.ts';
import type { CatalogBatches } from '../domain/catalog-batch.ts';
import type { SuggestionQueue } from '../domain/food-suggestions.ts';

export interface LocalAdapters {
  catalog(): BaseCatalog;
  suggestions(): SuggestionQueue;
  batches(): CatalogBatches;
}

export const useLocalAdapters = (): LocalAdapters | undefined => undefined;
