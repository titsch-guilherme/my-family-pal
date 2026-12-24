// A batch of the base catalog (RF-BKO-CATBASE-002, -003, -004, -007; RN-BKO-CATBASE-006, -010): a file that becomes a preview,
// line by line and with no effect, and is applied as it was previewed.
import { ConflictError, DomainError } from '@mfp/service-kit/errors';
import {
  createItem,
  reviseItem,
  revisionTo,
  type BaseItem,
  type BaseItemChanges,
  type BaseOrigin,
  type FieldChange,
  type HistoryEntry,
  type ItemRevision,
  type OperatorChannel,
  type StoredBaseItem,
} from './base-catalog.ts';
import type { BatchFailure, BatchFormat } from './batch-file.ts';
import type { DescribedFood } from './food.ts';

export type BatchOperation = 'create' | 'update' | 'deactivate' | 'reactivate' | 'verify';
/** `suggestions`: the ones approved together. It has no file, and what the operator confirmed was its preview. */
export type BatchKind = 'change' | 'undo' | 'suggestions';
export type BatchState = 'validating' | 'preview-ready' | 'applying' | 'applied' | 'failed';

export const PREVIEW_TTL_MS = 24 * 60 * 60_000;
export const UNDO_TTL_MS = 30 * 24 * 60 * 60_000;

/** A line of the file, already in the shape of the contract. */
export interface BatchLine {
  readonly op: BatchOperation;
  readonly baseFoodId?: string;
  readonly barcode?: string;
  readonly origin?: BaseOrigin;
  readonly fields?: BaseItemChanges;
}

export type LineErrorCode =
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
  /** A warning: the line is still applied (RN-BKO-CATBASE-003). */
  | 'same-name';

export interface LineError {
  readonly code: LineErrorCode;
  readonly field: string | null;
}

export type LineResult = 'valid' | 'unchanged' | 'invalid' | 'applied' | 'skipped' | 'rejected';

/** What applying the line writes: the item as the preview showed it, over the item the preview read. */
export interface PlannedWrite {
  readonly revision: ItemRevision;
  /** The row the preview read; `null` when the line creates the item. */
  readonly over: Pick<StoredBaseItem, 'version' | 'loadVersion'> | null;
}

export interface PreviewedLine {
  readonly line: number;
  readonly op: BatchOperation | null;
  readonly baseFoodId: string | null;
  readonly barcode: string | null;
  readonly name: string | null;
  readonly result: LineResult;
  readonly errors: ReadonlyArray<LineError>;
  readonly changes: ReadonlyArray<FieldChange>;
  readonly plan?: PlannedWrite | undefined;
  /** Version the line wrote, once applied: what an undo starts from. */
  readonly version?: number | undefined;
}

export interface BatchCounts {
  readonly lines: number;
  /** Lines that change the catalog when applied: neither the unchanged nor the invalid ones. */
  readonly valid: number;
  readonly invalid: number;
  readonly created: number;
  readonly updated: number;
  readonly unchanged: number;
  readonly applied: number;
  /** Left out, with the reason in the line: changed after the preview, or after the batch that is being undone. */
  readonly skipped: number;
}

export const NO_LINES: BatchCounts = { lines: 0, valid: 0, invalid: 0, created: 0, updated: 0, unchanged: 0, applied: 0, skipped: 0 };

export interface BatchAuthor {
  readonly operatorId: string;
  readonly operatorName: string;
  readonly channel: OperatorChannel;
  readonly reason: string;
  readonly at: string;
}

export interface CatalogBatch {
  readonly batchId: string;
  readonly kind: BatchKind;
  readonly state: BatchState;
  readonly submitted: BatchAuthor;
  readonly fileName: string | null;
  readonly format: BatchFormat | null;
  readonly operations: ReadonlyArray<BatchOperation>;
  /** Lines the current step went through, in order: where the next slice starts. */
  readonly done: number;
  /** Known once the file is read. */
  readonly total: number;
  readonly counts: BatchCounts;
  readonly failure: BatchFailure | null;
  readonly previewExpiresAt: string | null;
  readonly applied: BatchAuthor | null;
  /** When the last line was applied: the 30 days of the undo start here. */
  readonly finishedAt: string | null;
  readonly undoOf: string | null;
  readonly undoneBy: string | null;
  readonly reportBytes: number | null;
  /** Of the record, for the conditional writes. */
  readonly revision: number;
}

