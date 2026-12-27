// A batch of the base catalog as the operators follow it (RF-BKO-CATBASE-002, -003, -007, -008).
import type { Channel, FieldChange, ReadOptions } from './base-catalog.ts';

export type BatchOperation = 'create' | 'update' | 'deactivate' | 'reactivate' | 'verify';
export type BatchKind = 'change' | 'undo' | 'suggestions';
export type BatchState = 'validating' | 'preview-ready' | 'preview-expired' | 'applying' | 'applied' | 'failed';

/** Why a file is refused as a whole; `column` is the one that is missing or unknown. */
export interface BatchFailure {
  readonly code: 'too-many-lines' | 'file-too-large' | 'missing-column' | 'unknown-column' | 'unreadable-file' | 'internal';
  readonly column: string | null;
}

export interface BatchCounts {
  readonly lines: number;
  /** Lines that change the catalog when applied. */
  readonly valid: number;
  /** With a problem, whether the preview or the application found it. */
  readonly withError: number;
  readonly created: number;
  readonly updated: number;
  readonly unchanged: number;
  readonly applied: number;
}

export interface CatalogBatch {
  readonly id: string;
  readonly kind: BatchKind;
  readonly operations: readonly BatchOperation[];
  readonly reason: string | null;
  readonly fileName: string | null;
  readonly by: string;
  readonly at: Date;
  readonly channel: Channel;
  readonly state: BatchState;
  readonly progress: { readonly done: number; readonly total: number };
  readonly counts: BatchCounts;
  readonly failure: BatchFailure | null;
  readonly previewExpiresAt: Date | null;
  /** `null` when it can no longer be undone, or never could. */
  readonly undoUntil: Date | null;
  readonly undoOf: string | null;
  readonly undoneBy: string | null;
  readonly report: { readonly url: string; readonly fileName: string } | null;
}

export type LineProblemCode =
  | 'negative'
  | 'required'
  | 'invalid'
  | 'operation'
  | 'state'
  | 'not-found'
  | 'repeated-row'
  | 'duplicate-barcode'
  | 'changed-after-preview'
  | 'changed-after-batch'
  /** Only a warning: the line is applied (RN-BKO-CATBASE-003). */
  | 'same-name';

export interface LineProblem {
  readonly code: LineProblemCode;
  readonly field: string | null;
}

export interface BatchLine {
  /** As a spreadsheet numbers it. */
  readonly line: number;
  readonly itemId: string | null;
  readonly barcode: string | null;
  readonly name: string | null;
  readonly result: 'valid' | 'unchanged' | 'invalid' | 'applied' | 'skipped' | 'rejected';
  readonly problems: readonly LineProblem[];
  readonly changes: readonly FieldChange[];
}

export type LineFilter = 'all' | 'invalid' | 'changed';
export const LINES_PAGE = 100;

export interface BatchPage {
  readonly batch: CatalogBatch;
  readonly lines: readonly BatchLine[];
  readonly nextCursor: string | null;
}

/** RN-BKO-CATBASE-010: the days there are to undo a batch, from the end of its application. */
const UNDO_DAYS = 30;
export const MAX_FILE_BYTES = 20 * 1024 * 1024;

/** The service is working on it: the screen looks again by itself. */
export const isMoving = ({ state }: Pick<CatalogBatch, 'state'>): boolean => state === 'validating' || state === 'applying';
export const hasLines = ({ state }: Pick<CatalogBatch, 'state'>): boolean => state === 'preview-ready' || state === 'preview-expired' || state === 'applied';
export const canUndo = ({ state, undoUntil, undoneBy }: CatalogBatch, now: Date): boolean => state === 'applied' && undoneBy === null && undoUntil !== null && undoUntil > now;

/** The contract tells it only through the time there is to undo. */
export const appliedAt = ({ state, undoUntil }: CatalogBatch): Date | null => {
  if (state !== 'applied' || !undoUntil) return null;
  const at = new Date(undoUntil);
  at.setUTCDate(at.getUTCDate() - UNDO_DAYS);
  return at;
};

/** Lines each filter goes through. */
export const linesIn = ({ state, counts }: CatalogBatch, filter: LineFilter): number => {
  if (filter === 'all') return counts.lines;
  if (filter === 'invalid') return counts.withError;
  return state === 'applied' ? counts.applied : counts.valid;
};

export type FileFormat = 'csv' | 'jsonl';
export const formatOf = (fileName: string): FileFormat | null => {
  const extension = fileName.split('.').pop()?.toLowerCase();
  if (extension === 'csv') return 'csv';
  return extension === 'jsonl' || extension === 'ndjson' ? 'jsonl' : null;
};

/** What the screen refuses before sending the file; the lines and the columns are for the service. */
export const fileProblem = ({ name, size }: { readonly name: string; readonly size: number }): 'file-too-large' | 'unreadable-file' | null => {
  if (size > MAX_FILE_BYTES) return 'file-too-large';
  return size === 0 || formatOf(name) === null ? 'unreadable-file' : null;
};

/** Port: the batches of the last 30 days. Changes reject with `CatalogRefusal`. */
export interface CatalogBatches {
  list(options?: ReadOptions & { readonly cursor?: string | undefined }): Promise<{ readonly batches: readonly CatalogBatch[]; readonly nextCursor: string | null }>;
  get(batchId: string, options?: ReadOptions & { readonly lines?: LineFilter | undefined; readonly cursor?: string | undefined }): Promise<BatchPage>;
  /** Keeps the file for `submit`, and answers its id. */
  upload(file: File): Promise<string>;
  /** Starts the preview, and answers the id of the batch. */
  submit(uploadId: string, reason: string): Promise<string>;
  apply(batchId: string, reason: string): Promise<void>;
  /** Starts the preview of the inverse batch, and answers its id. */
  undo(batchId: string, reason: string): Promise<string>;
}
