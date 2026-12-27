import type { IdempotencyRecord } from '@mfp/service-kit';
import type { BatchFormat } from '../domain/batch-file.ts';
import type { BatchLine, CatalogBatch, LineError, PreviewedLine } from '../domain/catalog-batch.ts';
import type { DomainEvent } from '../domain/events.ts';
import type { EventMetadata } from './write-store.ts';

export interface BatchUpload {
  readonly uploadId: string;
  readonly fileName: string;
  readonly format: BatchFormat;
}

export interface IndexedLine {
  /** Position in the batch, from 0. */
  readonly index: number;
  readonly line: PreviewedLine;
}

export interface CatalogBatchStore {
  saveUpload(upload: BatchUpload, idempotency: IdempotencyRecord): Promise<void>;
  findUpload(uploadId: string): Promise<BatchUpload | undefined>;
  /** The next id a person can say: `L-0043`. */
  nextId(): Promise<string>;
  find(batchId: string): Promise<CatalogBatch | undefined>;
  create(batch: CatalogBatch, idempotency: IdempotencyRecord): Promise<void>;
  /**
   * Writes the next state of the batch that was read, with what goes in the same transaction.
   * @throws ConcurrentUpdateError if another one wrote it first.
   */
  save(batch: CatalogBatch, together?: { readonly event?: DomainEvent; readonly meta?: EventMetadata; readonly idempotency?: IdempotencyRecord }): Promise<CatalogBatch>;
  putLines(batchId: string, lines: ReadonlyArray<IndexedLine>): Promise<void>;
  /** From `from` up to, not including, `to`, in order. */
  lines(batchId: string, from: number, to: number): Promise<ReadonlyArray<IndexedLine>>;
}

/** The files of the batches and the exports, private and kept for 30 days. */
export interface BatchFiles {
  /** Address that takes this file, and only it, for a few minutes. */
  uploadAddress(uploadId: string, file: { readonly contentType: string; readonly sizeBytes: number }): Promise<{ readonly url: string; readonly expiresAt: Date }>;
  /** Copies the upload to the batch, which no address can overwrite. `false` when nothing was sent. */
  keepUpload(uploadId: string, batchId: string): Promise<boolean>;
  putSource(batchId: string, body: string): Promise<void>;
  source(batchId: string): Promise<Uint8Array>;
  putReport(batchId: string, stage: ReportStage, csv: string): Promise<void>;
  /** Keeps the file of an export and answers the address that downloads it, for a few minutes. */
  putExport(exportId: string, csv: string, fileName: string): Promise<{ readonly url: string; readonly expiresAt: Date }>;
}

export type ReportStage = 'preview' | 'result';

/** One slice of a batch: the worker goes through the lines in order and asks for the next one. */
export interface BatchStep {
  readonly batchId: string;
  readonly phase: 'preview' | 'apply';
  readonly from: number;
  /** Of the command that started the batch, so its log, its events and the worker's log are found together. */
  readonly correlationId: string;
  readonly traceparent: string;
}

export interface BatchQueue {
  send(step: BatchStep): Promise<void>;
}

/** Whether a line of the file has the shape of the contract (`CMD-AdminSubmitCatalogBatch`). */
export type LineShape = (content: unknown) => { readonly line: BatchLine } | { readonly errors: ReadonlyArray<LineError> };
