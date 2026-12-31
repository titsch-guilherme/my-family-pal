// What this device shows on the calendar (RF-TAR-CALENDARIO-004 and -006). Members start on, so only the ones turned off
// are kept: a new member shows up by itself. Layers start off, so only the ones turned on are kept.
import type { CalendarItem } from './calendar.ts';

export const LAYERS = ['chores', 'meals', 'workouts'] as const;
export type Layer = (typeof LAYERS)[number];

export interface CalendarFilter {
  readonly hiddenMemberIds: ReadonlyArray<string>;
  readonly layers: ReadonlyArray<Layer>;
}

export const EVERYTHING: CalendarFilter = { hiddenMemberIds: [], layers: [] };

/** `item` in or out of `list`. */
export const toggled = <T>(list: ReadonlyArray<T>, item: T): ReadonlyArray<T> => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

/** With one of its members on; what is of the whole family shows while anybody is on (RN-TAR-CALENDARIO-008). */
export const filtered = (items: ReadonlyArray<CalendarItem>, { hiddenMemberIds }: CalendarFilter, memberIds: ReadonlyArray<string>): ReadonlyArray<CalendarItem> => {
  const on = memberIds.filter((id) => !hiddenMemberIds.includes(id));
  if (on.length === memberIds.length) return items;
  return items.filter((item) => (item.memberIds.length === 0 ? on.length > 0 : item.memberIds.some((id) => on.includes(id))));
};
