// The family calendar (QRY-ListCalendarEntries, QRY-GetEvent, QRY-SearchCalendar): events of the family and, when asked
// for, the chores with a date. The days belong to the device, which puts each event with a time on its own.
import {
  addMonths,
  assertDate,
  daysBetween,
  daysOf,
  enabledCalendars,
  eventOn,
  eventsIn,
  loadWindow,
  localDateOf,
  maySeeEvent,
  occurrencesIn,
  placeOf,
  problemOf,
  showOn,
  walk,
  type CalendarConnection,
  type CalendarEvent,
  type CalendarInConnection,
  type CalendarProblem,
  type DirectoryMember,
  type EventOccurrence,
  type EventReminder,
  type EventWhen,
  type ExternalCopyReader,
  type ExternalEvent,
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
  /** Of what the person who asks connected (RN-TAR-AGENDA-011). */
  readonly problems: ReadonlyArray<ConnectionProblem>;
}

export interface ConnectionProblem {
  readonly connectionId: string | null;
  readonly calendarId: string | null;
  readonly problem: CalendarProblem;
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
  readonly calendar: { readonly calendarId: string; readonly name: string } | null;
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

/** With a day to spare on both ends when there is a time, as the day belongs to the device. */
const showsIn = (when: EventWhen, from: string, to: string): boolean => {
  const [first, last] = daysOf(when);
  const spare = when.allDay ? 0 : 1;
  return daysBetween(first, to) >= -spare && daysBetween(from, last) >= -spare;
};

const startOf = (when: EventWhen): string => (when.allDay ? when.startDate : when.start);
/** By day, all-day ones first, then by time (RN-TAR-CALENDARIO-002). */
const orderOf = ({ when, title, eventId, occurrenceKey }: CalendarEntry): string => [daysOf(when)[0], when.allDay ? 0 : 1, startOf(when), title ?? '', eventId, occurrenceKey ?? ''].join('\n');

const sorted = (entries: ReadonlyArray<CalendarEntry>): CalendarEntry[] =>
  entries
    .map((entry) => ({ entry, order: orderOf(entry) }))
    .sort((a, b) => (a.order < b.order ? -1 : 1))
    .map(({ entry }) => entry);

/** An event of a connected calendar is of the owner of the calendar, and "Busy only" shows no text (RN-TAR-AGENDA-006, -007). */
const shownAs = ({ calendar }: CalendarInConnection, event: ExternalEvent): ExternalEvent & { readonly memberIds: ReadonlyArray<string> } => ({
  ...event,
  // The copy may still have the text for a moment after the choice changes.
  ...(calendar.detail === 'busyOnly' ? { title: null, location: null, notes: null } : {}),
  memberIds: calendar.ownerMemberId === null ? [] : [calendar.ownerMemberId],
});

const externalEntry = (found: CalendarInConnection, event: ExternalEvent): CalendarEntry => {
  const { id, title, when, memberIds, location, recurring } = shownAs(found, event);
  return { kind: 'external', eventId: id, occurrenceDate: null, occurrenceKey: null, title, when, memberIds, location, recurring, calendarId: found.calendar.calendarId, state: null };
};

/** Events of the connected calendars that are on. */
const externalIn = async (connections: ReadonlyArray<CalendarConnection>, copy: ExternalCopyReader, familyId: string, member: DirectoryMember, from: string, to: string): Promise<Array<readonly [CalendarInConnection, ExternalEvent]>> => {
  const seen = enabledCalendars(connections).filter((found) => maySeeEvent({ memberIds: found.calendar.ownerMemberId === null ? [] : [found.calendar.ownerMemberId] }, member));
  const copies = await Promise.all(seen.map(async (found) => (await copy.events(familyId, found.calendar.calendarId, from, to)).map((event) => [found, event] as const)));
  return copies.flat().filter(([, { when }]) => showsIn(when, from, to));
};

const problemsOf = async (connections: ReadonlyArray<CalendarConnection>, copy: ExternalCopyReader, familyId: string, member: DirectoryMember, now: Date): Promise<ConnectionProblem[]> => {
  const mine = connections.filter((c) => c.connectedBy === member.memberId);
  if (mine.length === 0) return [];
  const statuses = new Map((await copy.statuses(familyId)).map((s) => [s.calendarId, s]));
  return mine.flatMap((connection): ConnectionProblem[] => {
    const problems = enabledCalendars([connection]).flatMap(({ calendar }) => {
      const problem = problemOf(statuses.get(calendar.calendarId), now);
      return problem ? [{ calendarId: calendar.calendarId, problem }] : [];
    });
    const [first] = problems;
    if (!first) return [];
    if (connection.provider === 'link') return [{ connectionId: null, ...first }];
    return [{ connectionId: connection.id, calendarId: null, problem: problems.find((p) => p.problem === 'reauthRequired')?.problem ?? first.problem }];
  });
};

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
  copy: ExternalCopyReader,
  now: Date,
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
  const { familyId } = directory;
  const connections = await read.connections(familyId);
  const [events, chores, external, problems] = await Promise.all([
    read.events(familyId, from, to),
    includeChores ? choresOf(read, directory, member, period) : [],
    externalIn(connections, copy, familyId, member, from, to),
    problemsOf(connections, copy, familyId, member, now),
  ]);
  const own = events.flatMap((event) => eventsIn(event, from, to).filter((o) => maySeeEvent(o, member)).map(entryOf));
  return { entries: sorted([...own, ...chores, ...external.map(([found, event]) => externalEntry(found, event))]).slice(0, MAX_ENTRIES), problems };
};

