// Display of the library and the plan in the UI language (RNF-I18N-001): loads, durations, rests, set targets, muscle
// groups and dates. Numbers, dates, weekdays and lists use Intl; the words come from the text catalog.

import { uiLocale } from '@mfp/web-navigation';
import { equipmentName, isPerSide, logTypeName, muscleName } from '../../../domain/exercises.ts';
import { daysBetween, setsSummary, workoutMuscleGroups } from '../../../domain/plan.ts';
import { timerModeOf, type DoneSet, type Equipment, type ExerciseMuscles, type ExerciseSummary, type LogType, type Muscle, type SetTarget, type TimerMode, type Weekday, type WorkoutExercise } from '../../../domain/workouts.ts';
import { loadUnitLabel, shownLoad } from './load-unit.ts';
import { setTime } from './set-time.ts';
import { t } from './texts.ts';

const locale = () => uiLocale();

/** Up to two decimals, as the loads are typed and kept (DEC-525). */
export const num = (value: number, max = 2): string => new Intl.NumberFormat(locale(), { maximumFractionDigits: max }).format(value);
/** A load kept in kg, in the unit of whoever uses the app: "14 kg", "30,9 lb" (RN-SAU-EXECUCAO-016). */
export const kg = (value: number): string => `${num(shownLoad(value))} ${loadUnitLabel()}`;
/** The number of a load in the unit in use, without the unit ("14", "30,9"). */
export const loadNum = (value: number): string => num(shownLoad(value));
export const list = (items: ReadonlyArray<string>): string => new Intl.ListFormat(locale(), { type: 'conjunction' }).format(items);
export const lowerFirst = (text: string): string => (text ? text.charAt(0).toLocaleLowerCase(locale()) + text.slice(1) : text);
export const upperFirst = (text: string): string => (text ? text.charAt(0).toLocaleUpperCase(locale()) + text.slice(1) : text);
/** "a · b · c" with the catalog's separator. */
export const dot = (...parts: ReadonlyArray<string | null | undefined | false>): string =>
  parts.filter((p): p is string => !!p).reduce((acc, p) => (acc ? t.health.joinDot(acc, p) : p), '');

export const muscle = (m: Muscle): string => muscleName(m, locale() as 'pt-BR' | 'en-US');
export const equipment = (e: Equipment): string => equipmentName(e, locale() as 'pt-BR' | 'en-US');
/** How an exercise is logged; the ones done by time say how it is counted (RN-SAU-EXERCICIO-010). */
export const logType = (e: { readonly logType: LogType; readonly timerMode?: TimerMode }): string =>
  e.logType === 'distance_duration' ? t.exercises.logTypeDistance
  : e.logType === 'duration' ? (timerModeOf(e) === 'countdown' ? t.exercises.logTypeCountdown : t.exercises.logTypeStopwatch)
  : logTypeName(e.logType, locale() as 'pt-BR' | 'en-US');

/**
 * "Costas · bíceps · halter único": the first two muscles and the equipment of a list row. In the library
 * (`perSide`), a unilateral base exercise ends with "por lado" (RN-SAU-EXERCICIO-002, BibliotecaExercicios).
 */
