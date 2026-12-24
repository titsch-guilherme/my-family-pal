// Goes through the lines of a batch, a slice at a time (ADR-0061 item 6): each slice asks for the next one, so the lines are
// done in order and a slice that fails is tried again by the queue. Doing a slice twice changes nothing.
import { DomainError } from '@mfp/service-kit/errors';
import { MAX_LINES, readBatchFile } from '../domain/batch-file.ts';
import { reportOf } from '../domain/batch-report.ts';
import {
  PREVIEW_TTL_MS,
  countPreviewed,
  malformedLine,
  previewLine,
  previewUndo,
  repeatedLines,
  type BatchLine,
  type CatalogBatch,
  type CatalogView,
  type PlannedWrite,
  type PreviewedLine,
} from '../domain/catalog-batch.ts';
import { NO_FAMILY, event } from '../domain/events.ts';
import type { StoredBaseItem } from '../domain/base-catalog.ts';
import type { BaseCatalogStore } from '../ports/base-catalog-store.ts';
import type { BatchStep, IndexedLine, LineShape, ReportStage } from '../ports/catalog-batches.ts';
import { ConcurrentUpdateError, type EventMetadata } from '../ports/write-store.ts';
import type { CatalogBatchDeps } from './catalog-batch-commands.ts';

export interface BatchWorkerDeps extends CatalogBatchDeps {
  readonly catalog: BaseCatalogStore;
  readonly shape: LineShape;
}

/** Lines of one message: well within the time of the function, also when every line is written. */
export const SLICE = 250;
/** Every item is in one partition, which takes 1,000 writes a second. */
const WRITERS = 10;

const inParallel = async <T>(items: ReadonlyArray<T>, work: (item: T) => Promise<void>): Promise<void> => {
  const pending = [...items];
  await Promise.all(
    Array.from({ length: WRITERS }, async () => {
      for (let item = pending.shift(); item !== undefined; item = pending.shift()) await work(item);
    }),
  );
};

type Trace = Pick<BatchStep, 'correlationId' | 'traceparent'>;
const metaOf = (batchId: string, { correlationId, traceparent }: Trace): EventMetadata => ({ correlationId, traceparent, causationId: batchId, actorType: 'admin' });

const isSame = (stored: StoredBaseItem | undefined, over: PlannedWrite['over']): boolean =>
  over === null ? stored === undefined : stored?.version === over.version && stored.loadVersion === over.loadVersion;

const rejected = (line: PreviewedLine, code: 'changed-after-preview' | 'duplicate-barcode'): PreviewedLine => ({ ...line, result: 'rejected', errors: [{ code, field: code === 'duplicate-barcode' ? 'barcode' : null }] });

