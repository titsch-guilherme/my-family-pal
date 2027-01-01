// Calendar dates (`YYYY-MM-DD`) and clocks. A task belongs to a date without time or zone, and "today" always comes from
// the client (DEC-1244): nothing here reads the system clock.
import { DomainError, ValidationError } from '@mfp/service-kit/errors';

const DAY_MS = 86_400_000;
export const WEEKDAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

const startOf = (date: string): number => Date.parse(`${date}T00:00:00.000Z`);
/** The last date with four digits in the year: a later one would sort before every other and never end a search. */
const LAST_MS = Date.UTC(9999, 11, 31);
const dateOf = (ms: number): string => new Date(Math.min(ms, LAST_MS)).toISOString().slice(0, 10);

export const addDays = (date: string, days: number): string => dateOf(startOf(date) + days * DAY_MS);

/** Whole days from one date to another (negative when `to` comes first). */
export const daysBetween = (from: string, to: string): number => Math.round((startOf(to) - startOf(from)) / DAY_MS);

/** 0 = Monday (the week of the recurrence starts on Monday, as in RFC 5545). */
export const weekdayIndex = (weekday: Weekday): number => WEEKDAYS.indexOf(weekday);
export const mondayOf = (date: string): string => addDays(date, -((new Date(startOf(date)).getUTCDay() + 6) % 7));

/** The day of the month `months` after the month of `date`; a month without that day uses its last one (ADR-0087). */
export const addMonths = (date: string, months: number, monthDay: number = Number(date.slice(8))): string => {
  const index = Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1 + months;
  const year = Math.floor(index / 12);
  const month = index % 12;
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return dateOf(Date.UTC(year, month, Math.min(monthDay, last)));
};

/** Which time of a weekday in its month. There are always at least four, so every month has each of these. */
export type MonthWeek = 'first' | 'second' | 'third' | 'secondToLast' | 'last';

/** The first, second, third, second to last or last Tuesday (say) of the month `months` after the month of `date`. */
export const weekdayInMonth = (date: string, months: number, week: MonthWeek, weekday: Weekday): string => {
  const [first, last] = [addMonths(date, months, 1), addMonths(date, months, 31)];
  const fromStart = { first: 0, second: 7, third: 14 };
  if (week === 'last' || week === 'secondToLast') return addDays(mondayOf(addDays(last, -weekdayIndex(weekday))), weekdayIndex(weekday) - (week === 'last' ? 0 : 7));
  return addDays(mondayOf(addDays(first, 6 - weekdayIndex(weekday))), weekdayIndex(weekday) + fromStart[week]);
};

/** How a date is said by the week: the fourth is the last, or the second to last of five (RN-TAR-CHORE-016). */
export const monthWeekOf = (date: string): { readonly week: MonthWeek; readonly weekday: Weekday } => {
  const weekday = WEEKDAYS[daysBetween(mondayOf(date), date)] as Weekday;
  const nth = Math.ceil(Number(date.slice(8)) / 7);
  const isLast = addDays(date, 7).slice(0, 7) !== date.slice(0, 7);
  return { weekday, week: (['first', 'second', 'third'] as const)[nth - 1] ?? (isLast ? 'last' : 'secondToLast') };
};

/** Months from the month of one date to the month of another. */
export const monthsBetween = (from: string, to: string): number => (Number(to.slice(0, 4)) - Number(from.slice(0, 4))) * 12 + Number(to.slice(5, 7)) - Number(from.slice(5, 7));

/** Refuses a date the pattern lets through but the calendar does not have (`2026-02-30`). */
export const assertDate = (date: string, pointer: string): void => {
  const ms = startOf(date);
  if (Number.isNaN(ms) || dateOf(ms) !== date) throw new ValidationError('Data inválida.', [{ pointer, detail: 'invalid date' }]);
};

/** The client's "today" is at most one day away from the UTC date: covers every zone and stops a wrong clock (ADR-0087). */
export const assertToday = (today: string, now: Date): void => {
  assertDate(today, '/today');
  if (Math.abs(daysBetween(dateOf(now.getTime()), today)) > 1) {
    throw new DomainError('invalid-today', 'A data de hoje do aparelho está errada. Confira o relógio.', 422, [{ pointer: '/today', detail: 'more than one day from UTC' }]);
  }
};

const formatters = new Map<string, Intl.DateTimeFormat>();
const formatterOf = (timeZone: string): Intl.DateTimeFormat => {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
};

export const isTimeZone = (timeZone: string): boolean => {
  try {
    formatterOf(timeZone);
    return true;
  } catch {
    return false;
  }
};

/** What the clock on the wall shows at an instant, written as if it were UTC. */
export const wallClock = (instant: number, timeZone: string): number => {
  const p = Object.fromEntries(formatterOf(timeZone).formatToParts(new Date(instant)).map((part) => [part.type, Number(part.value)]));
  return Date.UTC(p.year as number, (p.month as number) - 1, p.day as number, p.hour as number, p.minute as number, p.second as number);
};

/** The local date of an instant in a time zone. */
export const localDateOf = (instant: string, timeZone: string): string => dateOf(wallClock(Date.parse(instant), timeZone));

/** What the clock shows at an instant in a time zone, `HH:MM`. */
export const localTimeOf = (instant: string, timeZone: string): string => new Date(wallClock(Date.parse(instant), timeZone)).toISOString().slice(11, 16);

/** The instant when the clock on the wall of a zone shows a time. In the hour a clock skips, the one right after it. */
export const instantOf = (wall: number, timeZone: string): number => {
  const firstGuess = wall - (wallClock(wall, timeZone) - wall);
  return wall - (wallClock(firstGuess, timeZone) - firstGuess);
};

export const iso = (ms: number): string => new Date(ms).toISOString().replace('.000Z', 'Z');

/**
 * The instant of a time some days later. With a zone, the wall clock stays the same across daylight saving changes
 * (TAR-P-19); without one, the UTC clock does.
 */
export const shiftTime = (instant: string, days: number, timeZone: string | undefined): string => {
  const base = Date.parse(instant);
  if (days === 0) return iso(base);
  if (!timeZone) return iso(base + days * DAY_MS);
  return iso(instantOf(wallClock(base, timeZone) + days * DAY_MS, timeZone));
};
