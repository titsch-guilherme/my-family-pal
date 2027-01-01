// Dates, hours and rules of the calendar, in the UI language.
import type { When } from '../../../domain/calendar.ts';
import { daysOf } from '../../../domain/calendar.ts';
import { addDays, dateOf, instantOf, localDate, type Weekday } from '../../../domain/dates.ts';
import type { Recurrence, Reminder } from '../../../domain/event.ts';
import type { MonthWeek } from '../../../domain/month-day.ts';
import { t } from './texts.ts';

const lang = () => (typeof document === 'undefined' ? 'en-US' : document.documentElement.lang || 'en-US');
const isPortuguese = () => lang().startsWith('pt');
const formatDay = (day: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang(), options).format(dateOf(day));
export const capital = (s: string) => s.charAt(0).toLocaleUpperCase(lang()) + s.slice(1);

/** "14h", "18h30" in Portuguese, as the approved prototype writes it; "2:00 PM" in English. */
export const clockTime = (iso: string): string => {
  const at = new Date(iso);
  if (!isPortuguese()) return new Intl.DateTimeFormat(lang(), { hour: 'numeric', minute: '2-digit' }).format(at);
  const minutes = at.getMinutes();
  return `${at.getHours()}h${minutes ? String(minutes).padStart(2, '0') : ''}`;
};

/** "às 10h48", "ontem às 14h10", "domingo às 10h30", "3 de dez. às 9h": when something happened, in a sentence. */
export const momentText = (iso: string, now: Date): string => {
  const [day, today] = [localDate(new Date(iso)), localDate(now)];
  const time = clockTime(iso);
  if (day >= today) return t.agendas.todayAt(time);
  if (day === addDays(today, -1)) return t.session.yesterdayAt(time);
  return t.agendas.dayAt(day > addDays(today, -7) ? formatDay(day, { weekday: 'long' }) : dayMonth(day, today), time);
};

const yearOf = (day: string, today: string): Intl.DateTimeFormatOptions => (day.slice(0, 4) === today.slice(0, 4) ? {} : { year: 'numeric' });
/** "8 de dez."; with the year when it is not this one. */
export const dayMonth = (day: string, today: string): string => formatDay(day, { day: 'numeric', month: 'short', ...yearOf(day, today) });
/** "ter., 12 de jan. de 2027". */
export const shortDate = (day: string, today: string): string => formatDay(day, { weekday: 'short', day: 'numeric', month: 'short', ...yearOf(day, today) });
/** "terça-feira, 8 de dez.". */
export const longDate = (day: string, today: string): string => formatDay(day, { weekday: 'long', day: 'numeric', month: 'short', ...yearOf(day, today) });
/** "8 de dezembro": a day of the month grid. */
export const dayName = (day: string): string => formatDay(day, { day: 'numeric', month: 'long' });
/** "Terça-feira, 8 de dezembro". */
export const dayTitle = (day: string): string => capital(formatDay(day, { weekday: 'long', day: 'numeric', month: 'long' }));
export const fullDate = (day: string): string => formatDay(day, { day: 'numeric', month: 'short', year: 'numeric' });
export const dayNumber = (day: string): number => dateOf(day).getDate();
/** "Terça-feira". */
export const weekdayTitle = (day: string): string => capital(formatDay(day, { weekday: 'long' }));
/** "ter". */
export const shortWeekday = (day: string): string => formatDay(day, { weekday: 'short' }).replace('.', '');
/** "Dezembro de 2026". */
export const monthTitle = (day: string): string => capital(formatDay(day, { month: 'long', year: 'numeric' }));

const WEEK: ReadonlyArray<Weekday> = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
// 7 December 2026 is a Monday.
const anyDay = (day: Weekday) => addDays('2026-12-07', WEEK.indexOf(day));
export const weekdayName = (day: Weekday, style: 'long' | 'short'): string => (style === 'long' ? weekdayTitle(anyDay(day)) : shortWeekday(anyDay(day)));

/** "6 a 12 de dez.", "29 de nov. a 5 de dez.". */
export const rangeText = (first: string, last: string, today: string): string => {
  const month = (day: string) => formatDay(day, { month: 'short', ...yearOf(day, today) });
  const [start, end] = [String(dayNumber(first)), String(dayNumber(last))];
  return month(first) === month(last) ? t.menu.rangeSameMonth(start, end, month(last)) : t.menu.rangeTwoMonths(start, month(first), end, month(last));
};

