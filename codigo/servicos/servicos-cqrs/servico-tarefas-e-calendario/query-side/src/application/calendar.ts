// The family calendar (QRY-ListCalendarEntries, QRY-GetEvent, QRY-SearchCalendar): events of the family and, when asked
// for, the chores with a date. The days belong to the device, which puts each event with a time on its own.
import {
  addMonths,
  assertDate,
  daysBetween,
  daysOf,
  eventOn,
  eventsIn,
  loadWindow,
  localDateOf,
  maySeeEvent,
  occurrencesIn,
  showOn,
  walk,
  type CalendarEvent,
  type DirectoryMember,
  type EventOccurrence,
  type EventReminder,
  type EventWhen,
  type FamilyDirectory,
  type OccurrenceState,
  type ScheduledRecurrence,
} from '@mfp/servico-tarefas-e-calendario-shared';
import { DomainError, ForbiddenError, NotFoundError, ValidationError } from '@mfp/service-kit/errors';
import type { ReadModelRepository } from '../ports/read-model.ts';
import { PAGE_SIZE, plain } from './search.ts';

/** A line of the calendar. */
export interface CalendarEntry {
  readonly kind: 'event' | 'external' | 'chore';
  /** The series, in a chore. */
  readonly eventId: string;
  readonly occurrenceDate: string | null;
  readonly occurrenceKey: string | null;
  readonly title: string | null;
  readonly when: EventWhen;
  readonly memberIds: ReadonlyArray<string>;
  readonly location: string | null;
  readonly recurring: boolean;
  readonly calendarId: string | null;
  readonly state: OccurrenceState | null;
}

export interface CalendarEntries {
  readonly entries: ReadonlyArray<CalendarEntry>;
  /** Connected calendars with a problem: none until they exist (RF-TAR-AGENDA). */
  readonly problems: ReadonlyArray<never>;
}

export interface EventDetails {
  readonly kind: 'event' | 'external';
  readonly eventId: string;
  readonly occurrenceDate: string | null;
  readonly title: string | null;
  readonly when: EventWhen;
  readonly memberIds: ReadonlyArray<string>;
  readonly location: string | null;
  readonly notes: string | null;
  readonly recurrence: ScheduledRecurrence | null;
  readonly reminders: ReadonlyArray<EventReminder>;
  readonly timeZone: string | null;
  readonly calendar: null;
  readonly createdBy: string | null;
  readonly canEdit: boolean;
  readonly version: number | null;
}

export interface FoundEntries {
  readonly entries: ReadonlyArray<CalendarEntry>;
  readonly nextToken: string | null;
}

/** Six weeks: the month with the days of the weeks around it. */
export const MAX_DAYS = 42;
/** Lines in one answer, as in the contract. */
const MAX_ENTRIES = 5000;
/** The search goes 12 months back and forth (RN-TAR-CALENDARIO-009). */
const SEARCH_MONTHS = 12;
/** The calendar itself has no end; this only keeps the dates inside what the clock knows. */
const REACH_MONTHS = 1200;

const entryOf = ({ event, date, title, when, memberIds, location }: EventOccurrence): CalendarEntry => ({
  kind: 'event',
  eventId: event.id,
  occurrenceDate: date,
  occurrenceKey: null,
  title,
  when,
  memberIds,
  location,
  recurring: event.recurrence !== null,
  calendarId: null,
  state: null,
});

const startOf = (when: EventWhen): string => (when.allDay ? when.startDate : when.start);
/** By day, all-day ones first, then by time (RN-TAR-CALENDARIO-002). */
const orderOf = ({ when, title, eventId, occurrenceKey }: CalendarEntry): string => [daysOf(when)[0], when.allDay ? 0 : 1, startOf(when), title ?? '', eventId, occurrenceKey ?? ''].join('\n');

const sorted = (entries: ReadonlyArray<CalendarEntry>): CalendarEntry[] =>
  entries
    .map((entry) => ({ entry, order: orderOf(entry) }))
    .sort((a, b) => (a.order < b.order ? -1 : 1))
    .map(({ entry }) => entry);

interface Period {
  readonly from: string;
  readonly to: string;
  readonly today: string;
}

/** The layer "Tarefas domésticas": each occurrence on its own date. A routine is never in it (RN-TAR-CALENDARIO-010). */
const choresOf = async (read: ReadModelRepository, directory: FamilyDirectory, member: DirectoryMember, period: Period): Promise<CalendarEntry[]> => {
  const window = await loadWindow(read, directory, period);
  return occurrencesIn(window).flatMap((o) => {
    const { date, series } = o;
    if (series.type !== 'chore' || date === null || date < period.from || date > period.to) return [];
    const view = showOn(o, date, window, member);
    if (member.kind === 'dependent' && view.memberId !== null && view.memberId !== member.memberId) return [];
    const when: EventWhen = view.time ? { allDay: false, start: view.time, end: null } : { allDay: true, startDate: date, endDate: date };
    return [
      {
        kind: 'chore' as const,
        eventId: series.id,
        occurrenceDate: view.recurring ? o.originalDate : null,
        occurrenceKey: o.key,
        title: view.title,
        when,
        memberIds: view.memberId === null ? [] : [view.memberId],
        location: null,
        recurring: view.recurring,
        calendarId: null,
        state: view.state,
      },
    ];
  });
};

