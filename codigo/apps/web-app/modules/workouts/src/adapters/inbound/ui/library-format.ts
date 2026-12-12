// Display of the library and the plan in the UI language (RNF-I18N-001): loads, durations, rests, set targets, muscle
// groups and dates. Numbers, dates, weekdays and lists use Intl; the words come from the text catalog.

import { uiLocale } from '@mfp/web-navigation';
import { equipmentName, logTypeName, muscleName } from '../../../domain/exercises.ts';
import { daysBetween, setsSummary } from '../../../domain/plan.ts';
import type { Equipment, ExerciseSummary, LogType, Muscle, SetTarget, Weekday, WorkoutExercise } from '../../../domain/workouts.ts';
import { t } from './texts.ts';

const locale = () => uiLocale();

export const num = (value: number, max = 1): string => new Intl.NumberFormat(locale(), { maximumFractionDigits: max }).format(value);
export const kg = (value: number): string => `${num(value)} ${t.health.unitKg}`;
export const list = (items: ReadonlyArray<string>): string => new Intl.ListFormat(locale(), { type: 'conjunction' }).format(items);
export const lowerFirst = (text: string): string => (text ? text.charAt(0).toLocaleLowerCase(locale()) + text.slice(1) : text);
export const upperFirst = (text: string): string => (text ? text.charAt(0).toLocaleUpperCase(locale()) + text.slice(1) : text);
/** "a · b · c" with the catalog's separator. */
export const dot = (...parts: ReadonlyArray<string | null | undefined | false>): string =>
  parts.filter((p): p is string => !!p).reduce((acc, p) => (acc ? t.health.joinDot(acc, p) : p), '');

export const muscle = (m: Muscle): string => muscleName(m, locale() as 'pt-BR' | 'en-US');
export const equipment = (e: Equipment): string => equipmentName(e, locale() as 'pt-BR' | 'en-US');
export const logType = (l: LogType): string => logTypeName(l, locale() as 'pt-BR' | 'en-US');

/** "Costas · bíceps · halter único": the first two muscles and the equipment of a list row. */
export function exerciseMeta(e: ExerciseSummary): string {
  const secondary = (e.secondaryMuscles ?? []).filter((m) => !e.primaryMuscles.includes(m));
  return dot(e.primaryMuscles.map((m, i) => (i === 0 ? muscle(m) : lowerFirst(muscle(m)))).join(', '), secondary.map((m) => lowerFirst(muscle(m))).join(', ') || null, lowerFirst(equipment(e.equipment)));
}

/** "Quadríceps, glúteos · halter único": the primary muscles and the equipment (the swap sheet of the plan). */
export function exerciseMetaShort(e: ExerciseSummary): string {
  return dot(e.primaryMuscles.map((m, i) => (i === 0 ? muscle(m) : lowerFirst(muscle(m)))).join(', '), lowerFirst(equipment(e.equipment)));
}

/** "1 h 02", "1 h", "58 min". */
export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return t.health.durationMinutes(m);
  return m === 0 ? t.health.durationHours(h) : t.health.durationHoursMinutes(h, String(m).padStart(2, '0'));
}

/** Rest as a clock: "1:30". */
export const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Parses "1:30", "90" or "1,5" (minutes) into seconds; null when it is not a time. */
export function parseClock(text: string): number | null {
  const s = text.trim();
  const m = /^(\d{1,2}):(\d{1,2})$/.exec(s);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 60) : null;
}

const seconds = (value: number): string => new Intl.NumberFormat(locale(), { style: 'unit', unit: 'second', unitDisplay: 'narrow' }).format(value);

/**
 * Target of an exercise in a list (RF-SAU-TREINO-011): "4 × 13, 9, 11, 11", "3 × 12 · 14 kg", "4 × 10, 8, 8, 6 · 60 a
 * 80 kg", "3 × 45 s".
 */
