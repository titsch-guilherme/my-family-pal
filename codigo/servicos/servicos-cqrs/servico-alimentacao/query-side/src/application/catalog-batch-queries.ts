// The operators' queries on the batches of the base catalog (RF-BKO-CATBASE-002, -003, -008).
import { DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { KEPT_MS, RESULTS_OF, batchView, reportStage, type BatchLineFilter, type StoredBatch, type StoredLine } from '../domain/catalog-batch.ts';
import type { BatchReports, CatalogBatches } from '../ports/catalog-batches.ts';
import { cursorOffset, decodePageToken, encodePageToken } from './page-token.ts';

export interface CatalogBatchQueryDeps {
  readonly batches: CatalogBatches;
  readonly reports: BatchReports;
  readonly clock: { now(): Date };
}

const BATCHES_PAGE = 50;
const LINES_PAGE = 100;

export const listCatalogBatches =
  ({ batches, clock }: CatalogBatchQueryDeps) =>
  async ({ state, cursor }: { readonly state?: string; readonly cursor?: string }) => {
    const now = clock.now();
    const before = cursor === undefined ? undefined : decodePageToken(cursor)?.before;
    if (cursor !== undefined && typeof before !== 'string') throw new DomainError('invalid-cursor', 'The cursor does not belong to this list.', 400);
    // There are few batches in 30 days: filtering what was read is enough.
    const found: StoredBatch[] = [];
    let last = before as string | undefined;
    for (;;) {
      const page = await batches.list({ before: last, limit: BATCHES_PAGE });
      const recent = page.filter(({ submitted }) => now.getTime() - Date.parse(submitted.at) < KEPT_MS);
      for (const batch of recent) {
        if (found.length === BATCHES_PAGE) break;
        last = batch.batchId;
        if (state === undefined || batchView(batch, now).state === state) found.push(batch);
      }
      const ended = recent.length < BATCHES_PAGE;
      if (found.length === BATCHES_PAGE || ended) {
        const more = !ended || recent.at(-1)?.batchId !== last;
        return { items: found.map((batch) => batchView(batch, now)), nextCursor: more && last !== undefined && recent.length > 0 ? encodePageToken({ before: last }) : null };
      }
    }
  };

export const getCatalogBatch =
  ({ batches, reports, clock }: CatalogBatchQueryDeps) =>
  async ({ batchId, lines: filter = 'none', cursor }: { readonly batchId: string; readonly lines?: BatchLineFilter | 'none'; readonly cursor?: string }) => {
    const batch = await batches.get(batchId);
    if (!batch) throw new NotFoundError('Lote não encontrado.', 'batch_not_found');
    const now = clock.now();
    const search = `${batchId}:${filter}`;
    const from = cursor === undefined ? 0 : cursorOffset(cursor, search);
    // Half of a preview is not one: the lines appear when it is ready.
    const page = filter === 'none' || batch.state === 'validating' ? { lines: [], next: undefined } : await batches.lines(batchId, { from, limit: LINES_PAGE, results: RESULTS_OF[filter] });
    const stage = reportStage(batch, now);
    return {
      batch: { ...batchView(batch, now), report: stage === undefined ? null : await reportOf(reports, batch, stage) },
      lines: page.lines.map(lineView),
      nextCursor: page.next === undefined ? null : encodePageToken({ offset: page.next, search }),
    };
  };

const reportOf = async (reports: BatchReports, { batchId, reportBytes }: StoredBatch, stage: 'preview' | 'result') => {
  const fileName = `${batchId}-${stage === 'preview' ? 'previa' : 'resultado'}.csv`;
  const { url, expiresAt } = await reports.address(batchId, stage, fileName);
  return { url, fileName, sizeBytes: reportBytes ?? 0, expiresAt: expiresAt.toISOString() };
};

/** Only the fields of the contract. */
const lineView = ({ line, op, baseFoodId, barcode, name, result, errors, changes }: StoredLine) => ({ line, op, baseFoodId, barcode, name, result, errors, changes: changes.slice(0, 50) });
