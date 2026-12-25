// Release twin of `local-adapters.local.ts` (ADR-0067). Same exports, no simulated code.
import type { BaseCatalog } from '../domain/base-catalog.ts';
import type { SuggestionQueue } from '../domain/food-suggestions.ts';

export interface LocalAdapters {
  catalog(): BaseCatalog;
  suggestions(): SuggestionQueue;
}

export const useLocalAdapters = (): LocalAdapters | undefined => undefined;
