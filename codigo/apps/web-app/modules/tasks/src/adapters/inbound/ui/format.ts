// Dates and times of the task board, in the UI language.
import { addDays, dateOf, WEEK_DAYS, type DayPart } from '../../../domain/board.ts';
import type { MonthWeek, Recurrence, TaskDetail, Weekday } from '../../../domain/task.ts';
import { t } from './texts.ts';

const lang = () => (typeof document === 'undefined' ? 'en-US' : document.documentElement.lang || 'en-US');
const isPortuguese = () => lang().startsWith('pt');

/** "ter., 8 de dez." / "Tue, Dec 8". */
export const shortDate = (day: string): string => new Intl.DateTimeFormat(lang(), { weekday: 'short', day: 'numeric', month: 'short' }).format(dateOf(day));

/** "20h" of a local `HH:MM`. */
export const localClock = (time: string): string => clockTime(`2026-12-07T${time}:00`);

/** "18h30", "8h" in Portuguese, as the approved prototype writes it; "6:30 PM" in English. */
export const clockTime = (iso: string): string => {
  const at = new Date(iso);
  if (!isPortuguese()) return new Intl.DateTimeFormat(lang(), { hour: 'numeric', minute: '2-digit' }).format(at);
  const minutes = at.getMinutes();
  return `${at.getHours()}h${minutes ? String(minutes).padStart(2, '0') : ''}`;
};

const formatDay = (day: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang(), options).format(dateOf(day));

export const capital = (s: string) => s.charAt(0).toLocaleUpperCase(lang()) + s.slice(1);

/** "dom", "Sun": the head of a day in the week table. */
export const shortWeekday = (day: string): string => formatDay(day, { weekday: 'short' }).replace('.', '');
/** "terça-feira" or "ter", of any week. */
export const weekdayName = (day: Weekday, style: 'long' | 'short'): string => {
  // 7 December 2026 is a Monday.
  const name = formatDay(addDays('2026-12-07', WEEK.indexOf(day)), { weekday: style });
  return style === 'long' ? capital(name) : name.replace('.', '');
};
/** "8 de mar. de 2027", "Mar 8, 2027". */
export const fullDate = (day: string): string => formatDay(day, { day: 'numeric', month: 'short', year: 'numeric' });
/** "terça-feira, 8 de dez.", "Tuesday, Dec 8". */
export const dayText = (day: string): string => formatDay(day, { weekday: 'long', day: 'numeric', month: 'short' });
export const dayNumber = (day: string): string => String(dateOf(day).getDate());
/** "Terça-feira, 8", "Tuesday, 8". */
export const dayHeading = (day: string): string => t.menu.dayGroup(capital(formatDay(day, { weekday: 'long' })), dayNumber(day));

/** "6 a 12 de dez.", "29 de nov. a 5 de dez.". */
export const weekRange = (start: string): string => {
  const end = addDays(start, WEEK_DAYS - 1);
  const month = (day: string) => formatDay(day, { month: 'short' });
  return month(start) === month(end) ? t.menu.rangeSameMonth(dayNumber(start), dayNumber(end), month(end)) : t.menu.rangeTwoMonths(dayNumber(start), month(start), dayNumber(end), month(end));
};

/** "Theo e Lia". */
export const listText = (names: ReadonlyArray<string>): string => new Intl.ListFormat(lang(), { type: 'conjunction' }).format(names);

/** "Volta amanhã", "Volta na sexta-feira, 11 de dez." */
export const backText = (next: string, today: string): string => {
  if (next === addDays(today, 1)) return t.tasks.backTomorrow;
  const date = formatDay(next, { weekday: 'long', day: 'numeric', month: 'short' });
  const weekday = dateOf(next).getDay();
  return t.tasks.backOn(isPortuguese() ? `${weekday === 0 || weekday === 6 ? 'no' : 'na'} ${date}` : date);
};

const WEEK: ReadonlyArray<Weekday> = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

