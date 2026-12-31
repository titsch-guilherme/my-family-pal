// Events of the family calendar (RN-TAR-CALENDARIO-003, -005): one document per event, repeating or not, and its
// occurrences calculated on every read, as with the tasks (ADR-0087). An occurrence is named by its original date.
import { addDays, daysBetween, localDateOf, shiftTime } from './dates.ts';
import type { CalendarEvent, DirectoryMember, EventChange, EventWhen } from './model.ts';
import { Cycles } from './recurrence.ts';

/** After every date: the last day of a repetition without an end. */
export const NEVER_ENDS = '9999-12-31';
/** An event this short is found by its first day; a longer one, or a repeating one, by its last (`layout.ts`). */
export const SHORT_DAYS = 7;

/** What an occurrence shows: the fields of the event, with what was changed only this time. */
export type EventFields = Pick<CalendarEvent, 'title' | 'when' | 'memberIds' | 'location' | 'notes' | 'reminders' | 'timeZone'>;

export interface EventOccurrence extends EventFields {
  readonly event: CalendarEvent;
  /** Original date; `null` in an event that does not repeat. */
  readonly date: string | null;
}

/** First and last day: the ones of an all-day event or, with a time, the UTC days, which the device may read as one more or one less. */
export const daysOf = (when: EventWhen): readonly [string, string] =>
  when.allDay ? [when.startDate, when.endDate] : [when.start.slice(0, 10), (when.end ?? when.start).slice(0, 10)];

const lengthOf = (when: EventWhen): number => {
  const [first, last] = daysOf(when);
  return daysBetween(first, last) + 1;
};

export const shiftWhen = (when: EventWhen, days: number, timeZone: string | undefined): EventWhen => {
  if (when.allDay) return { allDay: true, startDate: addDays(when.startDate, days), endDate: addDays(when.endDate, days) };
  const start = shiftTime(when.start, days, timeZone);
  const end = when.end && shiftTime(when.end, days, timeZone);
  // An end inside the hour that daylight saving skips goes back one hour, maybe to before the start: the duration stays.
  if (end && Date.parse(end) < Date.parse(start)) return { allDay: false, start, end: shiftTime(new Date(Date.parse(start) + Date.parse(when.end as string) - Date.parse(when.start)).toISOString(), 0, undefined) };
  return { allDay: false, start, end };
};

/** The date an event starts on: with a time, on the clock of the zone it repeats in. */
export const startDateOf = (when: EventWhen, timeZone: string | null | undefined): string => {
  if (when.allDay) return when.startDate;
  return timeZone ? localDateOf(when.start, timeZone) : when.start.slice(0, 10);
};

type Repeating = CalendarEvent & { readonly recurrence: NonNullable<CalendarEvent['recurrence']> };
const repeats = (event: CalendarEvent): event is Repeating => event.recurrence !== null;

/** Original date of the first occurrence of an event that repeats: the event is stored on it. */
export const firstDateOf = (event: Pick<CalendarEvent, 'when' | 'recurrence'>): string => startDateOf(event.when, event.recurrence?.timeZone);

const cyclesOf = (event: Repeating): Cycles => new Cycles(event.recurrence, firstDateOf(event));

/** When the repetition alone puts an occurrence, whatever was changed only that time. */
export const plannedOn = (event: CalendarEvent, date: string): EventWhen => shiftWhen(event.when, daysBetween(firstDateOf(event), date), event.recurrence?.timeZone);

const at = (event: CalendarEvent, date: string | null): EventOccurrence[] => {
  const { deleted, ...change }: EventChange = (date && event.exceptions[date]) || {};
  if (deleted) return [];
  const { title, memberIds, location, notes, reminders, timeZone } = event;
  const when = change.when ?? (date === null ? event.when : plannedOn(event, date));
  return [{ title, memberIds, location, notes, reminders, timeZone, ...change, when, event, date }];
};

/** The occurrence of a date (`null`: the event does not repeat), or `undefined` when there is none. */
export const eventOn = (event: CalendarEvent, date: string | null): EventOccurrence | undefined => {
  if (!repeats(event)) return at(event, null)[0];
  return date !== null && cyclesOf(event).from(date)?.date === date ? at(event, date)[0] : undefined;
};

/** The day belongs to the device, so an event with a time comes with a day to spare on both ends. */
const shows = (when: EventWhen, from: string, to: string): boolean => {
  const spare = when.allDay ? 0 : 1;
  const [first, last] = daysOf(when);
  return first <= addDays(to, spare) && last >= addDays(from, -spare);
};

/** Dates of the occurrences moved by a change to only one of them. */
const movedDates = (event: CalendarEvent): string[] => Object.entries(event.exceptions).flatMap(([date, change]) => (change.when ? [date] : []));

export const eventsIn = (event: CalendarEvent, from: string, to: string): EventOccurrence[] => {
  if (!repeats(event)) return at(event, null).filter((o) => shows(o.when, from, to));
  const cycles = cyclesOf(event);
  // One that started before the period may still be going on.
  const planned = cycles.between(addDays(from, -lengthOf(event.when) - 1), addDays(to, 1)).map((c) => c.date);
  const moved = movedDates(event).filter((date) => cycles.from(date)?.date === date);
  return [...new Set([...planned, ...moved])].flatMap((date) => at(event, date)).filter((o) => shows(o.when, from, to));
};

/** Occurrences from a date on, or before it from the nearest back, one at a time: whoever looks for the next one stops at it. */
export function* walk(event: CalendarEvent, date: string, step: 1 | -1): Generator<EventOccurrence> {
  if (!repeats(event)) return void (yield* at(event, null));
  const cycles = cyclesOf(event);
  const first = step === 1 ? cycles.from(date) : cycles.upTo(addDays(date, -1));
  for (let cycle = first; cycle; cycle = cycles.at(cycle.index + step)) yield* at(event, cycle.date);
}

/** Last day the event can still be on. */
export const lastDayOf = (event: CalendarEvent): string => {
  if (!repeats(event)) return daysOf(event.when)[1];
  const { until } = event.recurrence;
  if (!until || until.startsWith('9')) return NEVER_ENDS;
  const moved = Object.values(event.exceptions).flatMap(({ when }) => (when ? [daysOf(when)[1]] : []));
  return [addDays(until, lengthOf(event.when)), ...moved].reduce((a, b) => (a > b ? a : b));
};

/** An event that repeats or lasts for long is found by its last day; the others, by the first. */
export const isLong = (event: CalendarEvent): boolean => repeats(event) || lengthOf(event.when) > SHORT_DAYS;

/** A dependent with an account sees the events they are in and the ones of the whole family (RN-TAR-CALENDARIO-012). */
export const maySeeEvent = ({ memberIds }: Pick<EventFields, 'memberIds'>, member: DirectoryMember): boolean =>
  member.kind === 'adult' || memberIds.length === 0 || memberIds.includes(member.memberId);
