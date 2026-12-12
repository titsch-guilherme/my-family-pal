// Display of values, dates and measure names in the UI language (RNF-I18N-001). Catalog measures show one decimal
// ("81,4 kg", "86,0 kg"); targets and free performance units show the shortest form ("78 kg", "2.000 m").

import { uiLocale } from '@mfp/web-navigation';
import { measureById, unitSymbol, type MeasureDef } from '../../../domain/measures.ts';

const formats = new Map<string, Intl.NumberFormat>();
const numberFormat = (min: number, max: number) => {
  const key = `${uiLocale()}:${min}:${max}`;
  let f = formats.get(key);
  if (!f) formats.set(key, (f = new Intl.NumberFormat(uiLocale(), { minimumFractionDigits: min, maximumFractionDigits: max })));
  return f;
};

const CATALOG_UNITS = new Set(['kg', 'cm', 'mm', 'percent']);

/** One fixed decimal for catalog units, shortest (up to two decimals) otherwise or when `short`. */
export const formatNumber = (value: number, unit: string, short = false): string =>
  CATALOG_UNITS.has(unit) && !short ? numberFormat(1, 1).format(value) : numberFormat(0, 2).format(value);

/** "81,4 kg", "14,9%", "2.000 m". */
export function formatValue(value: number, unit: string, short = false): string {
  const n = formatNumber(value, unit, short);
  return unit === 'percent' ? `${n}${unitSymbol(unit)}` : `${n} ${unitSymbol(unit)}`;
}

/** Signed difference with a true minus sign ("−1,5 cm"). */
export function formatDelta(delta: number, unit: string): string {
  const text = formatValue(Math.abs(delta), unit);
  return delta < 0 ? `−${text}` : delta > 0 ? `+${text}` : text;
}

/** Short date: "8 dez" (pt-BR) / "Dec 8" (en-US). */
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

export const lowerFirst = (text: string): string => (text ? text.charAt(0).toLocaleLowerCase(uiLocale()) + text.slice(1) : text);

/** Number for an input field ("81,4"). */
export const inputNumber = (value: number, unit: string): string => formatNumber(value, unit);
