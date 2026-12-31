// Dates of a repetition of iCalendar (RFC 5545, RRULE), for files anybody may write: the work is limited by the period
// asked for, whatever the rule says. Rules by hour, minute or second do not exist in a family calendar: only the first
// time counts.
import { WEEKDAYS } from '@mfp/servico-tarefas-e-calendario-shared';

const DAY = 86_400_000;

export interface Rule {
  readonly freq: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  readonly interval: number;
  readonly count: number | null;
  readonly weekStart: number;
  readonly byMonth: ReadonlyArray<number>;
  readonly byWeekNo: ReadonlyArray<number>;
  readonly byYearDay: ReadonlyArray<number>;
  readonly byMonthDay: ReadonlyArray<number>;
  /** 0 = Monday; `nth` is `0` when every one counts. */
  readonly byDay: ReadonlyArray<{ readonly nth: number; readonly day: number }>;
  readonly bySetPos: ReadonlyArray<number>;
}

/** Steps a whole file may take: a file that needs more was not written by a calendar. */
export class Budget {
  #left: number;
  constructor(steps: number) {
    this.#left = steps;
  }
  spend(steps: number): void {
    this.#left -= steps;
    if (this.#left < 0) throw new BudgetError();
  }
}
export class BudgetError extends Error {
  override readonly name = 'BudgetError';
}

/** `undefined` when the rule has no repetition this module knows. */
export const parseRule = (text: string): Rule | undefined => {
  const parts = new Map(text.split(';').map((part) => part.split('=', 2) as [string, string | undefined]).map(([name, value]) => [name.trim().toUpperCase(), (value ?? '').trim().toUpperCase()]));
  const freq = parts.get('FREQ') as Rule['freq'];
  if (!['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'].includes(freq)) return undefined;
  const numbers = (name: string, max: number): number[] =>
    (parts.get(name) ?? '').split(',').map(Number).filter((n) => Number.isInteger(n) && n !== 0 && Math.abs(n) <= max);
  const positive = (name: string): number | null => {
    const n = Number(parts.get(name));
    return parts.has(name) && Number.isInteger(n) && n > 0 ? n : null;
  };
  const byDay = (parts.get('BYDAY') ?? '').split(',').flatMap((item) => {
    const match = /^([+-]?\d{1,2})?(MO|TU|WE|TH|FR|SA|SU)$/.exec(item.trim());
    return match ? [{ nth: Number(match[1] ?? 0), day: WEEKDAYS.indexOf(match[2] as (typeof WEEKDAYS)[number]) }] : [];
  });
  return {
    freq,
    interval: positive('INTERVAL') ?? 1,
    count: positive('COUNT'),
    weekStart: Math.max(0, WEEKDAYS.indexOf((parts.get('WKST') ?? 'MO') as (typeof WEEKDAYS)[number])),
    byMonth: numbers('BYMONTH', 12),
    byWeekNo: numbers('BYWEEKNO', 53),
    byYearDay: numbers('BYYEARDAY', 366),
    byMonthDay: numbers('BYMONTHDAY', 31),
    byDay,
    bySetPos: numbers('BYSETPOS', 366),
  };
};

/** Days are numbers, counted from 1970-01-01, which was a Thursday. */
const weekdayOf = (day: number): number => (((day + 3) % 7) + 7) % 7;
const dayOf = (year: number, month: number, date: number): number => {
  // `Date.UTC` reads years 0 to 99 as 1900 and something.
  const d = new Date(0);
  d.setUTCFullYear(year, month, date);
  return Math.round(d.getTime() / DAY);
};
const partsOf = (day: number) => {
  const d = new Date(day * DAY);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth(), date: d.getUTCDate() };
};

const weekStartOf = (day: number, weekStart: number): number => day - ((weekdayOf(day) - weekStart + 7) % 7);

/** Number of the week, and how many there are in its year: the first has at least 4 days of the year. */
const weekNumber = (day: number, weekStart: number): readonly [number, number] => {
  const start = weekStartOf(day, weekStart);
  const { year } = partsOf(start + 3);
  const first = weekStartOf(dayOf(year, 0, 4), weekStart);
  const next = weekStartOf(dayOf(year + 1, 0, 4), weekStart);
  return [(start - first) / 7 + 1, (next - first) / 7];
};

const either = (wanted: ReadonlyArray<number>, value: number, size: number): boolean => wanted.includes(value) || wanted.includes(value - size - 1);

