// The file of a batch (RN-BKO-CATBASE-006): CSV of the official model or JSON Lines, up to 10,000 lines. Both become the same
// lines, the ones of `CMD-AdminSubmitCatalogBatch`, still to be checked one by one.
import { parseCsv, plainText } from './csv.ts';
import { OPTIONAL_NUTRIENTS } from './reference-data.ts';

export type BatchFormat = 'csv' | 'jsonl';
export const MAX_LINES = 10_000;
export const MAX_FILE_BYTES = 20 * 1024 * 1024;

/** Why a file is refused as a whole, with the column that is missing or unknown. */
export interface BatchFailure {
  readonly code: 'too-many-lines' | 'file-too-large' | 'missing-column' | 'unknown-column' | 'unreadable-file' | 'internal';
  readonly field: string | null;
}

export interface FileLine {
  /** Where it is in the file, as an editor or a spreadsheet numbers it. */
  readonly line: number;
  readonly content: unknown;
}

export type ParsedFile = { readonly lines: ReadonlyArray<FileLine> } | { readonly failure: BatchFailure };

const refused = (code: BatchFailure['code'], field: string | null = null): ParsedFile => ({ failure: { code, field } });

type Row = ReadonlyMap<string, string>;
type Read = (text: string) => unknown;

const NUTRIENT_COLUMN = /^nutrients\.(.+)$/;
const FIELD_COLUMNS = ['name', 'brand', 'state', 'category', 'status'] as const;
const VALUE_COLUMNS = ['kcal', 'proteinG', 'carbsG', 'fatG'] as const;
const LIST_COLUMNS = ['allergens', 'notForDiets'] as const;

/** Columns of the official model. One row per item; an empty cell says nothing about the field. */
export const MODEL_COLUMNS: ReadonlyArray<string> = [
  'op',
  'baseFoodId',
  'barcode',
  'origin',
  ...FIELD_COLUMNS,
  'servingAmount',
  ...VALUE_COLUMNS,
  ...OPTIONAL_NUTRIENTS.map((id) => `nutrients.${id}`),
  'measures',
  ...LIST_COLUMNS,
];

const NEEDED_TO_CREATE = ['origin', 'name', 'state', ...VALUE_COLUMNS];

/** What is not a number stays as text, and the check of the line says so. A `;` file comes from a locale with decimal commas. */
const numberReader =
  (decimalComma: boolean): Read =>
  (text) => {
    const value = Number(decimalComma ? text.replace(',', '.') : text);
    return Number.isFinite(value) ? value : text;
  };

const listOf = (text: string): string[] => text.split('|').map((item) => item.trim()).filter((item) => item !== '');

/** `serving=30 | custom=170=Pote`: kind, grams or milliliters, and the name when it has one. */
const measuresOf = (text: string, number: Read) =>
  listOf(text).map((item) => {
    const [kind = '', amount = '', ...name] = item.split('=');
    return { kind: kind.trim(), baseAmount: number(amount.trim()), ...(name.length > 0 ? { name: name.join('=').trim() } : {}) };
  });

const pick = (row: Row, columns: ReadonlyArray<string>, read: Read = (text) => text): Record<string, unknown> =>
  Object.fromEntries(columns.flatMap((column) => (row.has(column) ? [[column, read(row.get(column)!)]] : [])));

const lineOf = (row: Row, number: Read): Record<string, unknown> => {
  const values = pick(row, VALUE_COLUMNS, number);
  const nutrients = [...row].flatMap(([column, text]) => {
    const id = NUTRIENT_COLUMN.exec(column)?.[1];
    return id === undefined ? [] : [[id, number(text)] as const];
  });
  const fields = {
    ...pick(row, FIELD_COLUMNS),
    // Next to an id, the code is a field of the item; alone, it is what finds the item.
    ...(row.has('baseFoodId') ? pick(row, ['barcode']) : {}),
    ...(row.has('servingAmount') ? { basis: { kind: 'perServing', servingAmount: number(row.get('servingAmount')!) } } : {}),
    ...(Object.keys(values).length > 0 ? { values } : {}),
    ...(nutrients.length > 0 ? { nutrients: Object.fromEntries(nutrients) } : {}),
    ...(row.has('measures') ? { measures: measuresOf(row.get('measures')!, number) } : {}),
    ...pick(row, LIST_COLUMNS, listOf),
  };
  return {
    ...pick(row, row.has('baseFoodId') ? ['op', 'baseFoodId', 'origin'] : ['op', 'barcode', 'origin']),
    // Only these take fields: the export has every column, and a row of it can become a `deactivate` as it is.
    ...(Object.keys(fields).length > 0 && ['create', 'update', 'verify'].includes(row.get('op') ?? '') ? { fields } : {}),
  };
};

const readCsv = (text: string): ParsedFile => {
  const { rows, delimiter } = parseCsv(text);
  const [header, ...records] = rows.map((cells, i) => ({ line: i + 1, cells })).filter(({ cells }) => cells.some((cell) => cell !== ''));
  if (!header || records.length === 0) return refused('unreadable-file');
  const columns = header.cells.map((cell) => cell.trim());
  const unknown = columns.find((column, i) => !MODEL_COLUMNS.includes(column) || columns.indexOf(column) !== i);
  if (unknown !== undefined) return refused('unknown-column', unknown.slice(0, 60) || null);
  const opColumn = columns.indexOf('op');
  const creates = records.some(({ cells }) => cells[opColumn]?.trim() === 'create');
  const needed = ['op', ...(columns.includes('baseFoodId') ? [] : ['barcode']), ...(creates ? NEEDED_TO_CREATE : [])];
  const missing = needed.find((column) => !columns.includes(column));
  if (missing !== undefined) return refused('missing-column', missing);
  if (records.length > MAX_LINES) return refused('too-many-lines');
  const number = numberReader(delimiter === ';');
  return {
    lines: records.map(({ line, cells: record }) => {
      const cells = record.map((cell, column) => [columns[column] ?? '', plainText(cell)] as const);
      return { line, content: lineOf(new Map(cells.filter(([column, cell]) => column !== '' && cell !== '')), number) };
    }),
  };
};

const readJsonLines = (text: string): ParsedFile => {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split('\n')
    .map((content, i) => ({ line: i + 1, content: content.trim() }))
    .filter(({ content }) => content !== '');
  if (lines.length === 0) return refused('unreadable-file');
  if (lines.length > MAX_LINES) return refused('too-many-lines');
  try {
    return { lines: lines.map(({ line, content }) => ({ line, content: JSON.parse(content) as unknown })) };
  } catch {
    return refused('unreadable-file');
  }
};

export function readBatchFile(bytes: Uint8Array, format: BatchFormat): ParsedFile {
  if (bytes.byteLength > MAX_FILE_BYTES) return refused('file-too-large');
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return format === 'csv' ? readCsv(text) : readJsonLines(text);
  } catch {
    return refused('unreadable-file');
  }
}
