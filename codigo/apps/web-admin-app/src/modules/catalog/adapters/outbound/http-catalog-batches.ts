// The batches of the base catalog in the management API (codigo/contratos/nutrition/admin).
import { command, query, type HttpClient } from '@mfp/web-networking';
import { CatalogRefusal, type Channel, type FieldChange } from '../../domain/base-catalog.ts';
import {
  formatOf,
  type BatchFailure,
  type BatchKind,
  type BatchLine,
  type BatchOperation,
  type BatchState,
  type CatalogBatch,
  type CatalogBatches,
  type LineProblem,
} from '../../domain/catalog-batch.ts';
import { refusing } from './two-step.ts';

interface BatchDto {
  readonly batchId: string;
  readonly kind: BatchKind;
  readonly operations?: readonly BatchOperation[];
  readonly reason?: string | null;
  readonly fileName?: string | null;
  readonly submittedBy: string;
  readonly submittedAt: string;
  readonly channel: Channel;
  readonly state: BatchState | 'uploading' | 'discarded';
  readonly progress: { readonly done: number; readonly total: number };
  readonly counts: Readonly<Record<'lines' | 'valid' | 'invalid', number>> & Readonly<Partial<Record<'created' | 'updated' | 'unchanged' | 'applied' | 'skipped', number>>>;
  readonly failure?: { readonly code: BatchFailure['code']; readonly field: string | null } | null;
  readonly previewExpiresAt?: string | null;
  readonly undoUntil?: string | null;
  readonly undoOf?: string | null;
  readonly undoneBy?: string | null;
  readonly report?: { readonly url: string; readonly fileName: string } | null;
}
interface LineDto {
  readonly line: number;
  readonly baseFoodId?: string | null;
  readonly barcode?: string | null;
  readonly name?: string | null;
  readonly result: BatchLine['result'];
  readonly errors: readonly LineProblem[];
  readonly changes: readonly { readonly field: string; readonly before?: unknown; readonly after?: unknown }[];
}

const dateOf = (value: string | null | undefined): Date | null => (value ? new Date(value) : null);
/** The service never answers the other two states of the contract. */
const stateOf = (state: BatchDto['state']): BatchState => (state === 'uploading' ? 'validating' : state === 'discarded' ? 'failed' : state);

const batchOf = ({ batchId, submittedBy, submittedAt, counts, failure, ...dto }: BatchDto): CatalogBatch => ({
  id: batchId,
  kind: dto.kind,
  operations: dto.operations ?? [],
  reason: dto.reason ?? null,
  fileName: dto.fileName ?? null,
  by: submittedBy,
  at: new Date(submittedAt),
  channel: dto.channel,
  state: stateOf(dto.state),
  progress: dto.progress,
  counts: {
    lines: counts.lines,
    valid: counts.valid,
    withError: counts.invalid + (counts.skipped ?? 0),
    created: counts.created ?? 0,
    updated: counts.updated ?? 0,
    unchanged: counts.unchanged ?? 0,
    applied: counts.applied ?? 0,
  },
  failure: failure ? { code: failure.code, column: failure.field } : null,
  previewExpiresAt: dateOf(dto.previewExpiresAt),
  undoUntil: dateOf(dto.undoUntil),
  undoOf: dto.undoOf ?? null,
  undoneBy: dto.undoneBy ?? null,
  report: dto.report ?? null,
});

const lineOf = ({ line, baseFoodId, barcode, name, result, errors, changes }: LineDto): BatchLine => ({
  line,
  itemId: baseFoodId ?? null,
  barcode: barcode ?? null,
  name: name ?? null,
  result,
  problems: errors,
  changes: changes.map(({ field, before, after }): FieldChange => ({ field, before: before ?? null, after: after ?? null })),
});

const CONTENT_TYPE = { csv: 'text/csv', jsonl: 'application/x-ndjson' } as const;
const FILE_NAME_MAX = 200;

export function createHttpCatalogBatches(http: HttpClient): CatalogBatches {
  /** These run in one step: what the operator confirms is the preview (`confirmation: batch-preview`). */
  const run = <T>(name: string, body: object): Promise<T> =>
    refusing(async () => {
      const { result } = await command<T>(http, { service: 'nutrition', name, body });
      if (!result) throw new Error('command without result');
      return result;
    }, 'outcome-unknown');
  const why = (reason: string) => ({ reason: { category: 'data-correction', text: reason } });
  return {
    async list(options) {
      const { items, nextCursor } = await query<{ readonly items: readonly BatchDto[]; readonly nextCursor: string | null }>(http, {
        service: 'nutrition',
        name: 'AdminListCatalogBatches',
        ...(options?.cursor ? { params: { cursor: options.cursor } } : {}),
        ...(options?.signal ? { signal: options.signal } : {}),
      });
      return { batches: items.map(batchOf), nextCursor };
    },
    async get(batchId, options) {
      const { batch, lines, nextCursor } = await query<{ readonly batch: BatchDto; readonly lines?: readonly LineDto[]; readonly nextCursor?: string | null }>(http, {
        service: 'nutrition',
        name: 'AdminGetCatalogBatch',
        params: { batchId, lines: options?.lines ?? 'none', ...(options?.cursor ? { cursor: options.cursor } : {}) },
        ...(options?.signal ? { signal: options.signal } : {}),
      });
      return { batch: batchOf(batch), lines: (lines ?? []).map(lineOf), nextCursor: nextCursor ?? null };
    },
    async upload(file) {
      const contentType = CONTENT_TYPE[formatOf(file.name) ?? 'csv'];
      const { uploadId, uploadUrl } = await run<{ readonly uploadId: string; readonly uploadUrl: string }>('AdminCreateCatalogBatchUpload', {
        fileName: file.name.slice(-FILE_NAME_MAX),
        contentType,
        sizeBytes: file.size,
      });
      // The address is signed: the bucket gets the file and nothing about the session.
      const sent = await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'content-type': contentType }, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => null);
      if (!sent?.ok) throw new CatalogRefusal('not-done');
      return uploadId;
    },
    submit: async (uploadId, reason) => (await run<{ readonly batchId: string }>('AdminSubmitCatalogBatch', { uploadId, ...why(reason) })).batchId,
    apply: async (batchId, reason) => void (await run('AdminApplyCatalogBatch', { batchId, ...why(reason) })),
    undo: async (batchId, reason) => (await run<{ readonly undoBatchId: string }>('AdminUndoCatalogBatch', { batchId, ...why(reason) })).undoBatchId,
  };
}
