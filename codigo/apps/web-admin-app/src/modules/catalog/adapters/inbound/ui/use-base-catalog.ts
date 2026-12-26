import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCatalogDependencies } from '../../../di/catalog-dependencies.tsx';
import type { CatalogFilter, ItemRevision } from '../../../domain/base-catalog.ts';

export const CATALOG_KEY = 'base-catalog';
const SUGGESTIONS_KEY = 'food-suggestions';
// Each read is an event of the audit trail: only the operator starts one.
export const ON_DEMAND = { refetchOnWindowFocus: false, refetchOnReconnect: false } as const;

/** Each page says the term it answers: the last one stays on the screen while the next loads. */
export function useCatalogSearch(filter: CatalogFilter, cursor: string | undefined) {
  const { catalog } = useCatalogDependencies();
  return useQuery({
    queryKey: [CATALOG_KEY, 'search', filter, cursor],
    queryFn: async ({ signal }) => ({ ...(await catalog.search(filter, { cursor, signal })), term: filter.term }),
    placeholderData: keepPreviousData,
    ...ON_DEMAND,
  });
}

/** Items of the whole catalog. */
export function useCatalogSize() {
  const { catalog } = useCatalogDependencies();
  return useQuery({ queryKey: ['base-catalog-size'], queryFn: ({ signal }) => catalog.search({}, { signal, limit: 1 }), select: ({ total }) => total, staleTime: Infinity, ...ON_DEMAND });
}

export function useCatalogItem(itemId: string | undefined) {
  const { catalog } = useCatalogDependencies();
  return useQuery({ queryKey: [CATALOG_KEY, 'item', itemId], queryFn: ({ signal }) => catalog.get(itemId ?? '', { signal }), enabled: itemId !== undefined, ...ON_DEMAND });
}

/** The page asks for it: nothing else on the screen changes. */
export const saveFile = ({ url, fileName }: { readonly url: string; readonly fileName: string }): void => {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noreferrer';
  link.click();
};

/** After a change, and after a refusal too: it says that what is on the screen is old. */
export function useRefresh(...keys: readonly string[]) {
  const queries = useQueryClient();
  return () => Promise.all(keys.map((key) => queries.invalidateQueries({ queryKey: [key] })));
}

export function useReviseItem() {
  const { revise } = useCatalogDependencies();
  return useMutation({ mutationFn: (revision: ItemRevision) => revise(revision), onSettled: useRefresh(CATALOG_KEY) });
}

export function useExportItems() {
  const { catalog } = useCatalogDependencies();
  return useMutation({
    mutationFn: (filter: CatalogFilter) => catalog.export(filter),
    onSuccess: saveFile,
  });
}

export function useSuggestions(cursor: string | undefined) {
  const { suggestions, canChange } = useCatalogDependencies();
  return useQuery({
    queryKey: [SUGGESTIONS_KEY, cursor],
    queryFn: ({ signal }) => suggestions.list({ cursor, signal }),
    enabled: canChange,
    placeholderData: keepPreviousData,
    ...ON_DEMAND,
  });
}

/** An approval makes an item. */
export function useReviewSuggestion() {
  const { review } = useCatalogDependencies();
  return useMutation({ mutationFn: review, onSettled: useRefresh(SUGGESTIONS_KEY, CATALOG_KEY, 'base-catalog-size') });
}
