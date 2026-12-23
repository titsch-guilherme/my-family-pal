// Display of the guided session in the UI language (RNF-I18N-001): loads ("14 kg", "19,5 kg"), clocks ("1:00",
// "32:14"), dates ("2 de dezembro", "4/11") and lists ("12, 12, 12 e 10"). Texts come from the catalog (`t`).

import { uiLocale } from '@mfp/web-navigation';
import { equipmentName, muscleName } from '../../../domain/exercises.ts';
import type { Equipment, Muscle } from '../../../domain/workouts.ts';
import { loadUnitLabel, shownLoad } from './load-unit.ts';
import { t } from './texts.ts';

const formats = new Map<string, Intl.NumberFormat>();
const numberFormat = (max: number, grouping = true) => {
  const key = `${uiLocale()}:${max}:${grouping}`;
  let f = formats.get(key);
  if (!f) formats.set(key, (f = new Intl.NumberFormat(uiLocale(), { maximumFractionDigits: max, useGrouping: grouping })));
  return f;
};

/** "14", "17,5", "23,75" (the value of an input or a cell): what was typed, up to two decimals (DEC-525). */
export const formatNumber = (n: number): string => numberFormat(2, false).format(n);
/** "14 kg", "23,75 kg", "6.418 kg", or in lb for whoever uses lb ("30,9 lb", RN-SAU-EXECUCAO-016). */
export const formatKg = (kg: number): string => `${numberFormat(2).format(shownLoad(kg))} ${loadUnitLabel()}`;
/** The number of a load in the unit in use, as an input shows it ("14", "30,9"). */
export const formatLoad = (kg: number): string => formatNumber(shownLoad(kg));

/** What the service takes in a set (FinishWorkoutSession): outside it, saving would refuse the whole workout. */
export const repsAccepted = (n: number): boolean => n >= 1 && n <= 200;
export const secondsAccepted = (n: number): boolean => n >= 1 && n <= 7200;
export const loadAccepted = (kg: number): boolean => kg >= 0 && kg <= 999;

/** Parses what the person typed ("17,5", "17.5"); null when it is not a number. */
export function parseNumber(text: string): number | null {
  const clean = text.trim().replace(/\s/g, '').replace(',', '.');
  if (!clean) return null;
  const n = Number(clean);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** "1:00", "2:30" (rest). */
export const formatRest = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.max(0, seconds) % 60).padStart(2, '0')}`;

/** "32:14", "1:02:03" (time since the start). */
export function formatElapsed(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

const localDate = (iso: string) => new Date(iso.length <= 10 ? `${iso}T12:00:00` : iso);

/** "2 de dezembro" / "December 2". */
export const formatLongDate = (iso: string): string => new Intl.DateTimeFormat(uiLocale(), { day: 'numeric', month: 'long' }).format(localDate(iso));

/** "terça-feira, 8 de dezembro" / "Tuesday, December 8". */
export const formatWeekdayDate = (ms: number): string => new Intl.DateTimeFormat(uiLocale(), { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(ms));

/** "4/11" (pt-BR) / "11/4" (en-US). */
export function formatDayMonth(iso: string): string {
  const d = localDate(iso);
  return uiLocale() === 'pt-BR' ? `${d.getDate()}/${d.getMonth() + 1}` : `${d.getMonth() + 1}/${d.getDate()}`;
}

/** "19:10". */
/** "7:42" (no leading zero), as the prototypes write a time of day in a sentence. */
export const formatShortTime = (iso: string): string => new Intl.DateTimeFormat(uiLocale(), { hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
export const formatTime = (iso: string): string => new Intl.DateTimeFormat(uiLocale(), { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

/** "12, 12, 12 e 10". */
export const listAnd = (items: ReadonlyArray<string>): string => new Intl.ListFormat(uiLocale(), { type: 'conjunction' }).format(items);
/** "Costas, peito" (a plain enumeration, as the prototypes write the muscles). */
export const listComma = (items: ReadonlyArray<string>): string => items.join(', ');

const lowerFirst = (s: string): string => s.charAt(0).toLocaleLowerCase(uiLocale()) + s.slice(1);
const upperFirst = (s: string): string => s.charAt(0).toLocaleUpperCase(uiLocale()) + s.slice(1);

/** "Costas, peito" from the muscles of the exercise (two at most). */
export const musclesText = (muscles: ReadonlyArray<Muscle>): string =>
  upperFirst(listComma([...new Set(muscles)].slice(0, 2).map((m) => lowerFirst(muscleName(m, uiLocale())))));

/** "halteres em par". */
export const equipmentText = (equipment: Equipment): string => lowerFirst(equipmentName(equipment, uiLocale()));
