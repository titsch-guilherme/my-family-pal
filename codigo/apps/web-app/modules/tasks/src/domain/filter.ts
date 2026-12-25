// What this device hides on the board (RF-TAR-QUADRO-003). Everything starts on, so only what is off is kept: a new
// member of the family shows up without anybody changing the filter.
import type { BoardDay, Occurrence } from './board.ts';

export const FILTER_KINDS = ['completed', 'skipped', 'pending', 'open'] as const;
export type FilterKind = (typeof FILTER_KINDS)[number];

export interface BoardFilter {
  readonly kinds: ReadonlyArray<FilterKind>;
  readonly memberIds: ReadonlyArray<string>;
}

export const NO_FILTER: BoardFilter = { kinds: [], memberIds: [] };

/** `item` in or out of `list`. */
export const toggled = <T>(list: ReadonlyArray<T>, item: T): ReadonlyArray<T> => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

const KIND_OF_STATE: Partial<Record<Occurrence['state'], FilterKind>> = { done: 'completed', skipped: 'skipped', pending: 'pending' };

/** The day without what is hidden. The progress stays: it is of the day, not of what shows (RN-TAR-QUADRO-007). */
export const filtered = (day: BoardDay, { kinds, memberIds }: BoardFilter): BoardDay => {
  const shows = (o: Occurrence) => {
    const kind = KIND_OF_STATE[o.state];
    return !kind || !kinds.includes(kind);
  };
  return {
    ...day,
    open: kinds.includes('open') ? [] : day.open.filter(shows),
    members: day.members.filter((m) => !memberIds.includes(m.memberId)).map((m) => ({ ...m, occurrences: m.occurrences.filter(shows) })),
  };
};
