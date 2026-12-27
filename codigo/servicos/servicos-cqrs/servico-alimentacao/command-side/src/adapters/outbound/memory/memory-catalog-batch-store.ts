import type { CloudEvent } from '@mfp/contracts';
import type { CatalogBatch } from '../../../domain/catalog-batch.ts';
import type { BatchFiles, BatchQueue, BatchStep, BatchUpload, CatalogBatchStore, IndexedLine, ReportStage } from '../../../ports/catalog-batches.ts';
import { ConcurrentUpdateError } from '../../../ports/write-store.ts';
import { toCloudEvent } from '../outbox/cloud-event.ts';

/** In-memory adapters of the batches: tests and local runs, with the version checks of the table. */
export class MemoryCatalogBatchStore implements CatalogBatchStore {
  readonly batches = new Map<string, CatalogBatch>();
  readonly outbox: CloudEvent[] = [];
  readonly #uploads = new Map<string, BatchUpload>();
  readonly #lines = new Map<string, Map<number, IndexedLine>>();

  async saveUpload(upload: BatchUpload): Promise<void> {
    this.#uploads.set(upload.uploadId, upload);
  }

  async findUpload(uploadId: string): Promise<BatchUpload | undefined> {
    return this.#uploads.get(uploadId);
  }

  async nextId(): Promise<string> {
    return `L-${String(this.batches.size + 1).padStart(4, '0')}`;
  }

  async find(batchId: string): Promise<CatalogBatch | undefined> {
    return this.batches.get(batchId);
  }

  async create(batch: CatalogBatch): Promise<void> {
    this.batches.set(batch.batchId, batch);
  }

  async save(batch: CatalogBatch, { event, meta }: Parameters<CatalogBatchStore['save']>[1] = {}): Promise<CatalogBatch> {
    if (this.batches.get(batch.batchId)?.revision !== batch.revision) throw new ConcurrentUpdateError();
    const next = { ...batch, revision: batch.revision + 1 };
    this.batches.set(batch.batchId, next);
    if (event && meta) this.outbox.push(toCloudEvent(event, meta));
    return next;
  }

  async putLines(batchId: string, lines: ReadonlyArray<IndexedLine>): Promise<void> {
    const stored = this.#lines.get(batchId) ?? new Map<number, IndexedLine>();
    for (const line of lines) stored.set(line.index, line);
    this.#lines.set(batchId, stored);
  }

  async lines(batchId: string, from: number, to: number): Promise<ReadonlyArray<IndexedLine>> {
    return [...(this.#lines.get(batchId)?.values() ?? [])].filter(({ index }) => index >= from && index < to).sort((a, b) => a.index - b.index);
  }

  /** The line as the write of its item leaves it. */
  settle(batchId: string, settled: IndexedLine): void {
    const lines = this.#lines.get(batchId);
    if (lines?.get(settled.index)?.line.result !== 'valid') throw new ConcurrentUpdateError();
    lines.set(settled.index, settled);
  }
}

export class MemoryBatchFiles implements BatchFiles {
  readonly uploads = new Map<string, Uint8Array>();
  readonly reports = new Map<string, string>();
  readonly #sources = new Map<string, Uint8Array>();

  async uploadAddress(uploadId: string): Promise<{ url: string; expiresAt: Date }> {
    return { url: `https://uploads.local/${uploadId}`, expiresAt: new Date(Date.now() + 15 * 60_000) };
  }

  async keepUpload(uploadId: string, batchId: string): Promise<boolean> {
    const file = this.uploads.get(uploadId);
    if (file) this.#sources.set(batchId, file);
    return file !== undefined;
  }

  async putSource(batchId: string, body: string): Promise<void> {
    this.#sources.set(batchId, new TextEncoder().encode(body));
  }

  async source(batchId: string): Promise<Uint8Array> {
    return this.#sources.get(batchId) ?? new Uint8Array();
  }

  async putReport(batchId: string, stage: ReportStage, csv: string): Promise<void> {
    this.reports.set(`${batchId}/${stage}`, csv);
  }

  async putExport(exportId: string, csv: string): Promise<{ url: string; expiresAt: Date }> {
    this.reports.set(`exports/${exportId}`, csv);
    return { url: `https://exports.local/${exportId}`, expiresAt: new Date(Date.now() + 5 * 60_000) };
  }
}

export class MemoryBatchQueue implements BatchQueue {
  readonly steps: BatchStep[] = [];

  async send(step: BatchStep): Promise<void> {
    this.steps.push(step);
  }
}
