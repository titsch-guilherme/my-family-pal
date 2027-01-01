// An event as GetEvent answers it and the commands that create, change and delete one (contracts `planner`).
import type { When } from './calendar.ts';
import type { Weekday } from './dates.ts';
import type { WeekdayOfMonth } from './month-day.ts';

export const REMINDERS = ['atStart', '10min', '30min', '1hour', '1day'] as const;
/** `dayBeforeAt9` is the one of an all-day event (RN-TAR-LEMBRETE-007). */
export type Reminder = (typeof REMINDERS)[number] | 'dayBeforeAt9';
export const REMINDERS_MAX = 2;

interface Rule {
  readonly mode: 'scheduled';
  readonly interval: number;
  readonly until?: string;
  /** Only next to an hour: keeps the local hour when the clocks change (TAR-P-19). */
  readonly timeZone?: string;
}
export type Recurrence =
  | (Rule & { readonly frequency: 'daily' | 'yearly' })
  | (Rule & { readonly frequency: 'weekly'; readonly weekdays: ReadonlyArray<Weekday> })
  | (Rule & { readonly frequency: 'monthly'; readonly monthDay: number })
  | (Rule & { readonly frequency: 'monthly' } & WeekdayOfMonth);

export interface EventDetail {
  readonly kind: 'event' | 'external';
  readonly eventId: string;
  readonly occurrenceDate: string | null;
  readonly title: string | null;
  readonly when: When;
  readonly memberIds: ReadonlyArray<string>;
  readonly location: string | null;
  readonly notes: string | null;
  readonly recurrence: Recurrence | null;
  readonly reminders: ReadonlyArray<Reminder>;
  readonly calendar: { readonly calendarId: string; readonly name: string } | null;
  readonly createdBy: string | null;
  readonly canEdit: boolean;
  readonly version: number | null;
}

export type Scope = 'this' | 'thisAndFollowing' | 'all';

type WhenInput = Extract<When, { allDay: true }> | { readonly allDay: false; readonly start: string; readonly end: string };

export interface NewEvent {
  readonly title: string;
  readonly when: WhenInput;
  readonly memberIds: ReadonlyArray<string>;
  readonly location?: string;
  readonly notes?: string;
  readonly recurrence?: Recurrence;
  readonly reminders: ReadonlyArray<Reminder>;
  readonly timeZone: string;
}

export interface EventChanges {
  readonly title?: string;
  readonly when?: WhenInput;
  readonly memberIds?: ReadonlyArray<string>;
  readonly location?: string | null;
  readonly notes?: string | null;
  readonly recurrence?: Recurrence | null;
  readonly reminders?: ReadonlyArray<Reminder>;
  readonly timeZone?: string;
}

interface OneEvent {
  readonly eventId: string;
  readonly occurrenceDate?: string;
  readonly scope: Scope;
}
export type EventUpdate = OneEvent & { readonly changes: EventChanges; readonly expectedVersion: number };
export type EventDeletion = OneEvent;