/** RF-TAR-CALENDARIO-001, -006, -007. */
export const entriesOf = async (
  read: ReadModelRepository,
  directory: FamilyDirectory,
  member: DirectoryMember,
  { includeChores, ...period }: Period & { readonly includeChores?: boolean },
): Promise<CalendarEntries> => {
  const { from, to, today } = period;
  assertDate(from, '/from');
  assertDate(to, '/to');
  const days = daysBetween(from, to) + 1;
  if (days < 1 || days > MAX_DAYS || from < addMonths(today, -REACH_MONTHS) || to > addMonths(today, REACH_MONTHS)) {
    throw new DomainError('period-out-of-range', `O calendário mostra até ${MAX_DAYS} dias de uma vez.`, 422, [{ pointer: '/to', detail: `1 to ${MAX_DAYS} days` }]);
  }
  const [events, chores] = await Promise.all([read.events(directory.familyId, from, to), includeChores ? choresOf(read, directory, member, period) : []]);
  const own = events.flatMap((event) => eventsIn(event, from, to).filter((o) => maySeeEvent(o, member)).map(entryOf));
  return { entries: sorted([...own, ...chores]).slice(0, MAX_ENTRIES), problems: [] };
};

/** An event, or one day of it, with everything there is to see and edit. */
export const eventOf = async (read: ReadModelRepository, familyId: string, member: DirectoryMember, eventId: string, occurrenceDate: string | undefined): Promise<EventDetails> => {
  if (occurrenceDate !== undefined) assertDate(occurrenceDate, '/occurrenceDate');
  const event = await read.get(familyId, 'CALEVENT', eventId);
  const asked = event?.recurrence && occurrenceDate !== undefined;
  const o = event && !event.deleted ? (asked ? eventOn(event, occurrenceDate) : { ...event, date: null }) : undefined;
  if (!event || !o) throw new NotFoundError('Este evento não existe mais.', 'event-not-found');
  if (!maySeeEvent(o, member)) throw new ForbiddenError('O dependente só vê os próprios eventos e os da família toda.', 'dependent-own-events-only');
  const { title, when, memberIds, location, notes, reminders, timeZone } = o;
  return {
    kind: 'event',
    eventId,
    occurrenceDate: o.date,
    title,
    when,
    memberIds,
    location,
    notes,
    recurrence: event.recurrence,
    reminders,
    timeZone,
    calendar: null,
    createdBy: event.createdBy,
    canEdit: member.kind === 'adult',
    version: event.version,
  };
};

/** Place in the answer: the next ones first, from the nearest, and then the past ones, also from the nearest. */
interface Place {
  readonly past: boolean;
  readonly start: string;
  readonly id: string;
}
const compare = (a: Place, b: Place): number => {
  if (a.past !== b.past) return a.past ? 1 : -1;
  if (a.start !== b.start) return a.start < b.start === a.past ? 1 : -1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
};
const encode = ({ past, start, id }: Place): string => Buffer.from([past ? 1 : 0, start, id].join('\n'), 'utf8').toString('base64url');
const decode = (token: string): Place => {
  const [past, start, id] = Buffer.from(token, 'base64url').toString('utf8').split('\n');
  if (!start || !id) throw new ValidationError('Invalid nextToken.', [{ pointer: '/nextToken', detail: 'invalid' }]);
  return { past: past === '1', start, id };
};

const textOf = ({ title, location, notes }: Pick<CalendarEvent, 'title' | 'location' | 'notes'>): string => plain([title, location ?? '', notes ?? ''].join('\n'));

const lastDayOf = ({ when, event }: EventOccurrence): string => {
  const zone = event.recurrence?.timeZone ?? event.timeZone;
  return when.allDay || !zone ? daysOf(when)[1] : localDateOf(when.end ?? when.start, zone);
};

/** RF-TAR-CALENDARIO-005: an event that repeats comes once, on its next day or, when it is over, on the last one. */
export const searchEvents = async (
  read: ReadModelRepository,
  familyId: string,
  member: DirectoryMember,
  { text, today, nextToken }: { readonly text: string; readonly today: string; readonly nextToken: string | undefined },
): Promise<FoundEntries> => {
  const wanted = plain(text);
  if (wanted.length < 2) throw new ValidationError('A busca precisa de 2 caracteres.', [{ pointer: '/text', detail: 'at least 2 characters' }]);
  const after = nextToken === undefined ? undefined : decode(nextToken);
  const [from, to] = [addMonths(today, -SEARCH_MONTHS), addMonths(today, SEARCH_MONTHS)];
  const matches = (o: EventOccurrence): boolean => maySeeEvent(o, member) && textOf(o).includes(wanted);
  const inReach = ({ when }: EventOccurrence): boolean => daysOf(when)[0] <= to && daysOf(when)[1] >= from;

  const nearest = (event: CalendarEvent): EventOccurrence | undefined => {
    if (![event, ...Object.values(event.exceptions)].some((o) => textOf({ title: '', location: null, notes: null, ...o }).includes(wanted))) return undefined;
    for (const o of walk(event, today, 1)) {
      if (o.date !== null && o.date > to) break;
      if (matches(o) && inReach(o)) return o;
    }
    for (const o of walk(event, today, -1)) {
      if (o.date !== null && o.date < from) break;
      if (matches(o) && inReach(o)) return o;
    }
    return undefined;
  };

  const found = (await read.events(familyId, from, to))
    .flatMap((event) => {
      const o = nearest(event);
      return o ? [{ o, place: { past: lastDayOf(o) < today, start: startOf(o.when), id: event.id } }] : [];
    })
    .filter(({ place }) => !after || compare(place, after) > 0)
    .sort((a, b) => compare(a.place, b.place));
  const page = found.slice(0, PAGE_SIZE);
  return { entries: page.map(({ o }) => entryOf(o)), nextToken: found.length > page.length ? encode((page.at(-1) as (typeof page)[number]).place) : null };
};
