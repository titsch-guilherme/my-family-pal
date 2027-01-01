// The history of a routine for one member (RF-TAR-HABITO-001 and -002). The service calculates it; here is only which
// months can be asked for and which line goes under the month.
import type { TaskDetail, Weekday } from './task.ts';

export type HabitDayState = 'done' | 'partial' | 'skipped' | 'blank' | 'planned';

export interface HabitProgress {
  readonly title: string;
  readonly icon: string | null;
  /** Only the planned days. */
  readonly days: ReadonlyArray<{ readonly date: string; readonly state: HabitDayState }>;
  readonly doneDays: number;
  readonly streak: number;
  readonly record: number;
}

/** Months of the history, besides the current one (RN-TAR-HABITO-001). */
export const HABIT_MONTHS = 12;

export const monthOf = (date: string): string => date.slice(0, 7);

export const addToMonth = (month: string, n: number): string => {
  const [year = 0, number = 1] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + n, 1)).toISOString().slice(0, 7);
};

/** The month asked for in the address, or the current one when it is out of reach. */
export const habitMonth = (asked: string | null, today: string): string => {
  const now = monthOf(today);
  return asked && /^\d{4}-(0[1-9]|1[0-2])$/.test(asked) && asked <= now && asked >= addToMonth(now, -HABIT_MONTHS) ? asked : now;
};

export type HabitNote =
  | { readonly kind: 'twelveMonths' | 'startsToday' | 'twoParts' | 'allParts' | 'stillToday' | 'legend' }
  | { readonly kind: 'onlyDays'; readonly weekdays: ReadonlyArray<Weekday> };

/** The one line under the month: what most helps to read it. Never that something was missed (RN-TAR-HABITO-002). */
export const habitNote = (habit: HabitProgress, task: Pick<TaskDetail, 'date' | 'dayParts' | 'recurrence'> | undefined, month: string, today: string): HabitNote => {
  if (month !== monthOf(today)) return { kind: 'twelveMonths' };
  if (task?.date === today && habit.record === 0) return { kind: 'startsToday' };
  if (task && task.dayParts.length > 1) return { kind: task.dayParts.length === 2 && !task.dayParts.includes('afternoon') ? 'twoParts' : 'allParts' };
  const rule = task?.recurrence;
  if (rule?.mode === 'scheduled' && rule.frequency === 'weekly' && rule.weekdays.length < 7) return { kind: 'onlyDays', weekdays: rule.weekdays };
  return { kind: habit.days.some((d) => d.date === today && d.state === 'planned') ? 'stillToday' : 'legend' };
};
