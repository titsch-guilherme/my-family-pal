// How a field of an item and its value are written, in the history.
import { MACROS } from '../../../domain/base-catalog.ts';
import { ALLERGENS, CATEGORIES, DIETS, NUTRIENTS, type ReferenceNames } from '../../../domain/reference-names.generated.ts';
import { macroName, nameIn, numberText, t } from './texts.ts';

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
