import type { View } from './calendar.ts';
import type { CalendarFilter } from './filter.ts';

/** What the calendar keeps only on this device. */
export interface DeviceStore {
  /** The last view used (RN-TAR-CALENDARIO-001). */
  view(): View | null;
  setView(view: View): void;
  filter(): CalendarFilter;
  setFilter(filter: CalendarFilter): void;
  /** The account being connected again while the person is at Google; `null` for a new one. Only for this tab. */
  reconnecting(): string | null;
  setReconnecting(connectionId: string | null): void;
}
