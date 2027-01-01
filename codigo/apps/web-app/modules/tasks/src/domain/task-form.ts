// What the person fills in to create or change a task, its rules and the commands that come out of it
// (RF-TAR-ROTINA-001 and -003, RF-TAR-CHORE-001 and -004 to -007, RF-TAR-QUADRO-007).
import { addDays, dateOf, localDate, type DayPart } from './board.ts';
import { MONTH_WEEKS, WEEKDAYS, type DelayUnit, type MonthWeek, type NewChore, type NewRoutine, type Recurrence, type ScheduledRecurrence, type TaskChanges, type TaskDetail, type Weekday } from './task.ts';

export interface TaskForm {
  readonly type: 'routine' | 'chore';
  readonly title: string;
  readonly icon: string | null;
  readonly description: string;
  readonly stars: number;
  readonly duration: string;
  readonly open: boolean;
  /** In the order they were chosen: it is the order of the turns. */
  readonly memberIds: ReadonlyArray<string>;
  readonly rotates: boolean;
  /** '' without a date; a routine always has one, the start. */
  readonly date: string;
  /** Local `HH:MM`, '' without an hour. */
  readonly time: string;
  readonly reminder: boolean;
  readonly repeats: boolean;
  readonly afterDone: boolean;
  /** After it is done, the next one comes at once. */
  readonly rightAway: boolean;
  readonly unit: DelayUnit;
  readonly interval: number;
  readonly weekdays: ReadonlyArray<Weekday>;
  /** Every month: on a weekday of one of its weeks, or on a day by its number (RN-TAR-CHORE-016). */
  readonly monthBy: 'week' | 'day';
  /** `null` follows the date, in both. */
  readonly monthWeek: WeekdayOfMonth | null;
  readonly monthDay: number | null;
  readonly until: string;
  readonly dayParts: ReadonlyArray<DayPart>;
}

export interface WeekdayOfMonth {
  readonly week: MonthWeek;
  readonly weekday: Weekday;
}

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 500;
export const STARS_MAX = 10;
export const DURATION_MAX = 180;
export const DAY_PARTS: ReadonlyArray<DayPart> = ['morning', 'afternoon', 'evening'];

const AFTER_DONE_MAX = 30;
const INTERVAL_MAX: Readonly<Record<DelayUnit, number>> = { day: 30, week: 12, month: 12, year: 5 };
/** RN-TAR-ROTINA-002, RN-TAR-CHORE-003. */
export const maxInterval = ({ afterDone }: Pick<TaskForm, 'afterDone'>, unit: DelayUnit): number => (afterDone ? AFTER_DONE_MAX : INTERVAL_MAX[unit]);

export const weekdayOf = (day: string): Weekday => WEEKDAYS[dateOf(day).getDay()] as Weekday;

export const emptyForm = (type: TaskForm['type'], today: string, me: string): TaskForm => ({
  type,
  title: '',
  icon: null,
  description: '',
  stars: 0,
  duration: '',
  open: false,
  memberIds: type === 'chore' ? [me] : [],
  rotates: false,
  date: today,
  time: '',
  reminder: true,
  repeats: type === 'routine',
  afterDone: false,
  rightAway: false,
  unit: type === 'routine' ? 'day' : 'week',
  interval: 1,
  weekdays: [weekdayOf(today)],
  monthBy: 'week',
  monthWeek: null,
  monthDay: null,
  until: '',
  dayParts: type === 'routine' ? ['morning'] : [],
});

const lastDay = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
const lastDayOf = (at: Date) => lastDay(at.getFullYear(), at.getMonth());

/** How a date is said by the week: the fourth time is the last one, or the second to last of five. */
export const monthWeekOf = (day: string): WeekdayOfMonth => {
  const at = dateOf(day);
  const nth = Math.ceil(at.getDate() / 7);
  return { week: nth <= 3 ? (MONTH_WEEKS[nth - 1] as MonthWeek) : at.getDate() + 7 > lastDayOf(at) ? 'last' : 'secondToLast', weekday: weekdayOf(day) };
};

/** The way of every month that was chosen is only the date said in another way: another date takes it along. */
const monthFollows = ({ date, monthBy, monthWeek, monthDay }: TaskForm): boolean => {
  if (date === '') return false;
  return monthBy === 'week' ? monthWeek === null || same(monthWeek, monthWeekOf(date)) : monthDay === null || Math.min(monthDay, lastDayOf(dateOf(date))) === dateOf(date).getDate();
};

