import type { StoredBatch, StoredLine } from '../domain/catalog-batch.ts';

export interface CatalogBatches {
  /** Newest first, from `before` on (exclusive). */
  list(options: { readonly before?: string | undefined; readonly limit: number }): Promise<ReadonlyArray<StoredBatch>>;
  get(batchId: string): Promise<StoredBatch | undefined>;
  /** Lines from the position `from` on, with one of the results. `next`: where the following page starts. */
  lines(batchId: string, options: { readonly from: number; readonly limit: number; readonly results: ReadonlyArray<StoredLine['result']> | undefined }): Promise<{ readonly lines: ReadonlyArray<StoredLine>; readonly next: number | undefined }>;
}

/** Address of a report, good for a few minutes. */
export interface BatchReports {
  address(batchId: string, stage: 'preview' | 'result', fileName: string): Promise<{ readonly url: string; readonly expiresAt: Date }>;
}
