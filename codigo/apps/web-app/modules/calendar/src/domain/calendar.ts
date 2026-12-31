// What the calendar shows: the lines of a period, the days each one is on and what is already over (RF-TAR-CALENDARIO-001).
import { addDays, dateOf, daysBetween, daysFrom, firstOfMonth, localDate, weekStartOf, WEEK_DAYS } from './dates.ts';

export interface Member {
  readonly memberId: string;
  readonly displayName: string;
  readonly isAdult: boolean;
  /** Whether they have an account; `undefined` when it is not known. */
  readonly hasAccount?: boolean | undefined;
}

/** Who is looking and at which family. */
export interface FamilyContext {
  readonly familyId: string;
  readonly familyName: string;
  readonly memberId: string;
  readonly isAdult: boolean;
  /** Active members, in the order of the family. */
  readonly members: ReadonlyArray<Member>;
}

export type When =
  | { readonly allDay: true; readonly startDate: string; readonly endDate: string }
  | { readonly allDay: false; readonly start: string; readonly end: string | null };

export type Meal = 'breakfast' | 'lunch' | 'afternoon_snack' | 'dinner' | 'late_snack';

/** `external`: of a connected agenda. The last three come from other modules, as layers (RN-TAR-CALENDARIO-010). */
export type ItemKind = 'event' | 'external' | 'chore' | 'meal' | 'workout';

/** A line of the calendar. */
export interface CalendarItem {
  readonly kind: ItemKind;
  /** The event, the series of a chore, the recipe or the workout. */
  readonly id: string;
  /** Original date, in one that repeats. */
  readonly occurrenceDate: string | null;
  /** Only of a chore: opens it on the board. */
  readonly occurrenceKey?: string | null;
  /** `null` in an agenda that shows only the time. */
  readonly title: string | null;
  readonly when: When;
  /** Empty is the whole family (RN-TAR-CALENDARIO-006). */
  readonly memberIds: ReadonlyArray<string>;
  readonly location: string | null;
  readonly calendarId?: string | null;
  /** Name of the connected calendar, when who is looking may know it. */
  readonly agenda?: string;
  /** Only of a meal. */
  readonly meal?: Meal;
}

export const isLayer = ({ kind }: Pick<CalendarItem, 'kind'>): boolean => kind !== 'event' && kind !== 'external';
export const keyOf = ({ kind, id, occurrenceDate, occurrenceKey, when }: CalendarItem): string => [kind, id, occurrenceKey ?? occurrenceDate ?? (when.allDay ? when.startDate : when.start)].join(' ');

/** First and last day on this device. An event that ends at midnight is not on the day that starts then. */
export const daysOf = (when: When): readonly [string, string] => {
  if (when.allDay) return [when.startDate, when.endDate];
  const start = new Date(when.start);
  const end = when.end ? new Date(when.end) : start;
  return [localDate(start), localDate(end > start ? new Date(end.getTime() - 1) : start)];
};

export const isOn = ({ when }: CalendarItem, day: string): boolean => {
  const [first, last] = daysOf(when);
  return first <= day && day <= last;
};

const orderOf = ({ when, title }: CalendarItem): string => `${when.allDay ? `0${when.startDate}` : `1${new Date(when.start).toISOString()}`}\n${title ?? ''}`;

/** The lines of a day: the all-day ones first, then by time (RN-TAR-CALENDARIO-002). */
export const itemsOn = (items: ReadonlyArray<CalendarItem>, day: string): CalendarItem[] =>
  items
    .filter((item) => isOn(item, day))
    .sort((a, b) => {
      const [x, y] = [orderOf(a), orderOf(b)];
      return x < y ? -1 : x > y ? 1 : 0;
    });

export const isOver = (item: CalendarItem, now: Date): boolean => {
  const { when } = item;
  if (when.allDay || isLayer(item)) return daysOf(when)[1] < localDate(now);
  return new Date(when.end ?? when.start) <= now;
};

export type View = 'agenda' | 'week' | 'month';
export const VIEWS: ReadonlyArray<View> = ['agenda', 'week', 'month'];
export const isView = (value: string | null): value is View => VIEWS.some((v) => v === value);

/** Days the agenda shows at a time: as many as the service answers at once. */
export const AGENDA_DAYS = 42;

/** The days a view reads; `date` is any day in it (the first one, in the agenda). */
export const daysIn = (view: View, date: string): string[] => {
  switch (view) {
    case 'agenda':
      return daysFrom(date, AGENDA_DAYS);
    case 'week':
      return daysFrom(weekStartOf(date), WEEK_DAYS);
    case 'month': {
      const first = weekStartOf(firstOfMonth(date));
      const last = addDays(weekStartOf(addDays(firstOfMonth(date, 1), -1)), WEEK_DAYS - 1);
      return daysFrom(first, daysBetween(first, last) + 1);
    }
  }
};

/** The day to show after moving by one view; the month lands on today or on its first day. */
export const moved = (view: View, date: string, step: 1 | -1, today: string): string => {
  if (view === 'agenda') return addDays(date, step * AGENDA_DAYS);
  if (view === 'week') return addDays(date, step * WEEK_DAYS);
  const first = firstOfMonth(date, step);
  return first === firstOfMonth(today) ? today : first;
};

const REACH_YEARS = 100;
/** The service answers a century each way; the arrows stop before it refuses. */
export const inReach = (day: string, today: string): boolean => Math.abs(dateOf(day).getFullYear() - dateOf(today).getFullYear()) < REACH_YEARS;
