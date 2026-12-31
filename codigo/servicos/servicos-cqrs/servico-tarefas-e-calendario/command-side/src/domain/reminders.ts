// Reminders of the chores with a time and of the events (RF-TAR-LEMBRETE-002, -003). Of a series only the next one is
// waiting (ADR-0089, item 4): these functions say which ones those are now, and the plan of the item says what was
// already asked for.
import {
  addDays,
  eventOn,
  instantOf,
  iso,
  parseKey,
  shiftTime,
  timeOf,
  walk,
  type CalendarEvent,
  type EventOccurrence,
  type EventReminder,
  type FamilyDirectory,
  type Marks,
  type Occurrence,
  type ReminderPlan,
} from '@mfp/servico-tarefas-e-calendario-shared';
import type { ReminderTarget } from './events.ts';
import type { Work } from './work.ts';

export interface Reminder {
  /** Names the occurrence and, in an event, how long before: the same one asked again replaces itself. */
  readonly reminderId: string;
  readonly fireAt: string;
  readonly itemAt: string | null;
  readonly recipientMemberIds: ReadonlyArray<string>;
  readonly category: 'chore' | 'event';
  readonly target: ReminderTarget;
  readonly title: string;
}

/** Limit of the contract. */
const MAX_RECIPIENTS = 20;
/** Occurrences to look at for the next one, when many in a row were deleted or changed. */
const MAX_AHEAD = 400;
const MINUTE = 60_000;
const NINE = 9 * 60 * MINUTE;
const BEFORE: Readonly<Partial<Record<EventReminder, number>>> = { atStart: 0, '10min': 10, '30min': 30, '1hour': 60 };
const DAY = 24 * 60 * MINUTE;

/**
 * Who has an account among the people of an item; when somebody has none, also the adults who take part in it or, without
 * any, whoever created it (RN-TAR-LEMBRETE-003).
 */
const recipientsOf = ({ members }: FamilyDirectory, people: ReadonlyArray<string>, takingPart: ReadonlyArray<string>, createdBy: string): string[] => {
  const reachable = members.filter((m) => m.status === 'active' && m.userId !== null);
  const found = new Set(reachable.filter((m) => people.includes(m.memberId)).map((m) => m.memberId));
  if (people.some((id) => !found.has(id))) {
    const adults = reachable.filter((m) => m.kind === 'adult' && takingPart.includes(m.memberId));
    for (const { memberId } of adults.length > 0 ? adults : reachable.filter((m) => m.memberId === createdBy)) found.add(memberId);
  }
  return [...found].slice(0, MAX_RECIPIENTS);
};

const activeIds = ({ members }: FamilyDirectory, kind?: 'adult'): string[] => members.filter((m) => m.status === 'active' && (!kind || m.kind === kind)).map((m) => m.memberId);

type Grouped = readonly [group: string, reminder: Reminder];

const soonest = (reminders: Iterable<Grouped>): Reminder[] => {
  const first = new Map<string, Reminder>();
  for (const [group, reminder] of reminders) {
    const other = first.get(group);
    if (!other || reminder.fireAt < other.fireAt) first.set(group, reminder);
  }
  return [...first.values()];
};

const ofOccurrence = (o: Occurrence, marks: Marks, directory: FamilyDirectory, now: string): Grouped[] => {
  const { series, change, key } = o;
  const mark = marks.get(key);
  const at = timeOf(o);
  if (series.type !== 'chore' || !(change?.reminder ?? series.reminder) || at === null || at <= now || mark?.completion || mark?.skip) return [];
  const owner = mark?.claimedBy ?? o.memberId;
  const { assignment } = series;
  // An open chore calls every adult (RN-TAR-LEMBRETE-006).
  const people = owner === null ? activeIds(directory, 'adult') : [owner];
  const recipientMemberIds = recipientsOf(directory, people, assignment.kind === 'members' ? assignment.memberIds : [], series.createdBy);
  if (recipientMemberIds.length === 0) return [];
  // In the other chores the next occurrence is of the next one to do it.
  const group = assignment.kind === 'members' ? (parseKey(key)?.memberId ?? '') : '';
  return [[group, { reminderId: key, fireAt: at, itemAt: at, recipientMemberIds, category: 'chore', target: { kind: 'task', seriesId: series.id, occurrenceKey: key }, title: change?.title ?? series.title }]];
};

/** The next reminder of a chore: one for each member when each does their own. */
export const remindersOfTask = (occurrences: ReadonlyArray<Occurrence>, marks: Marks, directory: FamilyDirectory, now: Date): Reminder[] =>
  soonest(occurrences.flatMap((o) => ofOccurrence(o, marks, directory, iso(now.getTime()))));

