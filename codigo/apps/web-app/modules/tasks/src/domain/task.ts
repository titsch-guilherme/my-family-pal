// A task as GetTask answers it and the commands that create, change and delete one (contracts `planner`).
import type { DayPart, Occurrence } from './board.ts';
import type { Assignment } from './search.ts';

export const WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;
export type Weekday = (typeof WEEKDAYS)[number];
export const MONTH_WEEKS = ['first', 'second', 'third', 'secondToLast', 'last'] as const;
/** Which time of a weekday in its month (RN-TAR-CHORE-016). */
export type MonthWeek = (typeof MONTH_WEEKS)[number];
export type DelayUnit = 'day' | 'week' | 'month' | 'year';

interface Scheduled {
  readonly mode: 'scheduled';
  readonly interval: number;
  readonly until?: string;
  /** Only next to an hour: keeps the local hour when the clocks change (TAR-P-19). */
  readonly timeZone?: string;
}
export type ScheduledRecurrence =
  | (Scheduled & { readonly frequency: 'daily' | 'yearly' })
  | (Scheduled & { readonly frequency: 'weekly'; readonly weekdays: ReadonlyArray<Weekday> })
  | (Scheduled & { readonly frequency: 'monthly'; readonly monthDay: number })
  | (Scheduled & { readonly frequency: 'monthly'; readonly week: MonthWeek; readonly weekday: Weekday });
export type Recurrence = ScheduledRecurrence | { readonly mode: 'afterCompletion'; readonly delay: { readonly unit: DelayUnit; readonly interval: number } | null };

export interface TaskDetail {
  readonly seriesId: string;
  readonly type: 'routine' | 'chore';
  readonly title: string;
  readonly icon: string | null;
  readonly description: string | null;
  readonly assignment: Assignment;
  readonly date: string | null;
  readonly time: string | null;
  readonly dayParts: ReadonlyArray<DayPart>;
  readonly recurrence: Recurrence | null;
  readonly reminder: boolean;
  readonly stars: number;
  readonly durationMinutes: number | null;
  /** The occurrence asked for, with the date and hour it has this time. */
  readonly occurrence: { readonly state: Occurrence['state']; readonly date: string | null; readonly time: string | null; readonly memberId: string | null } | null;
  readonly updatedBy: string;
  readonly version: number;
}

interface NewTask {
  readonly title: string;
  readonly icon?: string;
  readonly description?: string;
  readonly stars?: number;
  readonly durationMinutes?: number;
}
export interface NewRoutine extends NewTask {
  readonly memberIds: ReadonlyArray<string>;
  readonly dayParts: ReadonlyArray<DayPart>;
  readonly startDate: string;
  readonly recurrence: ScheduledRecurrence;
}
export interface NewChore extends NewTask {
  readonly assignment: Assignment;
  readonly date?: string;
  readonly time?: string;
  readonly reminder?: boolean;
  readonly recurrence?: Recurrence;
}

export type TaskChanges = Partial<Pick<TaskDetail, 'title' | 'icon' | 'description' | 'assignment' | 'date' | 'time' | 'dayParts' | 'recurrence' | 'reminder' | 'stars' | 'durationMinutes'>>;

export interface TaskUpdate {
  readonly seriesId: string;
  readonly occurrenceKey?: string;
  readonly scope: 'this' | 'thisAndFollowing';
  readonly memberScope?: 'one' | 'all';
  readonly changes: TaskChanges;
  readonly today: string;
  readonly expectedVersion: number;
}

export interface TaskDeletion {
  readonly seriesId: string;
  readonly occurrenceKey?: string;
  readonly scope: 'this' | 'thisAndFollowing' | 'all';
  readonly today: string;
}