/** With nothing that says which day, the day is the one of the first time. */
const completed = (rule: Rule, first: number): Rule => {
  if (rule.byWeekNo.length + rule.byYearDay.length + rule.byMonthDay.length + rule.byDay.length > 0) return rule;
  const { month, date } = partsOf(first);
  if (rule.freq === 'WEEKLY') return { ...rule, byDay: [{ nth: 0, day: weekdayOf(first) }] };
  if (rule.freq === 'MONTHLY') return { ...rule, byMonthDay: [date] };
  if (rule.freq === 'YEARLY') return { ...rule, byMonth: rule.byMonth.length > 0 ? rule.byMonth : [month + 1], byMonthDay: [date] };
  return rule;
};

const matcher = (rule: Rule) => {
  const inMonth = rule.freq === 'MONTHLY' || rule.byMonth.length > 0;
  return (day: number): boolean => {
    const { year, month, date } = partsOf(day);
    if (rule.byMonth.length > 0 && !rule.byMonth.includes(month + 1)) return false;
    const monthStart = day - date + 1;
    const monthDays = dayOf(year, month + 1, 1) - monthStart;
    if (rule.byMonthDay.length > 0 && !either(rule.byMonthDay, date, monthDays)) return false;
    const yearStart = dayOf(year, 0, 1);
    const yearDays = dayOf(year + 1, 0, 1) - yearStart;
    if (rule.byYearDay.length > 0 && !either(rule.byYearDay, day - yearStart + 1, yearDays)) return false;
    if (rule.byWeekNo.length > 0 && !either(rule.byWeekNo, ...weekNumber(day, rule.weekStart))) return false;
    if (rule.byDay.length === 0) return true;
    const [start, size] = inMonth ? [monthStart, monthDays] : [yearStart, yearDays];
    const fromStart = Math.floor((day - start) / 7) + 1;
    const fromEnd = -Math.floor((start + size - 1 - day) / 7) - 1;
    const counted = rule.freq === 'MONTHLY' || rule.freq === 'YEARLY';
    return rule.byDay.some(({ nth, day: weekday }) => weekday === weekdayOf(day) && (nth === 0 || !counted || nth === fromStart || nth === fromEnd));
  };
};

/** The days of each period of the rule (one day, week, month or year), as `[first day, how many]`. */
const periodOf = (rule: Rule, first: number, index: number): readonly [number, number] => {
  const step = index * rule.interval;
  const { year, month } = partsOf(first);
  switch (rule.freq) {
    case 'DAILY':
      return [first + step, 1];
    case 'WEEKLY':
      return [weekStartOf(first, rule.weekStart) + step * 7, 7];
    case 'MONTHLY': {
      const start = dayOf(year, month + step, 1);
      return [start, dayOf(year, month + step + 1, 1) - start];
    }
    default: {
      const start = dayOf(year + step, 0, 1);
      return [start, dayOf(year + step + 1, 0, 1) - start];
    }
  }
};

/** Days of the months of a yearly rule: a birthday does not have to look at the whole year. */
const monthsOf = ({ byMonth }: Rule, yearStart: number): number[] => {
  const { year } = partsOf(yearStart);
  return [...new Set(byMonth)].filter((m) => m > 0).sort((a, b) => a - b).flatMap((month) => {
    const start = dayOf(year, month - 1, 1);
    return Array.from({ length: dayOf(year, month, 1) - start }, (_, i) => start + i);
  });
};

const LONGEST = { DAILY: 1, WEEKLY: 7, MONTHLY: 31, YEARLY: 366 } as const;

/**
 * Days of a rule inside a period, both ends included. The first time is always one of them, whatever the rule says.
 * With `count` it has to count from the start; without it, it goes straight to the period.
 */
export const daysOfRule = (given: Rule, first: number, from: number, to: number, budget: Budget): number[] => {
  const rule = completed(given, first);
  const matches = matcher(rule);
  const found: number[] = first >= from && first <= to ? [first] : [];
  const longest = LONGEST[rule.freq];
  let seen = 1;
  for (let index = rule.count === null ? Math.max(0, Math.floor((from - first) / (longest * rule.interval)) - 1) : 0; ; index += 1) {
    const [start, size] = periodOf(rule, first, index);
    // Not a number after the last date there is: a large interval gets there in one step.
    if (!(start <= to)) return found;
    // A period that ends before the one asked for only matters to count.
    if (rule.count === null && start + size <= from) continue;
    const days = rule.freq === 'YEARLY' && rule.byMonth.length > 0 ? monthsOf(rule, start) : Array.from({ length: size }, (_, i) => start + i);
    budget.spend(days.length + 1);
    const set = days.filter(matches);
    const chosen = rule.bySetPos.length === 0 ? set : set.filter((_, i) => either(rule.bySetPos, i + 1, set.length));
    for (const day of chosen) {
      if (day <= first) continue;
      seen += 1;
      if (rule.count !== null && seen > rule.count) return found;
      if (day > to) return found;
      if (day >= from) found.push(day);
    }
  }
};
