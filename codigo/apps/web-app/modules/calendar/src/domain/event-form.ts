// What the person fills in to create or change an event, its rules and the commands that come out of it
// (RF-TAR-CALENDARIO-002 and -003).
import type { CalendarItem, FamilyContext } from './calendar.ts';
import { addDays, dateOf, daysBetween, instantOf, localDate, timeOf, WEEKDAYS, weekdayOf, type Weekday } from './dates.ts';
import { chosenDay, chosenWeek, followsDate, isMonthDay, type MonthChoice } from './month-day.ts';
import type { EventChanges, EventDetail, NewEvent, Recurrence, Reminder } from './event.ts';

export type RepeatUnit = 'day' | 'week' | 'month' | 'year';

export interface EventForm extends MonthChoice {
  readonly title: string;
  readonly allDay: boolean;
  readonly startDate: string;
  /** Local `HH:MM`; the hours stay here while the event is all day, in case it stops being. */
  readonly startTime: string;
  readonly endDate: string;
  readonly endTime: string;
  readonly repeats: boolean;
  readonly unit: RepeatUnit;
  readonly interval: number;
  readonly weekdays: ReadonlyArray<Weekday>;
  readonly until: string;
  readonly memberIds: ReadonlyArray<string>;
  readonly reminders: ReadonlyArray<Reminder>;
  readonly location: string;
  readonly notes: string;
}

export const TITLE_MAX = 100;
export const LOCATION_MAX = 200;
export const NOTES_MAX = 1000;
export const INTERVAL_MAX: Readonly<Record<RepeatUnit, number>> = { day: 30, week: 12, month: 12, year: 5 };

const HOUR = 3_600_000;
const defaultReminders = (allDay: boolean): ReadonlyArray<Reminder> => [allDay ? 'dayBeforeAt9' : '30min'];

/** An hour long, from the next full hour. Only today moves on to the next day: another day is the one that was chosen, so there it still ends. */
export const emptyForm = (date: string, now: Date): EventForm => {
  const start = dateOf(date);
  start.setHours(date === localDate(now) ? now.getHours() + 1 : Math.min(now.getHours() + 1, 22));
  const end = new Date(start.getTime() + HOUR);
  const startDate = localDate(start);
  return {
    title: '',
    allDay: false,
    startDate,
    startTime: timeOf(start.toISOString()),
    endDate: localDate(end),
    endTime: timeOf(end.toISOString()),
    repeats: false,
    unit: 'week',
    interval: 1,
    weekdays: [weekdayOf(startDate)],
    monthBy: 'week',
    monthWeek: null,
    monthDay: null,
    until: '',
    memberIds: [],
    reminders: defaultReminders(false),
    location: '',
    notes: '',
  };
};

const UNIT_OF = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' } as const;

export const formOf = ({ title, when, memberIds, location, notes, recurrence, reminders }: EventDetail, now: Date): EventForm => {
  const startDate = when.allDay ? when.startDate : localDate(new Date(when.start));
  const end = when.allDay ? null : (when.end ?? when.start);
  return {
    ...emptyForm(startDate, now),
    startDate,
    weekdays: [weekdayOf(startDate)],
    title: title ?? '',
    allDay: when.allDay,
    ...(when.allDay
      ? { endDate: when.endDate, startTime: '09:00', endTime: '10:00' }
      : { startTime: timeOf(when.start), endDate: localDate(new Date(end ?? when.start)), endTime: timeOf(end ?? when.start) }),
    memberIds,
    reminders,
    location: location ?? '',
    notes: notes ?? '',
    ...(recurrence
      ? {
          repeats: true,
          unit: UNIT_OF[recurrence.frequency],
          interval: recurrence.interval,
          until: recurrence.until ?? '',
          ...(recurrence.frequency === 'weekly' ? { weekdays: recurrence.weekdays } : {}),
          ...(recurrence.frequency !== 'monthly' ? {} : 'week' in recurrence ? { monthBy: 'week', monthWeek: { week: recurrence.week, weekday: recurrence.weekday } } : { monthBy: 'day', monthDay: recurrence.monthDay }),
        }
      : {}),
  };
};

const startOf = (form: EventForm): Date => new Date(instantOf(form.startDate, form.startTime));
const endOf = (form: EventForm): Date => new Date(instantOf(form.endDate, form.endTime));