const noEvent = (): NotFoundError => new NotFoundError('Este evento não existe mais.', 'event-not-found');
const notYours = (): ForbiddenError => new ForbiddenError('O dependente só vê os próprios eventos e os da família toda.', 'dependent-own-events-only');

/** Only to look at: it changes in the calendar it came from (RN-TAR-CALENDARIO-007). */
const externalOf = async (read: ReadModelRepository, copy: ExternalCopyReader, familyId: string, member: DirectoryMember, eventId: string, calendarId: string): Promise<EventDetails> => {
  const found = enabledCalendars(await read.connections(familyId)).find(({ calendar }) => calendar.calendarId === calendarId);
  const event = found && (await copy.event(familyId, eventId));
  if (!event) throw noEvent();
  const { title, when, memberIds, location, notes } = shownAs(found, event);
  if (!maySeeEvent({ memberIds }, member)) throw notYours();
  const { name } = found.calendar;
  return { kind: 'external', eventId, occurrenceDate: null, title, when, memberIds, location, notes, recurrence: null, reminders: [], timeZone: null, calendar: { calendarId, name }, createdBy: null, canEdit: false, version: null };
};

/** An event, or one day of it, with everything there is to see and edit. */
export const eventOf = async (read: ReadModelRepository, copy: ExternalCopyReader, familyId: string, member: DirectoryMember, eventId: string, occurrenceDate: string | undefined): Promise<EventDetails> => {
  if (occurrenceDate !== undefined) assertDate(occurrenceDate, '/occurrenceDate');
  const place = placeOf(eventId);
  if (place) return externalOf(read, copy, familyId, member, eventId, place.calendarId);
  const event = await read.get(familyId, 'CALEVENT', eventId);
  const asked = event?.recurrence && occurrenceDate !== undefined;
  const o = event && !event.deleted ? (asked ? eventOn(event, occurrenceDate) : { ...event, date: null }) : undefined;
  if (!event || !o) throw noEvent();
  if (!maySeeEvent(o, member)) throw notYours();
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
  copy: ExternalCopyReader,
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

  const [events, external] = await Promise.all([read.events(familyId, from, to), externalIn(await read.connections(familyId), copy, familyId, member, from, to)]);
  const own = events.flatMap((event) => {
    const o = nearest(event);
    return o ? [{ entry: entryOf(o), place: { past: lastDayOf(o) < today, start: startOf(o.when), id: event.id } }] : [];
  });
  // Each day of an event that repeats outside is an event here: the copy has no repetition (RN-TAR-CALENDARIO-009).
  const outside = external.flatMap(([calendar, event]) => {
    const { title, location, notes, when } = shownAs(calendar, event);
    if (title === null || !textOf({ title, location, notes }).includes(wanted)) return [];
    return [{ entry: externalEntry(calendar, event), place: { past: daysOf(when)[1] < today, start: startOf(when), id: event.id } }];
  });

  const found = [...own, ...outside]
    .filter(({ place }) => !after || compare(place, after) > 0)
    .sort((a, b) => compare(a.place, b.place));
  const page = found.slice(0, PAGE_SIZE);
  return { entries: page.map(({ entry }) => entry), nextToken: found.length > page.length ? encode((page.at(-1) as (typeof page)[number]).place) : null };
};
