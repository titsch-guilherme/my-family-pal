import type { CatalogBatches } from '../domain/catalog-batch.ts';

/** The file goes first, then the batch that reads it; the answer is the id of the batch. */
export type SendBatch = (file: File, reason: string) => Promise<string>;

export const createSendBatch =
  (batches: CatalogBatches): SendBatch =>
  async (file, reason) =>
    batches.submit(await batches.upload(file), reason);