export function target(e: Pick<WorkoutExercise, 'sets' | 'logType'>): string {
  const s = setsSummary(e.sets, e.logType);
  const values = s.targets.map((v) => (v === null ? '' : s.byDuration ? seconds(v) : num(v)));
  const reps = s.same ? (values[0] ?? '') : values.join(', ');
  const count = num(s.count);
  if (s.minLoad === null || s.maxLoad === null) return t.workouts.targetShort(count, reps);
  const weight = s.minLoad === s.maxLoad ? kg(s.minLoad) : t.workouts.weightRange(s.minLoad, s.maxLoad, t.health.unitKg);
  return t.workouts.targetShortWeight(count, reps, weight);
}

/** Groups of a workout's primary muscles worked by two or more exercises ("Peito, ombros e tríceps"); legs gathered. */
export function workoutGroups(exercises: ReadonlyArray<{ readonly exerciseId: string }>, lookup: ReadonlyMap<string, ExerciseSummary>): string {
  const LEGS = new Set<Muscle>(['quadriceps', 'hamstrings', 'calves']);
  const counts = new Map<string, number>();
  for (const e of exercises) {
    const groups = new Set((lookup.get(e.exerciseId)?.primaryMuscles ?? []).map((m) => (LEGS.has(m) ? 'legs' : m)));
    for (const g of groups) counts.set(g, (counts.get(g) ?? 0) + 1);
  }
  // The groups that carry the day (in at least a fifth of the exercises); when no group repeats, the first muscle of each
  // exercise. At most three.
  const group = (m: Muscle | undefined): string | undefined => (m && LEGS.has(m) ? 'legs' : m);
  let names = Math.max(0, ...counts.values()) <= 1
    ? [...new Set(exercises.map((e) => group(lookup.get(e.exerciseId)?.primaryMuscles[0])).filter((g): g is string => !!g))]
    : [...counts].filter(([, c]) => c >= Math.max(1, exercises.length / 5)).map(([g]) => g);
  names = names.slice(0, 3);
  return upperFirst(list(names.map((g, i) => { const n = g === 'legs' ? t.exercises.filterLegs : muscle(g as Muscle); return i === 0 ? n : lowerFirst(n); })));
}

const localDay = (iso: string): string => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** "hoje", "ontem", "há 5 dias" (RF-SAU-TREINO-001). */
export function lastDone(lastSessionAt: string | null, today: string): string | null {
  if (!lastSessionAt) return null;
  const days = daysBetween(localDay(lastSessionAt), today);
  if (days <= 0) return t.workouts.lastDoneToday;
  if (days === 1) return t.workouts.lastDoneYesterday;
  return t.workouts.lastDoneDaysAgo(days);
}

/** "2 de dezembro" / "December 2". */
export const longDate = (iso: string): string => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long' }).format(new Date(iso));
/** "2/12" / "12/2". */
export const shortDate = (iso: string): string =>
  new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'numeric' })
    .formatToParts(new Date(iso))
    .map((p) => (p.type === 'day' || p.type === 'month' ? String(Number(p.value)) : p.value))
    .join('');

/** Weekday name ("segunda-feira") and its short form ("seg."). */
const WEEK_BASE = Date.UTC(2026, 11, 7, 12); // a Monday
const WEEK_INDEX: Record<Weekday, number> = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 };
export const weekdayName = (d: Weekday, style: 'long' | 'short' = 'long'): string =>
  upperFirst(new Intl.DateTimeFormat(locale(), { weekday: style, timeZone: 'UTC' }).format(new Date(WEEK_BASE + WEEK_INDEX[d] * 86_400_000)));

/** Sets of one exercise of a session: "14 × 12 · 14 × 12". */
export const doneSets = (sets: ReadonlyArray<{ readonly loadKg?: number; readonly reps?: number; readonly durationSeconds?: number }>): string =>
  dot(...sets.map((s) => (s.loadKg !== undefined && s.reps !== undefined ? t.health.setWeightReps(num(s.loadKg), num(s.reps)) : s.reps !== undefined ? num(s.reps) : s.durationSeconds !== undefined ? seconds(s.durationSeconds) : '')));

/** Targets as the sets sheet edits them. */
export const setValue = (v: number | undefined): string => (v === undefined ? '' : num(v));
export const parseNumber = (text: string): number | undefined => {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() === '' || !Number.isFinite(n) ? undefined : n;
};
export type { SetTarget };