/** The start moves the end along, so the event keeps how long it takes. */
export const withStart = (form: EventForm, changes: Partial<Pick<EventForm, 'startDate' | 'startTime'>>): Partial<EventForm> => {
  const next = { ...form, ...changes };
  if (next.startTime === '' || form.startTime === '' || form.endTime === '') return changes;
  if (form.allDay) return { ...changes, endDate: addDays(form.endDate, daysBetween(form.startDate, next.startDate)) };
  const end = new Date(startOf(next).getTime() + endOf(form).getTime() - startOf(form).getTime());
  return { ...changes, endDate: localDate(end), endTime: timeOf(end.toISOString()) };
};

/** The reminders of an event with an hour do not go for one of the whole day, and the other way around. Until midnight is still one day. */
export const withAllDay = (form: EventForm, allDay: boolean): Partial<EventForm> => {
  const { startDate, startTime, endDate, endTime } = form;
  const midnight = endTime === '00:00' && startTime > endTime;
  return {
    allDay,
    reminders: form.reminders.length > 0 ? defaultReminders(allDay) : [],
    ...(midnight && allDay && endDate > startDate ? { endDate: addDays(endDate, -1) } : {}),
    ...(midnight && !allDay ? { endDate: addDays(endDate, 1) } : {}),
  };
};

/** The weekday, in a new event, and the way of every month follow the date while nobody chose others. */
export const withDate = (form: EventForm, startDate: string, editing: boolean): Partial<EventForm> => {
  const follows = !editing && form.weekdays.length === 1 && form.weekdays[0] === weekdayOf(form.startDate);
  return { ...withStart(form, { startDate }), ...(followsDate(form, form.startDate) ? { monthDay: null, monthWeek: null } : {}), ...(follows ? { weekdays: [weekdayOf(startDate)] } : {}) };
};

export type FormField = 'title' | 'start' | 'end' | 'weekdays' | 'until';

/** The first day a repetition by weeks falls on; the weeks start on Monday, as in the service (ISO 8601). */
const firstOfWeeks = ({ startDate, weekdays, interval }: EventForm): string => {
  if (weekdays.length === 0) return startDate;
  const monday = addDays(startDate, -((dateOf(startDate).getDay() + 6) % 7));
  const days = [0, 7 * interval].flatMap((week) => [0, 1, 2, 3, 4, 5, 6].map((day) => addDays(monday, week + day)));
  return days.find((day) => day >= startDate && weekdays.includes(weekdayOf(day))) ?? startDate;
};

/** The first day a repetition by months falls on: in the month of the date or, if it already went by there, in the next one. */
const firstOfMonths = (form: EventForm): string => {
  const { startDate, interval } = form;
  const rule = form.monthBy === 'week' ? chosenWeek(form, startDate) : { monthDay: chosenDay(form, startDate) };
  const start = dateOf(startDate);
  for (const months of [0, interval]) {
    const first = localDate(new Date(start.getFullYear(), start.getMonth() + months, 1));
    const day = Array.from({ length: 31 }, (_, i) => addDays(first, i)).find((d) => d >= startDate && d.slice(0, 7) === first.slice(0, 7) && isMonthDay(rule, d));
    if (day) return day;
  }
  return startDate;
};

/** The end of the repetition has to be after this day, for it to have at least one date. */
export const endsAfter = (form: EventForm, editing: boolean): string => {
  const beforeFirst = addDays(form.unit === 'week' ? firstOfWeeks(form) : form.unit === 'month' ? firstOfMonths(form) : form.startDate, -1);
  // A new one that ends on the day it starts does not repeat; of one that exists, it can be the last time.
  return editing || beforeFirst > form.startDate ? beforeFirst : form.startDate;
};

/**
 * What is missing or wrong, by field, in the order of the screen. `before`: the event being changed. Its last time falls on
 * the end of the repetition, so the end is only looked at when the repetition changes.
 */
export const validate = (form: EventForm, before?: EventForm): ReadonlyArray<FormField> => {
  const noStart = !form.allDay && form.startTime === '';
  const backwards = form.allDay ? form.endDate < form.startDate : form.endTime === '' || (!noStart && endOf(form) < startOf(form));
  const wrong: ReadonlyArray<readonly [FormField, boolean]> = [
    ['title', form.title.trim() === ''],
    ['start', noStart],
    ['end', backwards],
    ['weekdays', form.repeats && form.unit === 'week' && form.weekdays.length === 0],
    ['until', form.repeats && form.until !== '' && (!before || changesRepetition(before, form)) && form.until <= endsAfter(form, before !== undefined)],
  ];
  return wrong.flatMap(([field, is]) => (is ? [field] : []));
};

