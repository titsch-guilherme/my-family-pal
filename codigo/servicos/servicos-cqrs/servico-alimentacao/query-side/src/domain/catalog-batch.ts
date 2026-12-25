// The batches of the base catalog as the operators follow them (RF-BKO-CATBASE-002, -003, -007, -008).

/** The record the command side keeps (`CATALOG#batches`). */
export interface StoredBatch {
  readonly batchId: string;
  readonly kind: 'change' | 'undo' | 'suggestions';
  readonly state: 'validating' | 'preview-ready' | 'applying' | 'applied' | 'failed';
  readonly submitted: BatchAuthor;
  readonly fileName: string | null;
  readonly operations: ReadonlyArray<string>;
  readonly done: number;
  readonly total: number;
  readonly counts: Readonly<Record<string, number>> & { readonly lines: number; readonly valid: number; readonly invalid: number };
  readonly failure: { readonly code: string; readonly field: string | null } | null;
  readonly previewExpiresAt: string | null;
  readonly applied: BatchAuthor | null;
  readonly finishedAt: string | null;
  readonly undoOf: string | null;
  readonly undoneBy: string | null;
  readonly reportBytes: number | null;
}

interface BatchAuthor {
  readonly operatorName: string;
  readonly channel: 'web' | 'api' | 'mcp';
  readonly reason: string;
  readonly at: string;
}

export type BatchLineFilter = 'all' | 'invalid' | 'changed';

/** A line of the preview, then of the result. The record has more: what applying it writes. */
export interface StoredLine {
  readonly line: number;
  readonly op: string | null;
  readonly baseFoodId: string | null;
  readonly barcode: string | null;
  readonly name: string | null;
  readonly result: 'valid' | 'unchanged' | 'invalid' | 'applied' | 'skipped' | 'rejected';
  readonly errors: ReadonlyArray<{ readonly code: string; readonly field: string | null }>;
  readonly changes: ReadonlyArray<{ readonly field: string; readonly before: unknown; readonly after: unknown }>;
}

const DAY_MS = 24 * 60 * 60_000;
/** RN-BKO-CATBASE-010, and for how long the files are kept. */
export const KEPT_MS = 30 * DAY_MS;

/** Results each filter shows: with a problem, or changing the catalog. */
export const RESULTS_OF: Readonly<Record<BatchLineFilter, ReadonlyArray<StoredLine['result']> | undefined>> = {
  all: undefined,
  invalid: ['invalid', 'rejected', 'skipped'],
  changed: ['valid', 'applied'],
};

/** Stage of the report there is: the one of the preview until the batch is applied. `undefined`: none, or its file is gone. */
export const reportStage = ({ state, reportBytes, previewExpiresAt, finishedAt }: StoredBatch, now: Date): 'preview' | 'result' | undefined => {
  if (reportBytes === null || previewExpiresAt === null) return undefined;
  const written = finishedAt === null ? Date.parse(previewExpiresAt) - DAY_MS : Date.parse(finishedAt);
  return now.getTime() - written < KEPT_MS ? (state === 'applied' ? 'result' : 'preview') : undefined;
};

export const batchView = (batch: StoredBatch, now: Date) => {
  const { batchId, kind, state, submitted, applied, fileName, operations, done, total, counts, failure, previewExpiresAt, finishedAt, undoOf, undoneBy } = batch;
  const undoUntil = finishedAt === null || kind === 'undo' ? null : new Date(Date.parse(finishedAt) + KEPT_MS);
  return {
    batchId,
    kind,
    operations,
    reason: (applied ?? submitted).reason,
    fileName,
    submittedBy: submitted.operatorName,
    submittedAt: submitted.at,
    channel: submitted.channel,
    state: state === 'preview-ready' && previewExpiresAt !== null && new Date(previewExpiresAt) <= now ? ('preview-expired' as const) : state,
    progress: { done, total },
    counts,
    failure,
    previewExpiresAt,
    // Only while it can be undone: the screen offers it by this date.
    undoUntil: undoUntil !== null && undoUntil > now && undoneBy === null ? undoUntil.toISOString() : null,
    undoOf,
    undoneBy,
  };
};
