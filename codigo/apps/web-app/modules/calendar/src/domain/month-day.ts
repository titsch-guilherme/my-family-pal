// The two ways of every month (RN-TAR-CHORE-016): on a weekday of one of its weeks, or on a day by its number.
import { dateOf, WEEKDAYS, weekdayOf, type Weekday } from './dates.ts';

export const MONTH_WEEKS = ['first', 'second', 'third', 'secondToLast', 'last'] as const;
export type MonthWeek = (typeof MONTH_WEEKS)[number];
export interface WeekdayOfMonth {
  readonly week: MonthWeek;
  readonly weekday: Weekday;
}

/** What the form keeps; `null` follows the date, in both. */
export interface MonthChoice {
  readonly monthBy: 'week' | 'day';
  readonly monthWeek: WeekdayOfMonth | null;
  readonly monthDay: number | null;
}

const lastDayOf = (at: Date): number => new Date(at.getFullYear(), at.getMonth() + 1, 0).getDate();

/** How a date is said by the week: the fourth time is the last one, or the second to last of five. */
export const monthWeekOf = (day: string): WeekdayOfMonth => {
  const at = dateOf(day);
  const nth = Math.ceil(at.getDate() / 7);
  return { week: nth <= 3 ? (MONTH_WEEKS[nth - 1] as MonthWeek) : at.getDate() + 7 > lastDayOf(at) ? 'last' : 'secondToLast', weekday: weekdayOf(day) };
};

export const chosenWeek = ({ monthWeek }: MonthChoice, date: string): WeekdayOfMonth => monthWeek ?? monthWeekOf(date);
export const chosenDay = ({ monthDay }: MonthChoice, date: string): number => monthDay ?? dateOf(date).getDate();

/** Whether a day is the one of its month. */
export const isMonthDay = (rule: WeekdayOfMonth | { readonly monthDay: number }, day: string): boolean => {
  const at = dateOf(day);
  if (!('week' in rule)) return at.getDate() === Math.min(rule.monthDay, lastDayOf(at));
  const nth = Math.ceil(at.getDate() / 7);
  const left = Math.floor((lastDayOf(at) - at.getDate()) / 7);
  return WEEKDAYS[at.getDay()] === rule.weekday && { first: nth === 1, second: nth === 2, third: nth === 3, secondToLast: left === 1, last: left === 0 }[rule.week];
};

/** The choice is only the date said in another way: another date takes it along. */
export const followsDate = (form: MonthChoice, date: string): boolean =>
  isMonthDay(form.monthBy === 'week' ? chosenWeek(form, date) : { monthDay: chosenDay(form, date) }, date);
