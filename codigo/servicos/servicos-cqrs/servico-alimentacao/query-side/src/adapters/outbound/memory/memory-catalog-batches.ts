import type { StoredBatch, StoredLine } from '../../../domain/catalog-batch.ts';
import type { BatchReports, CatalogBatches } from '../../../ports/catalog-batches.ts';

/** In-memory adapters: tests and local runs. */
export class MemoryCatalogBatches implements CatalogBatches {
  readonly #batches: ReadonlyArray<StoredBatch>;
  readonly #lines: Readonly<Record<string, ReadonlyArray<StoredLine>>>;

  constructor(batches: ReadonlyArray<StoredBatch> = [], lines: Readonly<Record<string, ReadonlyArray<StoredLine>>> = {}) {
    this.#batches = batches.toSorted((a, b) => (a.batchId < b.batchId ? 1 : -1));
    this.#lines = lines;
  }

  async list({ before, limit }: Parameters<CatalogBatches['list']>[0]): Promise<ReadonlyArray<StoredBatch>> {
    return this.#batches.filter(({ batchId }) => before === undefined || batchId < before).slice(0, limit);
  }

  async get(batchId: string): Promise<StoredBatch | undefined> {
    return this.#batches.find((batch) => batch.batchId === batchId);
  }

  async lines(batchId: string, { from, limit, results }: Parameters<CatalogBatches['lines']>[1]): ReturnType<CatalogBatches['lines']> {
    const found = (this.#lines[batchId] ?? []).map((line, index) => ({ line, index })).filter(({ line, index }) => index >= from && (!results || results.includes(line.result)));
    return { lines: found.slice(0, limit).map(({ line }) => line), next: found[limit]?.index };
  }
}

export class MemoryBatchReports implements BatchReports {
  async address(batchId: string, stage: 'preview' | 'result'): Promise<{ url: string; expiresAt: Date }> {
    return { url: `https://reports.local/${batchId}/${stage}.csv`, expiresAt: new Date(Date.now() + 5 * 60_000) };
  }
}
