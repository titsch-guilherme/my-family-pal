// Creating, editing and deleting an event of the family calendar (RN-TAR-CALENDARIO-004 to -007). "Only this" writes an
// exception in the event; "this and the next ones" ends the repetition on the day before and starts another event.
import {
  activeMember,
  addDays,
  monthWeekOf,
  weekdayInMonth,
  addMonths,
  assertAdult,
  assertDate,
  Cycles,
  daysBetween,
  daysOf,
  eventOn,
  firstDateOf,
  isTimeZone,
  monthsBetween,
  plannedOn,
  shiftTime,
  shiftWhen,
  startDateOf,
  WEEKDAYS,
  type CalendarEvent,
  type EventChange,
  type EventFields,
  type EventReminder,
  type EventWhen,
  type ScheduledRecurrence,
} from '@mfp/servico-tarefas-e-calendario-shared';
import { ConflictError, DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { checkRule, invalid } from './tasks.ts';
import type { Work } from './work.ts';

type WhenInput = { readonly allDay: false; readonly start: string; readonly end?: string } | { readonly allDay: true; readonly startDate: string; readonly endDate?: string };
export type EventScope = 'this' | 'thisAndFollowing' | 'all';

export interface CreateEventInput {
  readonly title: string;
  readonly when: WhenInput;
  readonly memberIds?: ReadonlyArray<string>;
  readonly location?: string;
  readonly notes?: string;
  readonly recurrence?: ScheduledRecurrence;
  readonly reminders?: ReadonlyArray<EventReminder>;
  readonly timeZone?: string;
}

export interface EventChanges {
  readonly title?: string;
  readonly when?: WhenInput;
  readonly memberIds?: ReadonlyArray<string>;
  readonly location?: string | null;
  readonly notes?: string | null;
  readonly recurrence?: ScheduledRecurrence | null;
  readonly reminders?: ReadonlyArray<EventReminder>;
  readonly timeZone?: string;
}

export interface UpdateEventInput {
  readonly eventId: string;
  readonly occurrenceDate?: string;
  readonly scope: EventScope;
  readonly changes: EventChanges;
  readonly expectedVersion: number;
}

export interface DeleteEventInput {
  readonly eventId: string;
  readonly occurrenceDate?: string;
  readonly scope: EventScope;
}

/** Technical limits: the document has to fit in an item (400 KB), and a read cannot go through years of one occurrence. */
export const MAX_CHANGED_ONCE = 300;
const MAX_EXCEPTIONS_BYTES = 300_000;
export const MAX_REPEATING_DAYS = 366;

type Fields = EventFields & Pick<CalendarEvent, 'recurrence'>;

const instant = (value: string, pointer: string): string => {
  if (Number.isNaN(Date.parse(value))) throw invalid(pointer, 'invalid time', 'Hora inválida.');
  return shiftTime(value, 0, undefined);
};

const whenOf = (input: WhenInput): EventWhen => {
  const when: EventWhen = input.allDay
    ? { allDay: true, startDate: input.startDate, endDate: input.endDate ?? input.startDate }
    : { allDay: false, start: instant(input.start, '/when/start'), end: input.end === undefined ? null : instant(input.end, '/when/end') };
  if (when.allDay) {
    assertDate(when.startDate, '/when/startDate');
    assertDate(when.endDate, '/when/endDate');
  }
  const backwards = when.allDay ? when.endDate < when.startDate : when.end !== null && Date.parse(when.end) < Date.parse(when.start);
  if (backwards) throw new DomainError('event-ends-before-start', 'O fim não pode ser antes do início.', 422, [{ pointer: when.allDay ? '/when/endDate' : '/when/end', detail: 'before the start' }]);
  return when;
};

/** 30 minutes before or, in an all-day event, at 9 o'clock on the day before (RN-TAR-LEMBRETE-007). */
const defaultReminders = (when: EventWhen): ReadonlyArray<EventReminder> => [when.allDay ? 'dayBeforeAt9' : '30min'];

/** Rules between the fields, on a new event and on an edited one. A repetition is stored on its first date. */
const checked = (fields: Fields): Fields => {
  const { when, recurrence, reminders, timeZone } = fields;
  if (timeZone && !isTimeZone(timeZone)) throw invalid('/timeZone', 'invalid time zone', 'Fuso inválido.');
  if (reminders.some((reminder) => (reminder === 'dayBeforeAt9') !== when.allDay)) {
    throw invalid('/reminders', when.allDay ? 'only dayBeforeAt9 in an all-day event' : 'dayBeforeAt9 only in an all-day event', 'Este lembrete não vale para este tipo de evento.');
  }
  if (when.allDay && reminders.length > 0 && !timeZone) throw invalid('/timeZone', 'required with a reminder in an all-day event', 'O lembrete de um dia inteiro precisa do fuso do aparelho.');
  if (!recurrence) return fields;
  if (when.allDay && recurrence.timeZone) throw invalid('/recurrence/timeZone', 'only with a time', 'O fuso só existe na repetição com hora.');
  if (!when.allDay && !recurrence.timeZone) throw invalid('/recurrence/timeZone', 'required with a time', 'A repetição com hora precisa do fuso do aparelho.');
  if (recurrence.timeZone && !isTimeZone(recurrence.timeZone)) throw invalid('/recurrence/timeZone', 'invalid time zone', 'Fuso inválido.');
  const [first, last] = daysOf(when);
  if (daysBetween(first, last) >= MAX_REPEATING_DAYS) throw new DomainError('event-too-long', 'Um evento que se repete dura no máximo um ano.', 422, [{ pointer: '/when', detail: `more than ${MAX_REPEATING_DAYS} days` }]);
  const start = startDateOf(when, recurrence.timeZone);
  checkRule(recurrence, start);
  const planned = new Cycles(recurrence, start).at(0)?.date ?? start;
  return { ...fields, when: shiftWhen(when, daysBetween(start, planned), recurrence.timeZone), timeZone: timeZone ?? recurrence.timeZone ?? null };
};

const store = (work: Work, event: Omit<CalendarEvent, 'version' | 'familyId' | 'kind' | 'updatedBy' | 'updatedAt'>): void => {
  const { exceptions } = event;
  if (Object.keys(exceptions).length > MAX_CHANGED_ONCE || Buffer.byteLength(JSON.stringify(exceptions)) > MAX_EXCEPTIONS_BYTES) {
    throw new DomainError('too-many-exceptions', 'Muitas mudanças de uma vez só neste evento. Mude este e os próximos.', 422);
  }
  work.put({ ...event, kind: 'CALEVENT', updatedBy: work.actor.memberId, updatedAt: work.now });
};

const start = (work: Work, fields: Fields, exceptions: CalendarEvent['exceptions'], createdBy: string): string => {
  const id = work.ctx.newId();
  store(work, { ...fields, id, exceptions, deleted: false, createdBy, createdAt: work.now });
  work.emit('CalendarEventCreated', { eventId: id, memberIds: fields.memberIds }, id);
  return id;
};

/** RF-TAR-CALENDARIO-002. An event at the same time as another one is not refused: the app warns (RN-TAR-CALENDARIO-006). */
export const createEvent = (work: Work, input: CreateEventInput): string => {
  assertAdult(work.actor);
  const { title, memberIds = [], location, notes, recurrence = null, timeZone = null } = input;
  for (const id of memberIds) activeMember(work.directory, id);
  const when = whenOf(input.when);
  const fields = checked({ title, when, memberIds, location: location || null, notes: notes || null, recurrence, reminders: input.reminders ?? defaultReminders(when), timeZone });
  return start(work, fields, {}, work.actor.memberId);
};

const find = (work: Work, eventId: string): CalendarEvent => {
  const event = work.get('CALEVENT', eventId);
  if (!event || event.deleted) throw new NotFoundError('Este evento não existe mais.', 'event-not-found');
  return event;
};

const occurrenceOf = (event: CalendarEvent, date: string | undefined) => {
  if (date === undefined) throw invalid('/occurrenceDate', 'required in an event that repeats', 'Falta dizer a data do evento.');
  const o = eventOn(event, date);
  if (!o) throw new NotFoundError('Este dia do evento não existe mais.', 'occurrence-not-found');
  return o;
};

const withZone = ({ timeZone: _zone, ...rule }: ScheduledRecurrence, timeZone: string | null | undefined): ScheduledRecurrence =>
  (timeZone ? { ...rule, timeZone } : rule) as ScheduledRecurrence;

/** The fields with the changes sent; what depends on the time follows it when it was not sent. */
const applied = (fields: Fields, changes: EventChanges): Fields => {
  const when = changes.when ? whenOf(changes.when) : fields.when;
  const sameKind = when.allDay === fields.when.allDay;
  const timeZone = changes.timeZone ?? fields.timeZone;
  const { recurrence } = fields;
  return {
    title: changes.title ?? fields.title,
    when,
    memberIds: changes.memberIds ?? fields.memberIds,
    location: changes.location === undefined ? fields.location : changes.location || null,
    notes: changes.notes === undefined ? fields.notes : changes.notes || null,
    reminders: changes.reminders ?? (sameKind || fields.reminders.length === 0 ? fields.reminders : defaultReminders(when)),
    timeZone,
    recurrence: changes.recurrence !== undefined ? changes.recurrence : recurrence && withZone(recurrence, when.allDay ? undefined : (recurrence.timeZone ?? timeZone)),
  };
};

const FIELDS = ['title', 'when', 'memberIds', 'location', 'notes', 'reminders', 'timeZone'] as const;

const changeOne = (work: Work, event: CalendarEvent, { occurrenceDate, changes }: UpdateEventInput): void => {
  if (changes.recurrence !== undefined) throw invalid('/changes/recurrence', 'not for only this one', 'A repetição não muda só neste dia.');
  const o = occurrenceOf(event, occurrenceDate);
  const next = checked(applied({ ...o, recurrence: null }, changes));
  const changed = FIELDS.filter((field) => changes[field] !== undefined || JSON.stringify(next[field]) !== JSON.stringify(o[field]));
  const date = o.date as string;
  store(work, { ...event, exceptions: { ...event.exceptions, [date]: { ...event.exceptions[date], ...Object.fromEntries(changed.map((field) => [field, next[field]])) } } });
};

/** The rule, when the event goes to another day and nobody sent a new rule: every occurrence goes along. */
const movedRule = (rule: ScheduledRecurrence, date: string, days: number): ScheduledRecurrence => {
  if (days === 0) return rule;
  const moved = rule.until ? { ...rule, until: addDays(rule.until, days) } : rule;
  if (moved.frequency === 'monthly') return 'week' in moved ? { ...moved, ...monthWeekOf(date) } : { ...moved, monthDay: Number(date.slice(8)) };
  if (moved.frequency !== 'weekly') return moved;
  const turned = moved.weekdays.map((day) => (((WEEKDAYS.indexOf(day) + days) % 7) + 7) % 7);
  return { ...moved, weekdays: WEEKDAYS.filter((_, i) => turned.includes(i)) };
};

/**
 * Where each date of the old repetition goes when one of them goes from a day to another. Months have different
 * lengths, so in a monthly or yearly one it is the day of the month (or the weekday and its week) that changes, not
 * a number of days.
 */
const moverOf = (rule: ScheduledRecurrence | null, from: string | null, to: string): ((date: string) => string) => {
  if (from === null || from === to) return (date) => date;
  if (rule?.frequency !== 'monthly' && rule?.frequency !== 'yearly') return (date) => addDays(date, daysBetween(from, to));
  if ('week' in rule) {
    const { week, weekday } = monthWeekOf(to);
    return (date) => weekdayInMonth(date, monthsBetween(from, to), week, weekday);
  }
  return (date) => addMonths(date, monthsBetween(from, to), Number(to.slice(8)));
};

/** What was changed only once stays, but the fields that were just changed for all follow the event again. */
const carried = (exceptions: CalendarEvent['exceptions'], changes: EventChanges, move: (date: string) => string, sameKind: boolean): Record<string, EventChange> =>
  Object.fromEntries(
    Object.entries(exceptions).flatMap(([date, change]) => {
      const key = move(date);
      if (change.deleted) return [[key, change]];
      if (changes.recurrence !== undefined) return [];
      const gone = new Set([...Object.keys(changes), ...(changes.when ? ['timeZone'] : []), ...(sameKind ? [] : ['when', 'reminders', 'timeZone'])]);
      const left = Object.entries(change).filter(([field]) => !gone.has(field));
      return left.length > 0 ? [[key, Object.fromEntries(left)]] : [];
    }),
  );

/** All of them, or this and the next ones. @returns the id of the new event, when the repetition was divided. */
const changeMany = (work: Work, event: CalendarEvent, { occurrenceDate, scope, changes }: UpdateEventInput): string | null => {
  const first = event.recurrence ? firstDateOf(event) : null;
  const from = first === null || (scope === 'all' && occurrenceDate === undefined) ? first : (occurrenceOf(event, occurrenceDate).date as string);
  const divides = scope === 'thisAndFollowing' && from !== first;
  // The person changes the event on the day they opened; the other days follow by the same number of days.
  const next = applied(from === null ? event : { ...event, when: plannedOn(event, from) }, changes);
  const zone = next.recurrence?.timeZone ?? event.recurrence?.timeZone;
  const date = startDateOf(next.when, zone);
  const days = from === null ? 0 : daysBetween(from, date);
  const recurrence = next.recurrence && changes.recurrence === undefined ? movedRule(next.recurrence, date, days) : next.recurrence;
  const move = moverOf(event.recurrence, from, date);
  const when = recurrence && first !== null && !divides ? shiftWhen(next.when, daysBetween(date, move(first)), zone) : next.when;
  const fields = checked({ ...next, recurrence, when });
  const later = Object.fromEntries(Object.entries(event.exceptions).filter(([day]) => !divides || day >= (from as string)));
  const exceptions = recurrence ? carried(later, changes, move, next.when.allDay === event.when.allDay) : {};
  if (!divides) {
    store(work, { ...event, ...fields, exceptions });
    return null;
  }
  endBefore(work, event, from as string);
  return start(work, fields, exceptions, event.createdBy);
};

const endBefore = (work: Work, event: CalendarEvent, date: string): void =>
  store(work, {
    ...event,
    recurrence: { ...(event.recurrence as ScheduledRecurrence), until: addDays(date, -1) },
    exceptions: Object.fromEntries(Object.entries(event.exceptions).filter(([day]) => day < date)),
  });

/** RF-TAR-CALENDARIO-003. An event that does not repeat has only one scope. */
export const updateEvent = (work: Work, input: UpdateEventInput): { eventId: string; newEventId: string | null } => {
  assertAdult(work.actor);
  const { eventId, changes, expectedVersion } = input;
  const event = find(work, eventId);
  if (event.version !== expectedVersion) throw new ConflictError('O evento mudou enquanto era editado. Abra de novo para ver como ficou.', 'version-conflict');
  for (const id of changes.memberIds ?? []) activeMember(work.directory, id);
  const scope = event.recurrence ? input.scope : 'all';
  let newEventId: string | null = null;
  if (scope === 'this') changeOne(work, event, input);
  else newEventId = changeMany(work, event, { ...input, scope });
  work.emit('CalendarEventUpdated', { eventId, scope }, eventId);
  return { eventId, newEventId };
};

/** RF-TAR-CALENDARIO-003. */
export const deleteEvent = (work: Work, { eventId, occurrenceDate, scope: asked }: DeleteEventInput): void => {
  assertAdult(work.actor);
  const event = find(work, eventId);
  const scope = event.recurrence ? asked : 'all';
  const date = scope === 'all' ? null : (occurrenceOf(event, occurrenceDate).date as string);
  if (date !== null && scope === 'this') store(work, { ...event, exceptions: { ...event.exceptions, [date]: { deleted: true } } });
  else if (date !== null && date !== firstDateOf(event)) endBefore(work, event, date);
  else store(work, { ...event, title: '-', memberIds: [], location: null, notes: null, recurrence: null, reminders: [], timeZone: null, exceptions: {}, deleted: true });
  work.emit('CalendarEventDeleted', { eventId, scope }, eventId);
};