export const newBatch = (input: Pick<CatalogBatch, 'batchId' | 'kind' | 'submitted'> & Partial<Pick<CatalogBatch, 'fileName' | 'format' | 'undoOf' | 'total'>>): CatalogBatch => ({
  state: 'validating',
  fileName: null,
  format: null,
  operations: [],
  done: 0,
  total: 0,
  counts: NO_LINES,
  failure: null,
  previewExpiresAt: null,
  applied: null,
  finishedAt: null,
  undoOf: null,
  undoneBy: null,
  reportBytes: null,
  revision: 1,
  ...input,
});

/** RF-BKO-CATBASE-003: only a preview that is ready and in time is applied. */
export function startApplying(batch: CatalogBatch, author: BatchAuthor, now: Date): CatalogBatch {
  if (batch.state !== 'preview-ready') throw new ConflictError('A prévia deste lote ainda não está pronta.', 'batch_not_ready');
  if (batch.previewExpiresAt === null || new Date(batch.previewExpiresAt) <= now) throw new ConflictError('Prévia vencida. Gere uma nova.', 'batch_preview_expired');
  if (batch.counts.valid === 0) throw new DomainError('batch_without_changes', 'Nenhuma linha deste lote muda o catálogo.');
  return { ...batch, state: 'applying', done: 0, applied: author };
}

/** RN-BKO-CATBASE-010. */
export function assertUndoable({ state, kind, finishedAt, undoneBy }: CatalogBatch, now: Date): void {
  if (state !== 'applied' || kind === 'undo' || finishedAt === null) throw new ConflictError('Só um lote aplicado pode ser desfeito.', 'batch_not_undoable');
  if (undoneBy !== null) throw new ConflictError(`Este lote já foi desfeito pelo ${undoneBy}.`, 'batch_already_undone');
  if (now.getTime() - Date.parse(finishedAt) > UNDO_TTL_MS) throw new ConflictError('O prazo de 30 dias para desfazer este lote acabou.', 'batch_undo_expired');
}

/** RN-BKO-CATBASE-009: the items of the suggestions approved together, ready to be applied. */
export const suggestionsBatch = (batchId: string, author: BatchAuthor, lines: number, now: Date): CatalogBatch => ({
  ...newBatch({ batchId, kind: 'suggestions', submitted: author, total: lines }),
  state: 'applying',
  applied: author,
  operations: ['create'],
  counts: { ...NO_LINES, lines, valid: lines, created: lines },
  previewExpiresAt: new Date(now.getTime() + PREVIEW_TTL_MS).toISOString(),
});

export const suggestionLine = (line: number, item: BaseItem): PreviewedLine => ({
  line,
  op: 'create',
  baseFoodId: item.foodId,
  barcode: item.barcode,
  name: item.name,
  result: 'valid',
  errors: [],
  changes: [],
  plan: { revision: { item, change: 'created', changes: [] }, over: null },
});

/** What the lines of a slice add to the counts of the preview. */
export function countPreviewed(counts: BatchCounts, lines: ReadonlyArray<PreviewedLine>): BatchCounts {
  const of = (test: (line: PreviewedLine) => boolean) => lines.filter(test).length;
  const valid = of(({ result }) => result === 'valid');
  const created = of(({ result, plan }) => result === 'valid' && plan?.over === null);
  return {
    ...counts,
    lines: counts.lines + lines.length,
    valid: counts.valid + valid,
    invalid: counts.invalid + of(({ result }) => result === 'invalid'),
    created: counts.created + created,
    updated: counts.updated + valid - created,
    unchanged: counts.unchanged + of(({ result }) => result === 'unchanged'),
    skipped: counts.skipped + of(({ result }) => result === 'skipped'),
  };
}

