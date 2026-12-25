// Local-only adapters of the catalog module (ADR-0067): the Vite dev server and the tests load this file; `vite build`
// resolves it to `local-adapters.release.ts`, so the fakes never reach a published bundle.
import { useFlag } from '@mfp/web-config/react';
import { createFakeBaseCatalog, createFakeSuggestionQueue } from '../adapters/outbound/fake-base-catalog.ts';
import { createFakeCatalogBatches } from '../adapters/outbound/fake-catalog-batches.ts';
import type { BaseCatalog } from '../domain/base-catalog.ts';
import type { CatalogBatches } from '../domain/catalog-batch.ts';
import type { SuggestionQueue } from '../domain/food-suggestions.ts';

export interface LocalAdapters {
  catalog(): BaseCatalog;
  suggestions(): SuggestionQueue;
  batches(): CatalogBatches;
}
const ADAPTERS: LocalAdapters = { catalog: createFakeBaseCatalog, suggestions: createFakeSuggestionQueue, batches: createFakeCatalogBatches };

export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? ADAPTERS : undefined);
