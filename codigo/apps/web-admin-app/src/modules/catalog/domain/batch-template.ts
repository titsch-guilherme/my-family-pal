// The model of a batch file (RN-BKO-CATBASE-006): one row per item, and the operation in each row. The columns are the ones the
// service reads (`MODEL_COLUMNS` of `batch-file.ts`, servico-alimentacao); an empty cell says nothing about the field.
import { MACROS } from './base-catalog.ts';

export const TEMPLATES = ['nutrients', 'create', 'verify', 'activation'] as const;
export type Template = (typeof TEMPLATES)[number];

const NUTRIENTS = ['fiber', 'sugars', 'added-sugars', 'saturated-fat', 'unsaturated-fat', 'trans-fat', 'cholesterol', 'sodium', 'potassium'].map((id) => `nutrients.${id}`);
const POINTER = ['op', 'baseFoodId', 'barcode'];
const VALUES = ['servingAmount', ...MACROS, ...NUTRIENTS, 'measures'];

const COLUMNS: Readonly<Record<Template, readonly string[]>> = {
  nutrients: [...POINTER, ...VALUES],
  create: ['op', 'barcode', 'origin', 'name', 'brand', 'state', 'category', ...VALUES, 'allergens', 'notForDiets'],
  verify: POINTER,
  activation: POINTER,
};
/** Rows to fill in: each one shows an operation. */
const ROWS: Readonly<Record<Template, readonly Readonly<Record<string, string>>[]>> = {
  nutrients: [{ op: 'update' }],
  create: [{ op: 'create', origin: 'team', state: 'solid' }],
  verify: [{ op: 'verify' }],
  activation: [{ op: 'deactivate' }, { op: 'reactivate' }],
};

export const templateFile = (template: Template): { readonly fileName: string; readonly content: string } => {
  const columns = COLUMNS[template];
  const rows = ROWS[template].map((row) => columns.map((column) => row[column] ?? ''));
  return { fileName: `${template}.csv`, content: `${[columns, ...rows].map((cells) => cells.join(',')).join('\r\n')}\r\n` };
};