/** What the reading of the catalog gives the preview of a slice. */
export interface CatalogView {
  /** Items the lines point to, by id. */
  readonly items: ReadonlyMap<string, StoredBaseItem>;
  /** Item each barcode belongs to. */
  readonly owners: ReadonlyMap<string, string>;
  /** Item of each name and brand (`nameKey`). */
  readonly names: ReadonlyMap<string, string>;
}

export const nameKey = ({ name, brand }: { readonly name: string; readonly brand?: string | null | undefined }): string =>
  [name, brand ?? ''].map((text) => text.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()).join('|');

/** Where a rule of the catalog found the problem, with the names of the contract. */
const FIELD_OF_RULE: Readonly<Record<string, string>> = {
  'invalid-food-name': 'name',
  'invalid-brand': 'brand',
  'invalid-barcode': 'barcode',
  'unknown-category': 'category',
  'macros-over-100': 'values',
  'unknown-nutrient': 'nutrients',
  'invalid-serving': 'basis.servingAmount',
  'invalid-measure': 'measures',
  'measure-name-required': 'measures',
  'too-many-measures': 'measures',
  'unknown-allergen': 'allergens',
  'unknown-diet': 'notForDiets',
};

const without = <T>(value: T | null | undefined): T | undefined => value ?? undefined;

const described = (fields: BaseItemChanges | undefined, barcode: string | undefined): DescribedFood | LineError[] => {
  const { name, state, values } = fields ?? {};
  if (name === undefined || state === undefined || values === undefined) {
    return Object.entries({ name, state, values }).flatMap(([field, value]) => (value === undefined ? [{ code: 'required' as const, field }] : []));
  }
  return { ...fields, name, state, values, brand: without(fields?.brand), barcode: without(fields?.barcode) ?? barcode, basis: fields?.basis ?? { kind: 'per100' } };
};

const itemOf = ({ baseFoodId, barcode }: BatchLine, { items, owners }: CatalogView): StoredBaseItem | undefined => {
  const id = baseFoodId ?? (barcode === undefined ? undefined : owners.get(barcode));
  return id === undefined ? undefined : items.get(id);
};

const invalidLine = (line: number, input: Partial<BatchLine>, errors: ReadonlyArray<LineError>, item?: BaseItem): PreviewedLine => ({
  line,
  op: input.op ?? null,
  baseFoodId: item?.foodId ?? input.baseFoodId ?? null,
  barcode: item?.barcode ?? input.barcode ?? null,
  name: item?.name ?? input.fields?.name ?? null,
  result: 'invalid',
  errors,
  changes: [],
});

const OPERATIONS: ReadonlyArray<unknown> = ['create', 'update', 'deactivate', 'reactivate', 'verify'] satisfies BatchOperation[];
const textOf = (value: unknown, shape: RegExp): string | null => (typeof value === 'string' && shape.test(value) ? value : null);

/** A line that does not have the shape of the contract: of what it brought, only what the contract of the preview can show. */
export const malformedLine = (line: number, content: unknown, errors: ReadonlyArray<LineError>): PreviewedLine => {
  const { op, baseFoodId, barcode, fields } = (content ?? {}) as Readonly<Record<string, unknown>>;
  return {
    line,
    op: OPERATIONS.includes(op) ? (op as BatchOperation) : null,
    baseFoodId: textOf(baseFoodId, /^.{1,64}$/s),
    barcode: textOf(barcode, /^\d{8,14}$/),
    name: textOf((fields as { readonly name?: unknown } | null | undefined)?.name, /^.{1,200}$/s),
    result: 'invalid',
    errors,
    changes: [],
  };
};

const revisionOf = (line: BatchLine, stored: StoredBaseItem, nextId: () => string): ItemRevision | undefined => {
  switch (line.op) {
    case 'deactivate':
    case 'reactivate':
      return reviseItem(stored.item, { status: line.op === 'reactivate' ? 'active' : 'inactive' }, false, nextId);
    default:
      return reviseItem(stored.item, line.fields ?? {}, line.op === 'verify', nextId, true);
  }
};

