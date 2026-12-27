// Module composition: the management API, or the local fakes with `dev.fakeAdapters`.
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpBaseCatalog, createHttpSuggestionQueue } from '../adapters/outbound/http-base-catalog.ts';
import { createHttpCatalogBatches } from '../adapters/outbound/http-catalog-batches.ts';
import { createReviseCatalog, type ReviseCatalog } from '../application/revise-catalog.ts';
import { createSendBatch, type SendBatch } from '../application/send-batch.ts';
import type { BaseCatalog } from '../domain/base-catalog.ts';
import type { CatalogBatches } from '../domain/catalog-batch.ts';
import type { SuggestionQueue } from '../domain/food-suggestions.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

export interface CatalogDependencies extends ReviseCatalog {
  readonly catalog: BaseCatalog;
  readonly suggestions: SuggestionQueue;
  readonly batches: CatalogBatches;
  readonly sendBatch: SendBatch;
  /** RN-BKO-CATBASE-001: the other operators only consult. */
  readonly canChange: boolean;
}

const Context = createContext<CatalogDependencies | null>(null);

export function CatalogDependenciesProvider({ canChange, children }: { readonly canChange: boolean; readonly children?: ReactNode }) {
  const http = useHttpClient('api');
  const local = useLocalAdapters();
  const ports = useMemo(() => {
    const catalog = local ? local.catalog() : createHttpBaseCatalog(http);
    const suggestions = local ? local.suggestions() : createHttpSuggestionQueue(http);
    const batches = local ? local.batches() : createHttpCatalogBatches(http);
    return { catalog, suggestions, batches, sendBatch: createSendBatch(batches), ...createReviseCatalog({ catalog, suggestions }) };
  }, [local, http]);
  const value = useMemo(() => ({ ...ports, canChange }), [ports, canChange]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useCatalogDependencies(): CatalogDependencies {
  const value = useContext(Context);
  if (!value) throw new Error('CatalogDependenciesProvider missing');
  return value;
}