/** "Theo e Lia". */
export const listText = (names: ReadonlyArray<string>): string => new Intl.ListFormat(lang(), { type: 'conjunction' }).format(names);

/** "terça e sexta-feira": in Portuguese the ending is said once, on the last weekday that has it. */
const weekdaysText = (days: ReadonlyArray<Weekday>): string => {
  const names = WEEK.filter((d) => days.includes(d)).map((d) => formatDay(anyDay(d), { weekday: 'long' }));
  const last = names.findLastIndex((n) => n.endsWith('-feira'));
  return listText(names.map((n, i) => (i < last ? n.replace('-feira', '') : n)));
};
const isWeekend = (days: ReadonlyArray<Weekday>) => days.every((d) => d === 'SA' || d === 'SU');

/** "Primeira", "Última": which time of a weekday in the month. */
export const monthWeekName = (week: MonthWeek): string =>
  ({ first: t.planner.weekFirst, second: t.planner.weekSecond, third: t.planner.weekThird, secondToLast: t.planner.weekSecondToLast, last: t.planner.weekLast })[week];

/** "toda última terça-feira do mês", "a cada 2 meses, no primeiro sábado": in Portuguese it agrees with the weekday. */
const monthWeekText = ({ week, weekday }: { readonly week: MonthWeek; readonly weekday: Weekday }, n: number): string => {
  const p = t.planner;
  const day = weekdaysText([weekday]);
  if (!isWeekend([weekday])) {
    const which = monthWeekName(week).toLowerCase();
    return n === 1 ? p.everyMonthWeek(which, day) : p.everyNMonthsWeek(n, which, day);
  }
  const which = { first: p.weekendFirst, second: p.weekendSecond, third: p.weekendThird, secondToLast: p.weekendSecondToLast, last: p.weekendLast }[week];
  return n === 1 ? p.everyMonthWeekend(which, day) : p.everyNMonthsWeekend(n, which, day);
};

/** "toda terça-feira", "a cada 3 dias"; `start` is the day of a yearly one. */
export const recurrenceText = (r: Recurrence, start: string): string => {
  const n = r.interval;
  switch (r.frequency) {
    case 'daily':
      return n === 1 ? t.planner.everyDay : t.planner.everyNDays(n);
    case 'weekly': {
      const days = weekdaysText(r.weekdays);
      if (n > 1) return t.planner.everyNWeeks(n, days);
      return r.weekdays.length === 7 ? t.planner.everyDay : isWeekend(r.weekdays) ? t.planner.everyWeekendDay(days) : t.planner.everyWeekday(days);
    }
    case 'monthly':
      if ('week' in r) return monthWeekText(r, n);
      return n === 1 ? t.planner.everyMonth(String(r.monthDay)) : t.planner.everyNMonths(n, String(r.monthDay));
    case 'yearly':
      return n === 1 ? t.planner.everyYear(dayName(start)) : t.planner.everyNYears(n, dayName(start));
  }
};

export const reminderText = (reminder: Reminder): string =>
  ({
    atStart: () => t.eventForm.atStart,
    '10min': () => t.eventForm.tenMinutes,
    '30min': () => t.eventForm.thirtyMinutes,
    '1hour': () => t.eventForm.oneHour,
    '1day': () => t.eventForm.oneDay,
    dayBeforeAt9: () => t.eventForm.dayBeforeAt(clockTime(instantOf('2026-12-07', '09:00'))),
  })[reminder]();

const todayOr = (day: string, today: string): string => (day === today ? t.planner.todayDate(longDate(day, today)) : capital(longDate(day, today)));

/** The day and the hours of an event: "Hoje, terça-feira, 8 de dez." and "14h às 15h". */
export const whenText = (when: When, today: string): readonly [string, string] => {
  const [first, last] = daysOf(when);
  if (when.allDay) return [first === last ? todayOr(first, today) : rangeText(first, last, today), t.calendar.allDay];
  if (!when.end) return [todayOr(first, today), clockTime(when.start)];
  if (first === last) return [todayOr(first, today), t.planner.timeRange(clockTime(when.start), clockTime(when.end))];
  return [rangeText(first, last, today), t.planner.timeRange(`${shortDate(first, today)}, ${clockTime(when.start)}`, `${shortDate(last, today)}, ${clockTime(when.end)}`)];
};