export const catalogBatchWorker = ({ batches, files, queue, clock, ids, catalog, shape }: BatchWorkerDeps) => {
  const nextId = () => ids.next();
  const previewExpiry = () => new Date(clock.now().getTime() + PREVIEW_TTL_MS).toISOString();

  const report = async ({ batchId, total }: CatalogBatch, stage: ReportStage): Promise<number> => {
    const lines = await batches.lines(batchId, 0, total);
    const csv = reportOf(lines.map(({ line }) => line));
    await files.putReport(batchId, stage, csv);
    return Buffer.byteLength(csv);
  };

  const readCatalog = async (lines: ReadonlyArray<BatchLine>): Promise<CatalogView> => {
    const barcodes = lines.flatMap(({ barcode, fields }) => [barcode, fields?.barcode].filter((code) => typeof code === 'string'));
    const owners = await catalog.ownersOf([...new Set(barcodes)]);
    const needed = lines.flatMap(({ op, baseFoodId, barcode }) => (op === 'create' ? [] : [baseFoodId ?? owners.get(barcode ?? '')])).filter((id) => id !== undefined);
    const naming = lines.some(({ op, fields }) => op === 'create' || fields?.name !== undefined || fields?.brand !== undefined);
    const [items, names] = await Promise.all([catalog.findMany([...new Set(needed)]), naming ? catalog.names() : new Map<string, string>()]);
    return { items, owners, names };
  };

  /** The lines of the file from `from` on, checked; or the batch refused as a whole. */
  const previewFile = async (batch: CatalogBatch, from: number): Promise<{ total: number; lines: IndexedLine[] } | { failure: NonNullable<CatalogBatch['failure']> }> => {
    const file = readBatchFile(await files.source(batch.batchId), batch.format ?? 'jsonl');
    if ('failure' in file) return file;
    const repeated = repeatedLines(file.lines.map(({ content }) => content));
    const slice = file.lines.slice(from, from + SLICE).map(({ line, content }, i) => ({ index: from + i, line, content, shaped: shape(content) }));
    const view = await readCatalog(slice.flatMap(({ shaped }) => ('line' in shaped ? [shaped.line] : [])));
    const preview = ({ index, line, content, shaped }: (typeof slice)[number]): PreviewedLine => {
      if ('errors' in shaped) return malformedLine(line, content, shaped.errors);
      return repeated.has(index) ? malformedLine(line, shaped.line, [{ code: 'repeated-row', field: null }]) : previewLine(line, shaped.line, view, nextId);
    };
    return { total: file.lines.length, lines: slice.map((item) => ({ index: item.index, line: preview(item) })) };
  };

  /** The lines the original batch applied, turned back. */
  const previewInverse = async (batch: CatalogBatch, from: number): Promise<{ total: number; lines: IndexedLine[] }> => {
    const applied = (await batches.lines(batch.undoOf ?? '', from, from + SLICE)).flatMap(({ index, line }) =>
      line.result === 'applied' && line.baseFoodId !== null && line.version !== undefined ? [{ index, line, foodId: line.baseFoodId, version: line.version }] : [],
    );
    const [entries, items] = await Promise.all([catalog.entries(applied), catalog.findMany(applied.map(({ foodId }) => foodId))]);
    const lines = applied.map(({ index, line, foodId }) => {
      const [entry, stored] = [entries.get(foodId), items.get(foodId)];
      if (!entry || !stored) throw new Error('A line of the batch has no item or no history.');
      return { index, line: previewUndo(line, entry, stored) };
    });
    return { total: batch.total, lines };
  };

  const previewSlice = async (batch: CatalogBatch): Promise<CatalogBatch> => {
    const slice = await (batch.kind === 'undo' ? previewInverse : previewFile)(batch, batch.done);
    if ('failure' in slice) return batches.save({ ...batch, state: 'failed', failure: slice.failure });
    await batches.putLines(batch.batchId, slice.lines);
    const done = Math.min(batch.done + SLICE, slice.total);
    const lines = slice.lines.map(({ line }) => line);
    const next: CatalogBatch = {
      ...batch,
      done,
      total: slice.total,
      operations: [...new Set([...batch.operations, ...lines.flatMap(({ op }) => op ?? [])])],
      counts: countPreviewed(batch.counts, lines),
    };
    if (done < slice.total) return batches.save(next);
    return batches.save({ ...next, state: 'preview-ready', previewExpiresAt: previewExpiry(), reportBytes: await report(next, 'preview') });
  };

  const applyLine = async (batch: CatalogBatch, trace: Trace, { index, line }: IndexedLine): Promise<void> => {
    const { batchId, applied } = batch;
    const { plan } = line;
    if (!plan || !applied) throw new Error('A line without a plan cannot be applied.');
    const { item, change, changes } = plan.revision;
    const settle = (settled: PreviewedLine) => batches.putLines(batchId, [{ index, line: settled }]);
    for (let attempt = 1; ; attempt += 1) {
      const before = await catalog.find(item.foodId);
      if (!isSame(before, plan.over)) {
        // Unless it was this very line, in a message that came twice.
        const [current] = await batches.lines(batchId, index, index + 1);
        return current?.line.result === 'valid' ? settle(rejected(line, 'changed-after-preview')) : undefined;
      }
      if (item.barcode !== null && item.barcode !== before?.item.barcode) {
        const owner = await catalog.ownerOf(item.barcode);
        if (owner !== undefined && owner !== item.foodId) return settle(rejected(line, 'duplicate-barcode'));
      }
      const now = clock.now();
      const version = before ? before.version + 1 : 1;
      const { operatorId, operatorName, channel, reason } = applied;
      try {
        return await catalog.write({
          before,
          item,
          entry: { foodId: item.foodId, version, at: now.toISOString(), change, changes, previous: before?.item ?? null, operatorId, operatorName, channel, reason, batchId },
          event: event('BaseFoodChanged', { eventId: ids.next(), kind: 'basefood', aggregateId: item.foodId, familyId: NO_FAMILY, now, data: { baseFoodId: item.foodId, version, change, batchId } }),
          meta: metaOf(batchId, trace),
          line: { batchId, index, settled: { ...line, result: 'applied', version, plan: undefined } },
        });
      } catch (error) {
        if (!(error instanceof ConcurrentUpdateError)) throw error;
        // Not a `ConcurrentUpdateError` from here on: `run` reads it as a slice another message did, and the batch would stop.
        if (attempt >= 3) throw new Error('An item of the batch is still in dispute.', { cause: error });
      }
    }
  };

  const applySlice = async (batch: CatalogBatch, trace: Trace): Promise<CatalogBatch> => {
    const { batchId, done: from, total, counts, kind, undoOf } = batch;
    const to = Math.min(from + SLICE, total);
    await inParallel((await batches.lines(batchId, from, to)).filter(({ line }) => line.result === 'valid'), (line) => applyLine(batch, trace, line));
    // Read again: some may have been applied by an earlier try of this slice.
    const settled = await batches.lines(batchId, from, to);
    const of = (result: PreviewedLine['result']) => settled.filter(({ line }) => line.result === result).length;
    const next: CatalogBatch = { ...batch, done: to, counts: { ...counts, applied: counts.applied + of('applied'), skipped: counts.skipped + of('rejected') } };
    if (to < total) return batches.save(next);

    const { applied, skipped } = next.counts;
    const original = undoOf === null || applied === 0 ? undefined : await batches.find(undoOf);
    if (original && original.undoneBy === null) await batches.save({ ...original, undoneBy: batchId });
    const now = clock.now();
    return batches.save(
      { ...next, state: 'applied', finishedAt: now.toISOString(), reportBytes: await report(next, 'result') },
      {
        event: event('CatalogBatchApplied', { eventId: ids.next(), kind: 'catalogbatch', aggregateId: batchId, familyId: NO_FAMILY, now, data: { batchId, kind, applied, skipped } }),
        meta: metaOf(batchId, trace),
      },
    );
  };

  return {
    async run({ batchId, phase, from, ...trace }: BatchStep): Promise<void> {
      const batch = await batches.find(batchId);
      if (!batch) throw new DomainError('batch_not_found', 'The batch of the message does not exist.');
      const state = phase === 'preview' ? 'validating' : 'applying';
      if (batch.state !== state || from > MAX_LINES) return;
      let next = batch;
      // A message for a slice already done came again: only the request for the next one may be missing.
      if (batch.done === from) {
        try {
          next = await (phase === 'preview' ? previewSlice(batch) : applySlice(batch, trace));
        } catch (error) {
          if (!(error instanceof ConcurrentUpdateError)) throw error;
          return;
        }
      }
      if (next.state === state) await queue.send({ batchId, phase, from: next.done, ...trace });
    },
    /** The queue gave up on a slice. A preview is refused, and can be asked for again; an application goes on when someone applies it again. */
    async giveUp({ batchId }: BatchStep): Promise<void> {
      const batch = await batches.find(batchId);
      if (batch?.state === 'validating') await batches.save({ ...batch, state: 'failed', failure: { code: 'internal', field: null } });
    },
  };
};

export type CatalogBatchWorker = ReturnType<typeof catalogBatchWorker>;
