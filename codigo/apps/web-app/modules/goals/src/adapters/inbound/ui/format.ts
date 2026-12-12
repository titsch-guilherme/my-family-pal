// Display of values, dates and measure names in the UI language (RNF-I18N-001). Catalog measures show one decimal
// ("81,4 kg", "86,0 kg"); targets and free performance units show the shortest form ("78 kg", "2.000 m").

import { uiLocale } from '@mfp/web-navigation';
import { measureById, unitSymbol, type MeasureDef } from '../../../domain/measures.ts';
import { t } from './texts.ts';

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