export function exerciseMeta(e: ExerciseSummary, options: { readonly perSide?: boolean } = {}): string {
  const secondary = (e.secondaryMuscles ?? []).filter((m) => !e.primaryMuscles.includes(m));
  const side = options.perSide && e.origin === 'base' && isPerSide(e.exerciseId) ? t.health.perSide : null;
  return dot(e.primaryMuscles.map((m, i) => (i === 0 ? muscle(m) : lowerFirst(muscle(m)))).join(', '), secondary.map((m) => lowerFirst(muscle(m))).join(', ') || null, lowerFirst(equipment(e.equipment)), side);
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

/** "22,5 a 80 kg": the catalog takes numbers and writes them as they come, with a point in every language. */
const weightRange = (min: number, max: number): string => t.workouts.weightRange(loadNum(min) as unknown as number, loadNum(max) as unknown as number, loadUnitLabel());

/**
 * Target of an exercise in a list (RF-SAU-TREINO-011): "4 × 13, 9, 11, 11", "3 × 12 · 14 kg", "4 × 10, 8, 8, 6 · 60 a
 * 80 kg", "3 × 45 s"; with a stopwatch, "1 × 20:00" (RF-SAU-TREINO-019 C08).
 */
export function target(e: Pick<WorkoutExercise, 'sets' | 'logType' | 'timerMode'>): string {
  const s = setsSummary(e.sets, e.logType);
  const time = timerModeOf(e) === 'stopwatch' ? setTime : seconds;
  const values = s.targets.map((v) => (v === null ? '' : s.byDuration ? time(v) : num(v)));
  const reps = s.same ? (values[0] ?? '') : values.join(', ');
  const count = num(s.count);
  if (s.minLoad === null || s.maxLoad === null) return t.workouts.targetShort(count, reps);
  const weight = s.minLoad === s.maxLoad ? kg(s.minLoad) : weightRange(s.minLoad, s.maxLoad);
  return t.workouts.targetShortWeight(count, reps, weight);
}

/** Muscle summary of a workout ("Peito, ombros e tríceps"), by the rule of workoutMuscleGroups (legs gathered). */
export function workoutGroups(exercises: ReadonlyArray<{ readonly exerciseId: string }>, lookup: ReadonlyMap<string, ExerciseMuscles>): string {
  const names = workoutMuscleGroups(exercises, (id) => lookup.get(id));
  return upperFirst(list(names.map((g, i) => { const n = g === 'legs' ? t.exercises.filterLegs : muscle(g); return i === 0 ? n : lowerFirst(n); })));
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
/** "15 de dez." / "Dec 15". */
export const mediumDate = (iso: string): string => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' }).format(new Date(iso));
/** "2/12" / "12/2". */
export const shortDate = (iso: string): string =>
  new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'numeric' })
    .formatToParts(new Date(iso))
    .map((p) => (p.type === 'day' || p.type === 'month' ? String(Number(p.value)) : p.value))
    .join('');

/** Weekday name ("segunda-feira") and its short form ("seg."). */
const WEEK_BASE = Date.UTC(2026, 11, 7, 12); // a Monday
const WEEK_INDEX: Record<Weekday, number> = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 };
/** `long` "Terça-feira", `plain` "Terça" and `short` "Ter", without the period pt-BR adds (TreinosPlano, weekly plan). */
export const weekdayName = (d: Weekday, style: 'long' | 'plain' | 'short' = 'long'): string => {
  const name = upperFirst(new Intl.DateTimeFormat(locale(), { weekday: style === 'short' ? 'short' : 'long', timeZone: 'UTC' }).format(new Date(WEEK_BASE + WEEK_INDEX[d] * 86_400_000)));
  return style === 'short' ? name.replace(/\.$/, '') : style === 'plain' ? name.replace(/-feira$/, '') : name;
};

/** Sets of one exercise of a session: "14 × 12 · 14 × 12". */
export const doneSets = (sets: ReadonlyArray<{ readonly loadKg?: number; readonly reps?: number; readonly durationSeconds?: number }>): string =>
  dot(...sets.map((s) => (s.loadKg !== undefined && s.reps !== undefined ? t.health.setWeightReps(loadNum(s.loadKg), num(s.reps)) : s.reps !== undefined ? num(s.reps) : s.durationSeconds !== undefined ? setTime(s.durationSeconds) : '')));

/** "14 kg × 12, 12, 12 e 10 por halter" (same load) or "14 kg × 12 · 12 kg × 10". */
export function setsLine(sets: ReadonlyArray<DoneSet>, eq: Equipment): string {
  const loads = new Set(sets.map((s) => s.loadKg));
  const text =
    loads.size === 1 && sets[0]?.loadKg !== undefined && sets.every((s) => s.reps !== undefined)
      ? t.health.setWeightReps(kg(sets[0].loadKg), list(sets.map((s) => num(s.reps!))))
      : doneSets(sets);
  return eq === 'dumbbell_pair' ? t.health.perDumbbellValue(text) : text;
}

/** A load target as the sets sheet edits it, in the unit in use. */
export const loadValue = (kgValue: number | undefined): string => setValue(kgValue === undefined ? undefined : shownLoad(kgValue));
/** Targets as the sets sheet edits them. */
export const setValue = (v: number | undefined): string => (v === undefined ? '' : new Intl.NumberFormat(locale(), { maximumFractionDigits: 2, useGrouping: false }).format(v));
export const parseNumber = (text: string): number | undefined => {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() === '' || !Number.isFinite(n) ? undefined : n;
};
export type { SetTarget };