const whenOf = (form: EventForm): NewEvent['when'] =>
  form.allDay ? { allDay: true, startDate: form.startDate, endDate: form.endDate } : { allDay: false, start: startOf(form).toISOString(), end: endOf(form).toISOString() };

export const recurrenceOf = (form: EventForm, timeZone?: string): Recurrence | null => {
  if (!form.repeats) return null;
  const common = { mode: 'scheduled' as const, interval: form.interval, ...(form.until ? { until: form.until } : {}), ...(!form.allDay && timeZone ? { timeZone } : {}) };
  switch (form.unit) {
    case 'day':
      return { ...common, frequency: 'daily' };
    case 'week':
      return { ...common, frequency: 'weekly', weekdays: WEEKDAYS.filter((d) => form.weekdays.includes(d)) };
    case 'month':
      return { ...common, frequency: 'monthly', ...(form.monthBy === 'week' ? chosenWeek(form, form.startDate) : { monthDay: chosenDay(form, form.startDate) }) };
    case 'year':
      return { ...common, frequency: 'yearly' };
  }
};

export const newEventOf = (form: EventForm, timeZone: string): NewEvent => {
  const recurrence = recurrenceOf(form, timeZone);
  return {
    title: form.title.trim(),
    when: whenOf(form),
    memberIds: form.memberIds,
    ...(form.location.trim() ? { location: form.location.trim() } : {}),
    ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
    ...(recurrence ? { recurrence } : {}),
    reminders: form.reminders,
    timeZone,
  };
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const sorted = (list: ReadonlyArray<string>) => [...list].sort();

/** A new repetition is never for only one of them. Moving a monthly event to another day is not a new repetition. */
export const changesRepetition = (before: EventForm, after: EventForm): boolean => {
  const moved = before.startDate !== after.startDate;
  const rule = (form: EventForm) => (moved && form.repeats && form.unit === 'month' && followsDate(form, form.startDate) ? [form.interval, form.until, form.monthBy] : recurrenceOf(form));
  return !same(recurrenceOf(before), recurrenceOf(after)) && !same(rule(before), rule(after));
};

/** Only what the person changed: the rest stays as somebody else may have left it. */
export const changesOf = (before: EventForm, after: EventForm, timeZone: string): EventChanges => {
  const { title, location, notes } = { location: null, notes: null, ...newEventOf(after, timeZone) };
  const old = { location: null, notes: null, ...newEventOf(before, timeZone) };
  const moved = !same(whenOf(before), whenOf(after));
  const rule = changesRepetition(before, after);
  return {
    ...(title !== old.title ? { title } : {}),
    ...(moved ? { when: whenOf(after) } : {}),
    ...(same(sorted(before.memberIds), sorted(after.memberIds)) ? {} : { memberIds: after.memberIds }),
    ...(location !== old.location ? { location } : {}),
    ...(notes !== old.notes ? { notes } : {}),
    ...(rule ? { recurrence: recurrenceOf(after, timeZone) } : {}),
    ...(same(sorted(before.reminders), sorted(after.reminders)) ? {} : { reminders: after.reminders }),
    ...(moved || rule || !same(before.reminders, after.reminders) ? { timeZone } : {}),
  };
};

export interface Conflict {
  readonly memberId: string;
  readonly item: CalendarItem;
}

/** The first event at the same time with somebody who takes part: it warns and does not stop (RN-TAR-CALENDARIO-006). */
export const conflictOf = (form: EventForm, items: ReadonlyArray<CalendarItem>, eventId: string | undefined, { members }: Pick<FamilyContext, 'members'>): Conflict | null => {
  if (form.allDay || form.memberIds.length === 0 || validate(form).some((field) => field === 'start' || field === 'end')) return null;
  const [start, end] = [startOf(form), endOf(form)];
  for (const item of items) {
    const { when } = item;
    if (when.allDay || !when.end || item.id === eventId || new Date(when.start) >= end || new Date(when.end) <= start) continue;
    const busy = members.find(({ memberId }) => form.memberIds.includes(memberId) && (item.memberIds.length === 0 || item.memberIds.includes(memberId)));
    if (busy) return { memberId: busy.memberId, item };
  }
  return null;
};
