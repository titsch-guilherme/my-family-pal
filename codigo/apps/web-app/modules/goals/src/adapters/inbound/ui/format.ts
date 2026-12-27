// Display of values, dates and measure names in the UI language (RNF-I18N-001). Catalog measures show one decimal
// ("81,4 kg", "86,0 kg"); targets and free performance units show the shortest form ("78 kg", "2.000 m").

import { effectiveUnits, getMemberPreferences, shownFromSi, subscribeMemberPreferences, toSi, uiLocale } from '@mfp/web-navigation';
import { useState, useSyncExternalStore } from 'react';
import { measureById, unitSymbol, type MeasureDef } from '../../../domain/measures.ts';
import { t } from './texts.ts';

const formats = new Map<string, Intl.NumberFormat>();
const numberFormat = (min: number, max: number) => {
  const key = `${uiLocale()}:${min}:${max}`;
  let f = formats.get(key);
  if (!f) formats.set(key, (f = new Intl.NumberFormat(uiLocale(), { minimumFractionDigits: min, maximumFractionDigits: max })));
  return f;
};

const CATALOG_UNITS = new Set(['kg', 'cm', 'mm', 'percent', 'lb', 'in']);

/* Units of whoever uses the app (RF-SAU-PROGRESSO-009, RN-SAU-PROGRESSO-012): body weight in kg or lb, body measures
   in cm or in. The service keeps kg and cm with two decimals; %, mm (skinfolds) and performance units never change. */

/** The unit a value kept in `unit` is shown in: "kg" → "lb" for whoever uses lb; other units as they are. */
export function shownUnit(unit: string): string {
  if (unit !== 'kg' && unit !== 'cm') return unit;
  const units = effectiveUnits(getMemberPreferences().preferences.units?.value, uiLocale());
  return unit === 'kg' ? units.bodyWeight : units.bodyMeasures;
}

/** A value kept in `unit`, as the screen shows it: 82,4 kg → 181,7 (lb). */
export function toShown(value: number, unit: string): number {
  const shown = shownUnit(unit);
  return shown === unit ? value : shownFromSi(value, shown as 'lb' | 'in');
}

/** A value typed on the screen, as kept in `unit` with two decimals: 180 (lb) → 81,65 kg. */
export function toStored(value: number, unit: string): number {
  const shown = shownUnit(unit);
  return shown === unit ? value : toSi(value, shown as 'lb' | 'in');
}

/** Symbol of the unit a value kept in `unit` is shown in ("kg", "lb", "%"). */
export const shownSymbol = (unit: string): string => unitSymbol(shownUnit(unit));

const unitsChoice = () => getMemberPreferences().preferences.units?.value ?? null;
/** Re-renders the screen when the units change (another tab, or the preference read after the screen opened). */
export const useUnitsChoice = (): unknown => useSyncExternalStore(subscribeMemberPreferences, unitsChoice, unitsChoice);

/** Calls `restart` when the units change with a form open (the preference read after it, or another tab): a number typed in
 * kg would become pounds. The form goes back to the value it opened with, in the new unit; a field that opened empty is
 * empty again. `changed` tells whether what is kept in a unit is now typed in another: weight and measures have a
 * preference each. */
export function useUnitsChange(restart: (changed: (unit: string) => boolean) => void): void {
  useUnitsChoice();
  const kg = shownUnit('kg');
  const cm = shownUnit('cm');
  const [seen, setSeen] = useState({ kg, cm });
  if (kg === seen.kg && cm === seen.cm) return;
  setSeen({ kg, cm });
  restart((unit) => (unit === 'kg' && kg !== seen.kg) || (unit === 'cm' && cm !== seen.cm));
}

/** A number already in the shown unit: one fixed decimal for catalog units, shortest (up to two decimals) otherwise. */
export const formatShownNumber = (value: number, unit: string, short = false): string =>
  CATALOG_UNITS.has(unit) && !short ? numberFormat(1, 1).format(value) : numberFormat(0, 2).format(value);

/** A value kept in `unit`, in the unit of whoever uses the app: "81,4 kg", "179,5 lb". */
export const formatNumber = (value: number, unit: string, short = false): string => formatShownNumber(toShown(value, unit), shownUnit(unit), short);