/** Another date. The weekday, in a new task, and the way of every month follow it while nobody chose others. */
export const withDate = (form: TaskForm, date: string, editing: boolean): Partial<TaskForm> => {
  const follows = !editing && form.date !== '' && date !== '' && form.weekdays.length === 1 && form.weekdays[0] === weekdayOf(form.date);
  return { date, ...(monthFollows(form) ? { monthDay: null, monthWeek: null } : {}), ...(follows ? { weekdays: [weekdayOf(date)] } : {}), ...(date === '' ? { time: '' } : {}) };
};

/** One that repeats has a date (RN-TAR-CHORE-004), and turns only exist in one that repeats. */
export const withRepetition = (form: TaskForm, repeats: boolean, today: string, editing: boolean): Partial<TaskForm> =>
  repeats ? { repeats, ...(form.date ? {} : withDate(form, today, editing)) } : { repeats, rotates: false };

const localTime = (iso: string): string => {
  const at = new Date(iso);
  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
};
/** The instant of a local hour on a day. */
export const instantOf = (day: string, time: string): string => {
  const at = dateOf(day);
  const [h = 0, m = 0] = time.split(':').map(Number);
  at.setHours(h, m, 0, 0);
  return at.toISOString();
};

const UNIT_OF = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' } as const;

/** The fields of a saved repetition. */
export const ruleFields = (rule: Recurrence | null): Partial<TaskForm> => {
  if (!rule) return {};
  if (rule.mode === 'afterCompletion') return { afterDone: true, rightAway: !rule.delay, ...(rule.delay ?? {}) };
  return {
    unit: UNIT_OF[rule.frequency],
    interval: rule.interval,
    until: rule.until ?? '',
    ...(rule.frequency === 'weekly' ? { weekdays: rule.weekdays } : {}),
    ...(rule.frequency !== 'monthly' ? {} : 'week' in rule ? { monthBy: 'week', monthWeek: { week: rule.week, weekday: rule.weekday } } : { monthBy: 'day', monthDay: rule.monthDay }),
  };
};

export const formOf = (task: TaskDetail, today: string): TaskForm => {
  const { recurrence: rule, assignment } = task;
  const date = (task.occurrence ? task.occurrence.date : task.date) ?? '';
  const time = task.occurrence ? task.occurrence.time : task.time;
  const blank = emptyForm(task.type, date || today, '');
  return {
    ...blank,
    title: task.title,
    icon: task.icon,
    description: task.description ?? '',
    stars: task.stars,
    duration: task.durationMinutes ? String(task.durationMinutes) : '',
    open: assignment.kind === 'open',
    memberIds: assignment.kind === 'open' ? [] : assignment.memberIds,
    rotates: assignment.kind === 'rotation',
    date,
    time: time ? localTime(time) : '',
    reminder: time ? task.reminder : true,
    repeats: rule !== null,
    dayParts: task.dayParts,
    ...ruleFields(rule),
  };
};

export const monthDayOf = ({ monthDay, date }: Pick<TaskForm, 'monthDay' | 'date'>): number => monthDay ?? dateOf(date).getDate();
export const chosenWeek = ({ monthWeek, date }: Pick<TaskForm, 'monthWeek' | 'date'>): WeekdayOfMonth => monthWeek ?? monthWeekOf(date);

const scheduleOf = (form: TaskForm, timeZone?: string): ScheduledRecurrence => {
  const common = { mode: 'scheduled' as const, interval: form.interval, ...(form.until ? { until: form.until } : {}), ...(form.time && timeZone ? { timeZone } : {}) };
  switch (form.unit) {
    case 'day':
      return { ...common, frequency: 'daily' };
    case 'week':
      return { ...common, frequency: 'weekly', weekdays: WEEKDAYS.filter((d) => form.weekdays.includes(d)) };
    case 'month':
      return { ...common, frequency: 'monthly', ...(form.monthBy === 'week' ? chosenWeek(form) : { monthDay: monthDayOf(form) }) };
    case 'year':
      return { ...common, frequency: 'yearly' };
  }
};

export const recurrenceOf = (form: TaskForm, timeZone?: string): Recurrence | null => {
  if (!form.repeats) return null;
  if (!form.afterDone) return scheduleOf(form, timeZone);
  return { mode: 'afterCompletion', delay: form.rightAway ? null : { unit: form.unit, interval: form.interval } };
};