/** "terça e sexta-feira": in Portuguese the ending is said once, on the last weekday that has it. */
const weekdaysText = (days: ReadonlyArray<Weekday>): string => {
  // 7 December 2026 is a Monday.
  const names = WEEK.filter((d) => days.includes(d)).map((d) => formatDay(addDays('2026-12-07', WEEK.indexOf(d)), { weekday: 'long' }));
  const last = names.findLastIndex((n) => n.endsWith('-feira'));
  return listText(names.map((n, i) => (i < last ? n.replace('-feira', '') : n)));
};

const SUNDAY_FIRST: ReadonlyArray<Weekday> = ['SU', ...WEEK.filter((d) => d !== 'SU')];
/** "domingo a quinta-feira": three or more days in a row are said by the first and the last. */
const weekdaysShort = (days: ReadonlyArray<Weekday>): string => {
  for (const week of [WEEK, SUNDAY_FIRST]) {
    const run = week.filter((d) => days.includes(d));
    const [first] = run;
    const last = run.at(-1);
    if (first && last && run.length > 2 && week.indexOf(last) - week.indexOf(first) === run.length - 1) {
      const from = weekdaysText([first]);
      return t.taskBox.weekdayRange(from.endsWith('-feira') && last !== 'SA' && last !== 'SU' ? from.replace('-feira', '') : from, weekdaysText([last]));
    }
  }
  return weekdaysText(days);
};

/** "terças e quintas-feiras", "Tuesdays and Thursdays". */
export const weekdaysPlural = (days: ReadonlyArray<Weekday>): string => {
  const names = WEEK.filter((d) => days.includes(d)).map((d) => formatDay(addDays('2026-12-07', WEEK.indexOf(d)), { weekday: 'long' }));
  const last = names.findLastIndex((n) => n.endsWith('-feira'));
  return listText(names.map((n, i) => (n.endsWith('-feira') ? `${n.replace('-feira', '')}s${i === last ? '-feiras' : ''}` : `${n}s`)));
};

/** "Dezembro de 2026", of a `YYYY-MM`. */
export const monthTitle = (month: string): string => capital(formatDay(`${month}-01`, { month: 'long', year: 'numeric' }));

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

/** "todo dia", "toda terça e sexta-feira", "a cada 3 dias". */
export const recurrenceText = (r: Recurrence, date: string | null): string => {
  if (r.mode === 'afterCompletion') {
    const { delay } = r;
    return delay?.unit === 'day' && delay.interval > 1 ? t.taskBox.daysAfterDone(delay.interval) : t.taskForm.afterDone.toLowerCase();
  }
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
    case 'yearly': {
      // A template has no date.
      if (!date) return n === 1 ? t.taskBox.everyYear : t.taskBox.everyNYears(n);
      const day = formatDay(date, { day: 'numeric', month: 'long' });
      return n === 1 ? t.planner.everyYear(day) : t.planner.everyNYears(n, day);
    }
  }
};

export const partText = (part: DayPart) => ({ morning: t.tasks.inMorning, afternoon: t.tasks.inAfternoon, evening: t.tasks.atNight })[part];

/** "todo dia, de manhã". */
export const ruleText = (task: TaskDetail, part: DayPart | null): string | null => {
  const rule = task.recurrence && recurrenceText(task.recurrence, task.date);
  return [rule, part && partText(part)].filter(Boolean).join(', ') || null;
};

/** "todo dia, manhã e noite", "terça e quinta-feira, à noite": the rule under the name of a habit and of a template. */
export const habitRule = ({ recurrence, date, dayParts }: Pick<TaskDetail, 'recurrence' | 'date' | 'dayParts'>): string => {
  const names = { morning: t.planner.morning, afternoon: t.planner.afternoon, evening: t.planner.evening };
  const [only] = dayParts;
  const parts = dayParts.length === 1 && only ? partText(only) : listText(dayParts.map((part) => names[part].toLowerCase()));
  const weekly = recurrence?.mode === 'scheduled' && recurrence.frequency === 'weekly' && recurrence.interval === 1 && recurrence.weekdays.length < 7;
  return [recurrence && (weekly ? weekdaysShort(recurrence.weekdays) : recurrenceText(recurrence, date)), parts].filter(Boolean).join(', ');
};
