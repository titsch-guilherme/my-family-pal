// The fields of quick calories (RN-ALI-DIARIO-011), shared by "Calorias rápidas" (RF-ALI-DIARIO-007) and "Alterar
// registro" (RF-ALI-DIARIO-020). Each value is typed on its own: none is recomputed from the others (RN-ALI-DIARIO-023).

import { Field } from '@mfp/ui';
import { withoutThousands } from '@mfp/web-navigation';
import { useState } from 'react';
import type { DiaryChanges, DiaryEntry } from '../../../../domain/diary.ts';
import type { Macros } from '../../../../domain/food.ts';
import { fieldQuantity } from '../format.ts';
import { t } from '../texts.ts';
import { kcal } from './diary-format.ts';

export type QuickTexts = Record<'name' | keyof Macros, string>;

const EMPTY: QuickTexts = { name: '', kcal: '', carbsG: '', proteinG: '', fatG: '' };
const MACROS = ['carbsG', 'proteinG', 'fatG'] as const;

const parseNumber = (text: string): number | null => {
  if (text.trim() === '') return null;
  const n = Number(withoutThousands(text).replace(',', '.'));
  return Number.isFinite(n) ? n : Number.NaN;
};

const kcalOk = (text: string) => {
  const k = parseNumber(text);
  return k !== null && Number.isInteger(k) && k >= 1 && k <= 5000;
};

const macroOk = (text: string) => {
  const v = parseNumber(text);
  return v === null || (v >= 0 && v <= 500);
};

/** Grams with one decimal, as the contract keeps them; blank is a macro without a value, kept as 0. */
const macroValue = (text: string) => Math.round((parseNumber(text) ?? 0) * 10) / 10;

export const quickValid = (texts: QuickTexts) => kcalOk(texts.kcal) && MACROS.every((m) => macroOk(texts[m])) && texts.name.trim().length <= 60;

export const quickValues = (texts: QuickTexts): Macros => ({
  kcal: parseNumber(texts.kcal) ?? 0,
  carbsG: macroValue(texts.carbsG),
  proteinG: macroValue(texts.proteinG),
  fatG: macroValue(texts.fatG),
});

/** What the macros would give (4, 4 and 9 kcal per gram), rounded to 10, only when it is more than the calories typed by over 10% and over 10 kcal; else null. */
export function kcalOfMacrosAbove(texts: QuickTexts): number | null {
  if (!quickValid(texts)) return null;
  const { kcal: typed, carbsG, proteinG, fatG } = quickValues(texts);
  // In tenths of a gram, so that 0.1 g steps add up exactly at the limit.
  const macros = (Math.round(carbsG * 10) * 4 + Math.round(proteinG * 10) * 4 + Math.round(fatG * 10) * 9) / 10;
  const over = macros - typed;
  return over > 10 && over > typed / 10 ? Math.round(macros / 10) * 10 : null;
}

/** The recorded values in the fields; a macro kept as 0 shows blank (RN-ALI-DIARIO-023). */
export const quickTexts = ({ name, values }: Pick<DiaryEntry, 'name' | 'values'>): QuickTexts => {
  const macro = (v: number) => (v === 0 ? '' : fieldQuantity(v));
  return { name, kcal: fieldQuantity(values.kcal), carbsG: macro(values.carbsG), proteinG: macro(values.proteinG), fatG: macro(values.fatG) };
};

/** Only what the person changed: an absent field stays as it is, and null or 0 would erase it. */
export function quickChanges(entry: Pick<DiaryEntry, 'name' | 'values'>, texts: QuickTexts): Pick<DiaryChanges, 'quick' | 'quickName'> {
  const start = quickTexts(entry);
  const values = quickValues(texts);
  const quick = Object.fromEntries((['kcal', ...MACROS] as const).filter((k) => texts[k] !== start[k] && values[k] !== entry.values[k]).map((k) => [k, values[k]]));
  const name = texts.name.trim();
  return { ...(name !== entry.name ? { quickName: name || null } : {}), ...(Object.keys(quick).length > 0 ? { quick } : {}) };
}

export const useQuickTexts = (start: QuickTexts = EMPTY) => {
  const [texts, setTexts] = useState(start);
  return { texts, set: (key: keyof QuickTexts, value: string) => setTexts((now) => ({ ...now, [key]: value })) };
};

/** Prototype order: the calories first, the description under them, then the macros. */
export function QuickFields({ texts, set, showErrors }: ReturnType<typeof useQuickTexts> & { readonly showErrors: boolean }) {
  const macro = (key: (typeof MACROS)[number], label: string) => (
    <Field label={label} optionalLabel={t.nutrition.optional} unit="g" inputMode="decimal" value={texts[key]} onChange={(e) => set(key, e.target.value)} error={showErrors && !macroOk(texts[key]) ? t.addFood.macroLimit : undefined} />
  );
  const above = kcalOfMacrosAbove(texts);
  return (
    <>
      <Field label={t.nutrition.calories} unit="kcal" inputMode="numeric" value={texts.kcal} onChange={(e) => set('kcal', e.target.value)} error={showErrors && !kcalOk(texts.kcal) ? t.addFood.quickLimit : undefined} />
      <Field label={t.addFood.description} optionalLabel={t.nutrition.optional} help={t.addFood.descriptionHint} maxLength={60} value={texts.name} onChange={(e) => set('name', e.target.value)} />
      <div className="mfp-nutri-fields">
        {macro('carbsG', t.nutrition.carbs)}
        {macro('proteinG', t.nutrition.protein)}
        {macro('fatG', t.nutrition.fat)}
      </div>
      {/* It only tells: the calories typed count, and nothing stops saving (RN-ALI-DIARIO-023). */}
      <p className="mfp-nutri-note" role="status" hidden={above === null}>
        {above === null ? '' : t.addFood.macrosAbove(kcal(above))}
      </p>
    </>
  );
}