/** A number already in the shown unit, with its symbol. */
export function formatShown(value: number, unit: string, short = false): string {
  const n = formatShownNumber(value, unit, short);
  return unit === 'percent' ? `${n}${unitSymbol(unit)}` : `${n} ${unitSymbol(unit)}`;
}

/** "81,4 kg", "14,9%", "2.000 m", "179,5 lb". */
export const formatValue = (value: number, unit: string, short = false): string => formatShown(toShown(value, unit), shownUnit(unit), short);

/** Signed difference with a true minus sign ("−1,5 cm"). */
export function formatDelta(delta: number, unit: string): string {
  const text = formatValue(Math.abs(delta), unit);
  return delta < 0 ? `−${text}` : delta > 0 ? `+${text}` : text;
}

/** Short date: "8 dez" (pt-BR) / "Dec 8" (en-US). */
/** Local calendar date (YYYY-MM-DD) of a UTC instant (createdAt, statusChangedAt; DEC-050). */
export function localDateOf(instant: string): string {
  const d = new Date(instant);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Local clock time of a UTC instant, "7:42" (no leading zero, 24 h). */
export function formatTimeOf(instant: string): string {
  const d = new Date(instant);
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatDate(iso: string): string {
  const date = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  const parts = new Intl.DateTimeFormat(uiLocale(), { day: 'numeric', month: 'short', timeZone: 'UTC' }).formatToParts(date);
  const day = parts.find((p) => p.type === 'day')?.value ?? '';
  const month = (parts.find((p) => p.type === 'month')?.value ?? '').replace('.', '');
  return uiLocale() === 'pt-BR' ? `${day} ${month}` : `${month} ${day}`;
}

export const measureName = (measureId: string | null | undefined): string => measureById(measureId)?.name[uiLocale()] ?? '';
export const howToOf = (measure: MeasureDef | undefined): string => measure?.howTo[uiLocale()] ?? '';

/** Name of what a goal or an entry measures: the catalog measure or the free performance name. */
export const subjectName = (item: { readonly measureId?: string | null; readonly performanceName?: string | null }): string =>
  item.measureId ? measureName(item.measureId) : (item.performanceName ?? '');

/* pt-BR grammar of measure names (the catalog note of goals.defaultNameMeasure): the article of a measure
   ("a cintura", "o braço contraído direito", "os ombros"). Keyed by the first word of the ART-MEDIDAS name. */
const PT_FEMININE = new Set(['cintura', 'coxa', 'gordura', 'panturrilha']);
const PT_PLURAL = new Set(['ombros']);
const firstWord = (text: string) => text.split(' ')[0]!.toLocaleLowerCase('pt-BR');

/** Name of a skinfold as a title ("Dobra da coxa"): one catalog key per site (DEC-040); other measures keep their name. */
export function skinfoldTitle(measureId: string | null | undefined): string {
  const p = t.progress;
  const byId: Readonly<Record<string, string>> = {
    'skinfold-chest': p.skinfoldChest,
    'skinfold-midaxillary': p.skinfoldMidaxillary,
    'skinfold-triceps': p.skinfoldTriceps,
    'skinfold-subscapular': p.skinfoldSubscapular,
    'skinfold-abdominal': p.skinfoldAbdominal,
    'skinfold-suprailiac': p.skinfoldSuprailiac,
    'skinfold-thigh': p.skinfoldThigh,
  };
  return (measureId && byId[measureId]) || measureName(measureId);
}

/** A measure as the subject of a suggested goal name: "a cintura", "a dobra abdominal" (pt-BR); "waist" (en-US). */
export function measureSubject(measureId: string | null | undefined): string {
  const m = measureById(measureId);
  if (!m) return '';
  const name = measureName(measureId);
  if (uiLocale() !== 'pt-BR') return name.toLocaleLowerCase('en-US');
  if (m.group === 'skinfold') return `a ${lowerFirst(skinfoldTitle(measureId))}`;
  const w = firstWord(name);
  const article = PT_PLURAL.has(w) ? 'os' : PT_FEMININE.has(w) ? 'a' : 'o';
  return `${article} ${lowerFirst(name)}`;
}

export const lowerFirst = (text: string): string => (text ? text.charAt(0).toLocaleLowerCase(uiLocale()) + text.slice(1) : text);

/** Number for an input field ("81,4"). */
export const inputNumber = (value: number, unit: string): string => formatNumber(value, unit);
