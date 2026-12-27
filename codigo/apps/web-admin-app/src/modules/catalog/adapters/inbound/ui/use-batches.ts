import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { useCatalogDependencies } from '../../../di/catalog-dependencies.tsx';
import { isMoving, type LineFilter } from '../../../domain/catalog-batch.ts';
import { CATALOG_KEY, ON_DEMAND, saveFile, useRefresh } from './use-base-catalog.ts';

const BATCHES_KEY = 'catalog-batches';
/** While the service works on the batch. Each look is an event of the audit trail, so not faster than this. */
const LOOK_AGAIN_MS = 5000;

export function useBatches(cursor: string | undefined) {
  const { batches } = useCatalogDependencies();
  return useQuery({ queryKey: [BATCHES_KEY, 'list', cursor], queryFn: ({ signal }) => batches.list({ cursor, signal }), placeholderData: keepPreviousData, ...ON_DEMAND });
}

export function useBatch(batchId: string, lines: LineFilter, cursor: string | undefined) {
  const { batches } = useCatalogDependencies();
  return useQuery({
    queryKey: [BATCHES_KEY, 'batch', batchId, lines, cursor],
    queryFn: ({ signal }) => batches.get(batchId, { lines, cursor, signal }),
    // Of the same batch only: the lines of another one are never on the screen.
    placeholderData: (previous, query) => (query?.queryKey[2] === batchId ? previous : undefined),
    refetchInterval: ({ state }) => (state.data && isMoving(state.data.batch) ? LOOK_AGAIN_MS : false),
    ...ON_DEMAND,
  });
}

export function useSendBatch() {
  const { sendBatch } = useCatalogDependencies();
  return useMutation({ mutationFn: ({ file, reason }: { readonly file: File; readonly reason: string }) => sendBatch(file, reason), onSettled: useRefresh(BATCHES_KEY) });
}

export function useApplyBatch() {
  const { batches } = useCatalogDependencies();
  return useMutation({ mutationFn: ({ batchId, reason }: { readonly batchId: string; readonly reason: string }) => batches.apply(batchId, reason), onSettled: useRefresh(BATCHES_KEY) });
}

export function useUndoBatch() {
  const { batches } = useCatalogDependencies();
  return useMutation({ mutationFn: ({ batchId, reason }: { readonly batchId: string; readonly reason: string }) => batches.undo(batchId, reason), onSettled: useRefresh(BATCHES_KEY) });
}

/** The address of a report lasts minutes: each download asks for a new one. */
export function useBatchReport() {
  const { batches } = useCatalogDependencies();
  return useMutation({
    mutationFn: async (batchId: string) => {
      const { report } = (await batches.get(batchId)).batch;
      if (!report) throw new Error('batch without report');
      return report;
    },
    onSuccess: saveFile,
  });
}

/** An applied batch changed the items on the other screen. */
export const useRefreshItems = () => useRefresh(CATALOG_KEY, 'base-catalog-size');
