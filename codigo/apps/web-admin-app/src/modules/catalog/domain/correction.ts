// The form that corrects an item, and the way back (RF-BKO-CATBASE-005).
import { MACROS, type CatalogItem, type ItemChanges, type ItemRevision, type Macro, type Macros } from './base-catalog.ts';

/** As typed. */
export interface CorrectionForm {
  readonly name: string;
  readonly brand: string;
  readonly values: Readonly<Record<Macro, string>>;
  readonly labelChecked: boolean;
  readonly reason: string;
}
export type CorrectionField = 'name' | 'reason' | Macro;

/** Most the contract takes for each value. */
const MAX: Macros = { kcal: 10_000, proteinG: 1_000, carbsG: 1_000, fatG: 1_000 };

/** With a decimal comma or point; `null` when it is not a number the catalog takes. The catalog keeps one decimal. */
export function typedValue(form: CorrectionForm, macro: Macro): number | null {
  const text = form.values[macro].trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(text)) return null;
  const value = Math.round(Number(text) * 10) / 10;
  return value <= MAX[macro] ? value : null;
}

export const invalidFields = (form: CorrectionForm): readonly CorrectionField[] => [
  ...(form.name.trim() ? [] : (['name'] as const)),
  ...MACROS.filter((macro) => typedValue(form, macro) === null),
  ...(form.reason.trim() ? [] : (['reason'] as const)),
];

const sameValues = (a: Macros, b: Macros): boolean => MACROS.every((macro) => a[macro] === b[macro]);

/** What a valid form changes; `null` when nothing. */
export function correctionOf(item: CatalogItem, form: CorrectionForm): ItemRevision | null {
  const value = (macro: Macro) => typedValue(form, macro) ?? item.values[macro];
  const values: Macros = { kcal: value('kcal'), proteinG: value('proteinG'), carbsG: value('carbsG'), fatG: value('fatG') };
  const name = form.name.trim();
  const brand = form.brand.trim() || null;
  const changes: ItemChanges = {
    ...(name === item.name ? {} : { name }),
    ...(brand === item.brand ? {} : { brand }),
    ...(sameValues(values, item.values) ? {} : { values }),
  };
  const nothing = Object.keys(changes).length === 0;
  if (nothing && (item.verified || !form.labelChecked)) return null;
  // The API asks for a field even when only the seal is given.
  return { itemId: item.id, version: item.version, changes: nothing ? { values } : changes, labelChecked: form.labelChecked, reason: form.reason.trim() };
}

/** Takes the item back to how it was before the revision; `null` when that cannot be done: only a new value takes the seal off. */
export function undoOf(item: CatalogItem, { changes, labelChecked }: ItemRevision, savedVersion: number, reason: string): ItemRevision | null {
  const newValues = changes.values !== undefined && !sameValues(changes.values, item.values);
  if (labelChecked && !item.verified && !newValues) return null;
  return {
    itemId: item.id,
    version: savedVersion,
    changes: {
      ...(changes.name === undefined ? {} : { name: item.name }),
      ...(changes.brand === undefined ? {} : { brand: item.brand }),
      ...(changes.values === undefined ? {} : { values: item.values }),
      ...(changes.status === undefined ? {} : { status: item.status }),
    },
    // The seal was given for the values that come back.
    labelChecked: item.verified && newValues,
    reason,
  };
}
