// Calendars from outside the app (RN-TAR-AGENDA, ADR-0088): the connections the family chose and the copy of their
// events. The copy is not a document of a command: the synchronization keeps it in the read table, from the provider.
import { daysOf } from './calendar.ts';
import { addDays, addMonths, daysBetween } from './dates.ts';
import type { CalendarConnection, ConnectedCalendar, EventWhen } from './model.ts';

/** Per family, links included (RN-TAR-AGENDA-001). */
export const MAX_ENABLED_CALENDARS = 20;
export const MAX_ACCOUNTS = 5;
/** Without an update for longer than this, the connection has a problem (RN-TAR-AGENDA-011). */
export const STALE_HOURS = 24;

/** A calendar is found by its connection, whose id comes first in its own. */
export const calendarIdOf = (connectionId: string, position: number): string => `${connectionId}-${position}`;
export const connectionIdOf = (calendarId: string): string => calendarId.split('-')[0] as string;

export interface CalendarInConnection {
  readonly connection: CalendarConnection;
  readonly calendar: ConnectedCalendar;
}

export const calendarsOf = (connections: ReadonlyArray<CalendarConnection>): CalendarInConnection[] =>
  connections.flatMap((connection) => connection.calendars.map((calendar) => ({ connection, calendar })));

export const enabledCalendars = (connections: ReadonlyArray<CalendarConnection>): CalendarInConnection[] => calendarsOf(connections).filter(({ calendar }) => calendar.enabled);

/** One occurrence of an event of a connected calendar. "Busy only" has no text at all (RN-TAR-AGENDA-007). */
export interface ExternalEvent {
  /** `<calendarId>~<S|L><day>~<hash>`: says where the copy is. */
  readonly id: string;
  readonly title: string | null;
  readonly when: EventWhen;
  readonly location: string | null;
  readonly notes: string | null;
  readonly recurring: boolean;
}

/** How the copy of a calendar is. */
export interface CopyStatus {
  readonly calendarId: string;
  readonly lastSyncedAt: string | null;
  /** Since when it does not answer; `null` when the last time was fine. */
  readonly failingSince: string | null;
  /** The provider no longer accepts the token. */
  readonly reauthRequired: boolean;
}

export type CalendarProblem = 'reauthRequired' | 'notUpdating';

export const isStale = (failingSince: string | null, now: Date): boolean => failingSince !== null && now.getTime() - Date.parse(failingSince) > STALE_HOURS * 3_600_000;

export const problemOf = (status: CopyStatus | undefined, now: Date): CalendarProblem | null => {
  if (status?.reauthRequired) return 'reauthRequired';
  return status && isStale(status.failingSince, now) ? 'notUpdating' : null;
};

/** The days the copy covers: 1 month back and 12 ahead (RN-TAR-AGENDA-009). */
export const copiedDays = (now: Date): readonly [string, string] => {
  const today = now.toISOString().slice(0, 10);
  return [addMonths(today, -1), addMonths(today, 12)];
};

/** Longer events are looked for in the whole copy; the others, by the first day. */
const SHORT = 7;

/** Sort key of a copy in the partition of its calendar: `S` (short) or `L` (long), first day and hash of the original id. */
export const copySk = (when: EventWhen, hash: string): string => {
  const [first, last] = daysOf(when);
  return `${daysBetween(first, last) < SHORT ? 'S' : 'L'}${first}~${hash}`;
};
export const externalId = (calendarId: string, sk: string): string => `${calendarId}~${sk}`;

/** Place of an event by its id; `undefined` when the id is not of a connected calendar. */
export const placeOf = (eventId: string): { readonly calendarId: string; readonly sk: string } | undefined => {
  const match = /^([^~]+)~([SL]\d{4}-\d{2}-\d{2}~[\w-]+)$/.exec(eventId);
  return match ? { calendarId: match[1] as string, sk: match[2] as string } : undefined;
};

/** Range queries that find every copy of a period, with a day to spare, as the day belongs to the device. */
export const copyRanges = (from: string, to: string): ReadonlyArray<readonly [string, string]> => [
  [`S${addDays(from, -SHORT - 1)}`, `S${addDays(to, 1)}~~`],
  ['L', `L${addDays(to, 1)}~~`],
];

/** Reads of the copy. */
export interface ExternalCopyReader {
  statuses(familyId: string): Promise<CopyStatus[]>;
  events(familyId: string, calendarId: string, from: string, to: string): Promise<ExternalEvent[]>;
  event(familyId: string, eventId: string): Promise<ExternalEvent | undefined>;
}

/** What the synchronization remembers of a calendar between two runs. */
export interface SyncState extends CopyStatus {
  /** Where the provider said it stopped (`syncToken`, `ETag`); empty: read everything. */
  readonly cursor: Readonly<Record<string, string>>;
  /** What the copy was made from: another detail or another credential means reading everything again. */
  readonly madeFrom: string;
  /** Last time everything was read: the period moves on every day. */
  readonly readAllAt: string | null;
  readonly triedAt: string;
  readonly nextAt: string;
  readonly failures: number;
  /** A reading began and has not ended: one that dies in the middle waits for its next time like any other failure. */
  readonly reading?: boolean;
  /** Runs in a row without a change. */
  readonly quiet: number;
  /** The problem was already announced. */
  readonly announced: boolean;
}

export interface CopyRef {
  readonly familyId: string;
  readonly calendarId: string;
}

/** The copy as the synchronization sees it. */
export interface ExternalCopy extends ExternalCopyReader {
  state(ref: CopyRef): Promise<SyncState | undefined>;
  putState(ref: CopyRef, state: SyncState): Promise<void>;
  /** Digest of each event of the copy, by sort key. */
  digests(ref: CopyRef): Promise<Map<string, string>>;
  write(ref: CopyRef, puts: ReadonlyArray<{ readonly sk: string; readonly event: ExternalEvent; readonly digest: string }>, deletes: ReadonlyArray<string>): Promise<void>;
  /** Erases the copy and what the synchronization remembers. */
  forget(ref: CopyRef): Promise<void>;
  /** Calendars whose time has come. */
  due(now: Date): Promise<CopyRef[]>;
}