/** RF-BKO-CATBASE-002: what the line would do, with the value it finds and the one it leaves. */
export function previewLine(line: number, input: BatchLine, catalog: CatalogView, nextId: () => string): PreviewedLine {
  const creates = input.op === 'create';
  if (!creates && input.baseFoodId === undefined && input.barcode === undefined) return invalidLine(line, input, [{ code: 'required', field: 'baseFoodId' }]);
  if (input.fields && (input.op === 'deactivate' || input.op === 'reactivate')) return invalidLine(line, input, [{ code: 'invalid', field: 'fields' }]);
  const stored = creates ? undefined : itemOf(input, catalog);
  if (!creates && !stored) return invalidLine(line, input, [{ code: 'not-found', field: null }]);
  const refuse = (code: LineErrorCode, field: string | null) => invalidLine(line, input, [{ code, field }], stored?.item);
  let revision: ItemRevision | undefined;
  try {
    if (stored) revision = revisionOf(input, stored, nextId);
    else {
      if (input.origin === undefined) return refuse('required', 'origin');
      const food = described(input.fields, input.barcode);
      if (Array.isArray(food)) return invalidLine(line, input, food);
      revision = createItem(food, input.origin, input.fields?.status !== 'inactive', nextId);
    }
  } catch (error) {
    if (!(error instanceof DomainError)) throw error;
    return refuse('invalid', FIELD_OF_RULE[error.code] ?? null);
  }
  if (!revision) {
    if (input.op === 'deactivate' || input.op === 'reactivate') return refuse('state', null);
    return { ...invalidLine(line, input, [], stored?.item), result: 'unchanged' };
  }
  const { item, changes } = revision;
  const owner = item.barcode === null ? undefined : catalog.owners.get(item.barcode);
  if (item.barcode !== (stored?.item.barcode ?? null) && owner !== undefined && owner !== item.foodId) return refuse('duplicate-barcode', 'barcode');
  const renamed = !stored || nameKey(stored.item) !== nameKey(item);
  const namesake = renamed ? catalog.names.get(nameKey(item)) : undefined;
  return {
    line,
    op: input.op,
    baseFoodId: item.foodId,
    barcode: item.barcode,
    name: item.name,
    result: 'valid',
    errors: namesake !== undefined && namesake !== item.foodId ? [{ code: 'same-name', field: 'name' }] : [],
    changes,
    plan: { revision, over: stored ? { version: stored.version, loadVersion: stored.loadVersion } : null },
  };
}

/** RN-BKO-CATBASE-010: the item goes back to what it was before the batch; one the batch created is deactivated. */
export function previewUndo(applied: PreviewedLine, entry: HistoryEntry, stored: StoredBaseItem): PreviewedLine {
  const { item, version, loadVersion } = stored;
  const op = entry.previous === null ? 'deactivate' : 'update';
  const base = { line: applied.line, op, baseFoodId: item.foodId, barcode: item.barcode, name: item.name } as const;
  if (version !== entry.version) return { ...base, result: 'skipped', errors: [{ code: 'changed-after-batch', field: null }], changes: [] };
  const revision = revisionTo(item, entry.previous ?? { ...item, active: false });
  if (!revision) return { ...base, result: 'unchanged', errors: [], changes: [] };
  return { ...base, result: 'valid', errors: [], changes: revision.changes, plan: { revision, over: { version, loadVersion } } };
}

/**
 * Lines that repeat another one of the file, by the item they point to or by the barcode they give: only the first counts.
 * Two lines on one item would each be checked against the item as it is now, and the second would undo the first.
 */
export function repeatedLines(contents: ReadonlyArray<unknown>): ReadonlySet<number> {
  const seen = new Set<string>();
  const repeated = new Set<number>();
  contents.forEach((content, i) => {
    const { baseFoodId, barcode, fields } = (content ?? {}) as Partial<BatchLine>;
    const keys = [...(typeof baseFoodId === 'string' ? [`id:${baseFoodId}`] : []), ...new Set([barcode, fields?.barcode].flatMap((code) => (typeof code === 'string' ? [`barcode:${code}`] : [])))];
    if (keys.some((key) => seen.has(key))) repeated.add(i);
    for (const key of keys) seen.add(key);
  });
  return repeated;
}
