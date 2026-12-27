// How a field of an item and its value are written, in the history and in the lines of a batch.
import { MACROS, type FieldChange } from '../../../domain/base-catalog.ts';
import { ALLERGENS, CATEGORIES, DIETS, NUTRIENTS, type ReferenceNames } from '../../../domain/reference-names.generated.ts';
import { macroName, macroUnit, nameIn, numberText, t } from './texts.ts';

const LABEL: Readonly<Record<string, () => string>> = {
  name: () => t.opsCatalog.name,
  brand: () => t.opsCatalog.brand,
  barcode: () => t.opsCatalog.barcode,
  category: () => t.opsCatalog.category,
};
const NAMES: Readonly<Record<string, ReferenceNames>> = { category: CATEGORIES, allergens: ALLERGENS, notForDiets: DIETS };
const NUTRIENT = 'nutrients.';

const macroOf = (field: string) => MACROS.find((macro) => field === macro || field === `values.${macro}`);

/** Empty for a field with no name on the screens. */
export const fieldName = (field: string): string => {
  const macro = macroOf(field);
  if (macro) return macroName(macro);
  return field.startsWith(NUTRIENT) ? nameIn(NUTRIENTS, field.slice(NUTRIENT.length)) : (LABEL[field]?.() ?? '');
};

const written = (value: unknown, names?: ReferenceNames): string => {
  if (Array.isArray(value)) return value.map((one) => written(one, names)).join(', ') || '—';
  if (typeof value === 'number') return numberText(value);
  // A serving of the item.
  if (typeof value === 'object' && value !== null && 'kind' in value) return 'name' in value ? String(value.name) : String(value.kind);
  if (typeof value !== 'string' || value === '') return '—';
  return names ? nameIn(names, value) : value;
};
export const fieldValue = (field: string, value: unknown): string => written(value, NAMES[field]);

const LINE_LABEL: Readonly<Record<string, () => string>> = {
  origin: () => t.opsCatalog.origin,
  measures: () => t.opsCatalog.serving,
  'basis.servingAmount': () => t.opsCatalog.serving,
  status: () => t.ops.status,
  verified: () => t.opsCatalog.verified,
};
const STATUS: Readonly<Record<string, () => string>> = { active: () => t.ops.statusActive, inactive: () => t.ops.statusDeactivated };

/** `Energia (kcal/100 g)`. Another field with no name shows as the column of the file, which is where it is corrected. */
export const lineField = (field: string): string => {
  const macro = macroOf(field);
  return macro ? `${macroName(macro)} (${macroUnit(macro)}/100 g)` : fieldName(field) || (LINE_LABEL[field]?.() ?? field);
};
export const lineValue = ({ field }: FieldChange, value: unknown): string => {
  if (field === 'verified') return value === true ? '✓' : '—';
  if (field === 'status' && typeof value === 'string') return STATUS[value]?.() ?? value;
  return fieldValue(field, value);
};