/** The day of one of the weeks of the month `months` after the month of `day`. */
const weekInMonth = (day: string, months: number, { week, weekday }: WeekdayOfMonth): string => {
  const at = dateOf(day);
  const [y, m] = [at.getFullYear(), at.getMonth() + months];
  const fits = Array.from({ length: lastDay(y, m) }, (_, i) => i + 1).filter((d) => new Date(y, m, d).getDay() === WEEKDAYS.indexOf(weekday));
  return localDate(new Date(y, m, fits.at({ first: 0, second: 1, third: 2, secondToLast: -2, last: -1 }[week])));
};
/** `day` moved by months, on `monthDay` or on the last day of a month without it (RN-TAR-CHORE-003). */
const inMonths = (day: string, months: number, monthDay: number): string => {
  const at = dateOf(day);
  const [y, m] = [at.getFullYear(), at.getMonth() + months];
  return localDate(new Date(y, m, Math.min(monthDay, lastDay(y, m))));
};

/**
 * The first dates of a repetition not saved yet, only to explain the form (whose turn it is, until when a chore stays
 * pending). Once it is saved, the service calculates the occurrences (ADR-0087).
 */
export const firstDates = (form: TaskForm, count: number): string[] => {
  const { date, interval, until } = form;
  const found: string[] = [];
  const add = (day: string) => {
    if (day >= date && (!until || day <= until)) found.push(day);
    return found.length < count && (!until || day <= until);
  };
  const start = dateOf(date);
  if (form.unit === 'week') {
    if (form.weekdays.length === 0) return [];
    // The weeks start on Monday, as in the service (ISO 8601).
    const monday = addDays(date, -((start.getDay() + 6) % 7));
    for (let week = 0; ; week += interval) {
      for (let i = 0; i < 7; i++) {
        const day = addDays(monday, week * 7 + i);
        if (form.weekdays.includes(weekdayOf(day)) && !add(day)) return found;
      }
    }
  }
  const step = { day: (n: number) => addDays(date, n), month: (n: number) => (form.monthBy === 'week' ? weekInMonth(date, n, chosenWeek(form)) : inMonths(date, n, monthDayOf(form))), year: (n: number) => inMonths(date, 12 * n, start.getDate()) }[form.unit];
  for (let n = 0; add(step(n)); n += interval);
  return found;
};