const fireAtOf = ({ when, timeZone }: EventOccurrence, reminder: EventReminder): string => {
  // The contract asks for the zone in an all-day event with a reminder.
  if (when.allDay) return iso(instantOf(Date.parse(`${addDays(when.startDate, -1)}T00:00:00Z`) + NINE, timeZone ?? 'UTC'));
  const before = BEFORE[reminder];
  return before === undefined ? shiftTime(when.start, -1, timeZone ?? undefined) : iso(Date.parse(when.start) - before * MINUTE);
};

const ofEvent = (o: EventOccurrence, directory: FamilyDirectory, now: string): Grouped[] => {
  const family = activeIds(directory);
  const people = o.memberIds.length > 0 ? o.memberIds.filter((id) => family.includes(id)) : family;
  return o.reminders.flatMap((reminder): Grouped[] => {
    const fireAt = fireAtOf(o, reminder);
    const recipientMemberIds = fireAt > now ? recipientsOf(directory, people, people, o.event.createdBy) : [];
    if (recipientMemberIds.length === 0) return [];
    return [[reminder, {
      reminderId: [o.event.id, o.date ?? 'once', reminder].join('~'),
      fireAt,
      itemAt: o.when.allDay ? null : iso(Date.parse(o.when.start)),
      recipientMemberIds,
      category: 'event',
      target: { kind: 'event', eventId: o.event.id, occurrenceDate: o.date },
      title: o.title,
    }]];
  });
};

/** The next reminder of an event, one for each time before it (RN-TAR-LEMBRETE-007). */
export const remindersOfEvent = (event: CalendarEvent, directory: FamilyDirectory, now: Date): Reminder[] => {
  if (event.deleted) return [];
  const at = iso(now.getTime());
  // One changed only that time may be on any day, with other reminders.
  const found = Object.keys(event.exceptions).flatMap((date) => {
    const o = eventOn(event, date);
    return o ? ofEvent(o, directory, at) : [];
  });
  const missing = new Set<string>(event.reminders);
  let seen = 0;
  for (const o of missing.size > 0 ? walk(event, addDays(at.slice(0, 10), -1), 1) : []) {
    const own = o.date !== null && event.exceptions[o.date] ? [] : ofEvent(o, directory, at);
    found.push(...own);
    for (const [reminder] of own) missing.delete(reminder);
    if (missing.size === 0 || (seen += 1) >= MAX_AHEAD) break;
  }
  return soonest(found);
};

export const planIdOf = (kind: 'task' | 'event', id: string): string => `${kind}~${id}`;
export const itemOfPlan = (planId: string): { readonly kind: 'task' | 'event'; readonly id: string } => {
  const [kind, id] = planId.split('~');
  return { kind: kind as 'task' | 'event', id: id as string };
};

/** What has to be asked for and undone so that the plan of an item is `wanted`; one that already went off just leaves it. */
export const differences = (plan: ReminderPlan | undefined, wanted: ReadonlyArray<Reminder>, fingerprint: (reminder: Reminder) => string, now: Date) => {
  const waiting = wanted.map((reminder) => ({ reminder, planned: { reminderId: reminder.reminderId, fireAt: reminder.fireAt, fingerprint: fingerprint(reminder) } }));
  const before = plan?.waiting ?? [];
  return {
    ask: waiting.filter(({ planned }) => !before.some((b) => b.reminderId === planned.reminderId && b.fingerprint === planned.fingerprint)).map(({ reminder }) => reminder),
    cancel: before.filter((b) => b.fireAt > iso(now.getTime()) && !wanted.some((w) => w.reminderId === b.reminderId)).map((b) => b.reminderId),
    waiting: waiting.map(({ planned }) => planned),
  };
};

/** Keeps the plan and tells about what changed in it. The titles come encrypted, by the id of the reminder. */
export const replan = (work: Work, planId: string, { ask, cancel, waiting }: ReturnType<typeof differences>, titles: ReadonlyMap<string, string>): void => {
  const before = work.get('REMINDERS', planId);
  if (ask.length + cancel.length === 0 && (before?.waiting.length ?? 0) === waiting.length) return;
  const nextAt = waiting.map((w) => w.fireAt).sort()[0] ?? null;
  // An empty plan is no longer needed; it stays for a day only so that a late copy of a message finds it.
  work.put({ kind: 'REMINDERS', id: planId, waiting, nextAt, ...(nextAt === null ? { expiresAt: Math.floor((work.ctx.now.getTime() + DAY) / 1000) } : {}) });
  for (const { title: _title, ...reminder } of ask) work.emit('ReminderScheduled', { ...reminder, encryptedTitle: titles.get(reminder.reminderId) as string }, reminder.reminderId);
  for (const reminderId of cancel) work.emit('ReminderCancelled', { reminderId }, reminderId);
};
