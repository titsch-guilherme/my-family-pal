import { CatalogRefusal } from '../../domain/base-catalog.ts';
import { isMoving, LINES_PAGE, type BatchCounts, type BatchLine, type CatalogBatch, type CatalogBatches } from '../../domain/catalog-batch.ts';

const DAY_MS = 24 * 60 * 60_000;
/** `days` from today, at that time. */
const at = (days: number, hours: number, minutes: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hours, minutes, 0, 0);
  return date;
};
const counted = (lines: number, over: Partial<BatchCounts> = {}): BatchCounts => ({ lines, valid: lines, withError: 0, created: 0, updated: lines, unchanged: 0, applied: 0, ...over });
const batch = (id: string, over: Partial<CatalogBatch>): CatalogBatch => ({
  id, kind: 'change', operations: ['update'], reason: 'Revisão de dezembro pela tabela TACO', fileName: null, by: 'Caio', at: at(0, 10, 5), channel: 'web', state: 'applied',
  progress: { done: 0, total: 0 }, counts: counted(0), failure: null, previewExpiresAt: null, undoUntil: null, undoOf: null, undoneBy: null, report: null, ...over,
});
const report = { url: 'data:text/csv;charset=utf-8,', fileName: 'relatorio.csv' };

/** Batches of the approved prototype: synthetic data. */
const NUTRIENTS = batch('L-0043', {
  fileName: 'nutrientes-taco-dez.csv', counts: counted(1200, { valid: 1198, withError: 2, updated: 1198, applied: 1198 }), undoUntil: at(30, 10, 31), report,
});
const LISTED: readonly CatalogBatch[] = [
  batch('L-0044', {
    fileName: 'verificar-cereais.jsonl', operations: ['verify'], channel: 'api', at: at(0, 11, 20), state: 'preview-ready', counts: counted(86), previewExpiresAt: at(1, 11, 20), report,
  }),
  NUTRIENTS,
  batch('L-0042', { fileName: 'cereais-conferidos.jsonl', operations: ['verify'], channel: 'api', at: at(-3, 14, 50), counts: counted(52, { applied: 52 }), undoUntil: at(27, 15, 0), report }),
  batch('L-0041', { kind: 'undo', by: 'Rafa', at: at(-4, 16, 10), counts: counted(40, { applied: 40 }), undoOf: 'L-0040', report }),
  batch('L-0040', { operations: ['deactivate'], channel: 'mcp', by: 'Rafa', at: at(-4, 15, 0), counts: counted(40, { applied: 40 }), undoneBy: 'L-0041', report }),
];
/** The other stages of the prototype, only by their address: `/batches/validating`. They stand still until one is applied. */
const STAGES: Readonly<Record<string, CatalogBatch>> = {
  preview: { ...NUTRIENTS, state: 'preview-ready', undoUntil: null, previewExpiresAt: at(1, 10, 5) },
  expired: { ...NUTRIENTS, state: 'preview-expired', undoUntil: null, at: at(-1, 9, 10), previewExpiresAt: at(0, 9, 10) },
  validating: { ...NUTRIENTS, state: 'validating', undoUntil: null, progress: { done: 420, total: 1200 }, report: null },
  applying: { ...NUTRIENTS, state: 'applying', undoUntil: null, progress: { done: 767, total: 1198 }, report: null },
  closed: { ...NUTRIENTS, at: at(-31, 10, 5), undoUntil: at(-1, 10, 31) },
  refused: batch('L-0045', { fileName: 'catalogo-completo.csv', at: at(0, 11, 40), state: 'failed', failure: { code: 'missing-column', column: 'barcode' } }),
};

const line = (number: number, over: Partial<BatchLine>): BatchLine => ({ line: number, itemId: null, barcode: null, name: null, result: 'valid', problems: [], changes: [], ...over });
const LINES: readonly BatchLine[] = [
  line(3, { name: 'Feijão carioca cozido', result: 'invalid', problems: [{ code: 'negative', field: 'values.kcal' }], changes: [{ field: 'values.kcal', before: 76, after: -5 }] }),
  line(918, { itemId: 'ali_99999', result: 'invalid', problems: [{ code: 'not-found', field: null }] }),
  line(2, { name: 'Arroz branco cozido', changes: [{ field: 'values.proteinG', before: 2.5, after: 2.7 }] }),
];

const STEP = 400;

/** Changes last until the page is reloaded; a batch goes on a step at each look at it. */
export function createFakeCatalogBatches(): CatalogBatches {
  let batches = LISTED;
  let last = 45;
  const files = new Map<string, string>();
  const applied = new Set<string>();
  const found = (id: string): CatalogBatch => {
    const stage = STAGES[id];
    const one = stage && !applied.has(id) ? stage : batches.find((b) => b.id === (stage?.id ?? id));
    if (!one) throw new CatalogRefusal('not-done');
    return one;
  };
  const save = (next: CatalogBatch) => {
    batches = batches.some(({ id }) => id === next.id) ? batches.map((b) => (b.id === next.id ? next : b)) : [next, ...batches];
    return next;
  };
  const goOn = (one: CatalogBatch): CatalogBatch => {
    if (!isMoving(one)) return one;
    const done = one.progress.done + STEP;
    if (done < one.progress.total) return save({ ...one, progress: { ...one.progress, done } });
    if (one.state === 'validating') return save({ ...one, state: 'preview-ready', previewExpiresAt: new Date(Date.now() + DAY_MS), counts: { ...NUTRIENTS.counts, applied: 0 }, report });
    return save({ ...one, state: 'applied', counts: { ...one.counts, applied: one.counts.valid }, undoUntil: one.kind === 'undo' ? null : new Date(Date.now() + 30 * DAY_MS), report });
  };
  const start = (over: Partial<CatalogBatch>): string => {
    last += 1;
    return save(batch(`L-00${last}`, { at: new Date(), state: 'validating', progress: { done: 0, total: 1200 }, ...over })).id;
  };
  return {
    list: async () => ({ batches, nextCursor: null }),
    async get(id, options) {
      const one = id in STAGES && !applied.has(id) ? found(id) : goOn(found(id));
      const result = one.state === 'applied' ? 'applied' : 'valid';
      const lines = LINES.filter((l) => !options?.lines || options.lines === 'all' || (options.lines === 'invalid') === (l.result === 'invalid'));
      return { batch: one, lines: options?.lines && !isMoving(one) ? lines.map((l) => (l.result === 'valid' ? { ...l, result } : l)) : [], nextCursor: one.counts.lines > LINES_PAGE && options?.lines === 'all' && !options.cursor ? 'more' : null };
    },
    async upload(file) {
      const id = crypto.randomUUID();
      files.set(id, file.name);
      return id;
    },
    submit: async (uploadId, reason) => start({ fileName: files.get(uploadId) ?? null, reason }),
    async apply(id) {
      const one = found(id);
      applied.add(id);
      save({ ...one, state: 'applying', progress: { done: one.state === 'applying' ? one.progress.done : 0, total: one.counts.valid } });
    },
    async undo(id, reason) {
      const undoId = start({ kind: 'undo', undoOf: id, reason });
      save({ ...found(id), undoUntil: null, undoneBy: undoId });
      return undoId;
    },
  };
}