/** When the next one comes if it is done today; `null` when it comes at once. */
export const nextAfterDone = ({ rightAway, unit, interval }: TaskForm, today: string): string | null => {
  if (rightAway) return null;
  const day = dateOf(today).getDate();
  return { day: () => addDays(today, interval), week: () => addDays(today, 7 * interval), month: () => inMonths(today, interval, day), year: () => inMonths(today, 12 * interval, day) }[unit]();
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export type FormField = 'title' | 'members' | 'dayParts' | 'weekdays' | 'until' | 'duration';

/**
 * What is missing or wrong, by field, in the order of the screen. `before`: the task being changed. Its last time falls on
 * the end of the repetition, so the end is only looked at when the dates change.
 */
export const validate = (form: TaskForm, before?: TaskForm): ReadonlyArray<FormField> => {
  const scheduled = form.repeats && !form.afterDone;
  const minutes = Number(form.duration);
  const sameDates = before?.date === form.date && same(recurrenceOf(before), recurrenceOf(form));
  const wrong: ReadonlyArray<readonly [FormField, boolean]> = [
    ['title', form.title.trim() === ''],
    ['members', !form.open && form.memberIds.length === 0],
    ['weekdays', scheduled && form.unit === 'week' && form.weekdays.length === 0],
    ['dayParts', form.type === 'routine' && form.dayParts.length === 0],
    ['until', !sameDates && scheduled && form.until !== '' && form.date !== '' && (form.until <= form.date || (form.weekdays.length > 0 && firstDates(form, 1).length === 0))],
    ['duration', form.duration !== '' && !(Number.isInteger(minutes) && minutes >= 1 && minutes <= DURATION_MAX)],
  ];
  return wrong.flatMap(([field, is]) => (is ? [field] : []));
};

const assignmentOf = ({ open, memberIds, rotates }: TaskForm): NewChore['assignment'] =>
  open ? { kind: 'open' } : { kind: rotates && memberIds.length > 1 ? 'rotation' : 'members', memberIds };

export const commonOf = (form: TaskForm) => ({
  title: form.title.trim(),
  ...(form.icon ? { icon: form.icon } : {}),
  ...(form.description.trim() ? { description: form.description.trim() } : {}),
  ...(form.stars ? { stars: form.stars } : {}),
  ...(form.duration ? { durationMinutes: Number(form.duration) } : {}),
});

export const partsOf = (form: TaskForm) => DAY_PARTS.filter((part) => form.dayParts.includes(part));

export const routineOf = (form: TaskForm): NewRoutine => ({ ...commonOf(form), memberIds: form.memberIds, dayParts: partsOf(form), startDate: form.date, recurrence: scheduleOf(form) });

export const choreOf = (form: TaskForm, timeZone: string): NewChore => {
  const recurrence = recurrenceOf(form, timeZone);
  return {
    ...commonOf(form),
    assignment: assignmentOf(form),
    ...(form.date ? { date: form.date } : {}),
    ...(form.date && form.time ? { time: instantOf(form.date, form.time), reminder: form.reminder } : {}),
    ...(recurrence ? { recurrence } : {}),
  };
};

/** Without a rotation the order in which the members were chosen says nothing. */
const comparable = (form: TaskForm) => {
  const assignment = assignmentOf(form);
  return assignment.kind === 'members' ? { ...assignment, memberIds: [...assignment.memberIds].sort() } : assignment;
};

/** The new repetition only goes for this one and the next ones (RN-TAR-QUADRO-015); so does a rotation. */
export const changesRepetition = (before: TaskForm, after: TaskForm): boolean => {
  const turns = (form: TaskForm) => (assignmentOf(form).kind === 'rotation' ? comparable(form) : null);
  // Moving only this one of a monthly task to another day is not a new repetition.
  const moved = before.date !== after.date;
  const rule = (form: TaskForm) => (moved && form.repeats && !form.afterDone && form.unit === 'month' && monthFollows(form) ? [form.interval, form.until, form.monthBy] : recurrenceOf(form));
  const sameRule = same(recurrenceOf(before), recurrenceOf(after)) || same(rule(before), rule(after));
  return !sameRule || !same(turns(before), turns(after));
};

/** Another date for one occurrence, at the hour the clock already showed. */
export const dateChange = ({ occurrence, recurrence }: TaskDetail, date: string): TaskChanges => {
  const time = occurrence?.time;
  return { date: date || null, ...(date && time && recurrence?.mode !== 'scheduled' ? { time: instantOf(date, localTime(time)) } : {}) };
};

/** Only the fields the person changed, for the scope they chose. */
export const changesOf = (before: TaskForm, after: TaskForm, scope: 'this' | 'thisAndFollowing', timeZone: string): TaskChanges => {
  const time = after.date ? after.time : '';
  const timeChanged = time !== before.time;
  const { title, icon, description, stars, durationMinutes } = { icon: null, description: null, stars: 0, durationMinutes: null, ...commonOf(after) };
  const old = { icon: null, description: null, stars: 0, durationMinutes: null, ...commonOf(before) };
  const dateChanged = after.date !== before.date;
  // Without a zone the service only moves the date: the hour goes with it, as daylight saving time may change in between.
  const timeMoves = dateChanged && time !== '' && !(after.repeats && !after.afterDone);
  // The zone comes and goes with the hour, and a monthly repetition follows the new day.
  const ruleChanged = !same(recurrenceOf(before), recurrenceOf(after)) || (after.repeats && !after.afterDone && Boolean(time) !== Boolean(before.time));
  return {
    ...(title !== old.title ? { title } : {}),
    ...(icon !== old.icon ? { icon } : {}),
    ...(description !== old.description ? { description } : {}),
    ...(stars !== old.stars ? { stars } : {}),
    ...(durationMinutes !== old.durationMinutes ? { durationMinutes } : {}),
    ...(!same(comparable(before), comparable(after)) ? { assignment: assignmentOf(after) } : {}),
    ...(dateChanged ? { date: after.date || null } : {}),
    ...(timeChanged || timeMoves ? { time: time ? instantOf(after.date, time) : null } : {}),
    ...(time && after.reminder !== before.reminder ? { reminder: after.reminder } : {}),
    ...(after.type === 'routine' && !same(partsOf(before), partsOf(after)) ? { dayParts: partsOf(after) } : {}),
    ...(scope === 'thisAndFollowing' && ruleChanged ? { recurrence: recurrenceOf(after, timeZone) } : {}),
  };
};
