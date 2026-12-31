import { daysOf, isOver, type CalendarItem } from './calendar.ts';

export const SEARCH_MIN = 2;
export const SEARCH_MAX = 100;

/** In the order of the service: from the next ones to the past ones (RF-TAR-CALENDARIO-005 C01). */
export type FoundEvents = ReadonlyArray<CalendarItem>;

export interface FoundDay {
  readonly date: string;
  readonly items: ReadonlyArray<CalendarItem>;
}

const byDay = (items: FoundEvents): FoundDay[] => {
  const days: Array<{ date: string; items: CalendarItem[] }> = [];
  for (const item of items) {
    const [date] = daysOf(item.when);
    const last = days.at(-1);
    if (last?.date === date) last.items.push(item);
    else days.push({ date, items: [item] });
  }
  return days;
};

/** What is still to come and what is over, by this device's clock. */
export const splitFound = (items: FoundEvents, now: Date): { readonly upcoming: FoundDay[]; readonly past: FoundDay[] } => ({
  upcoming: byDay(items.filter((item) => !isOver(item, now))),
  past: byDay(items.filter((item) => isOver(item, now))),
});
