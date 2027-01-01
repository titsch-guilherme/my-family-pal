import type { DayPart } from './board.ts';
import type { TaskTimer } from './timer.ts';
import type { BoardFilter } from './filter.ts';

/** What the board keeps only on this device. */
export interface DeviceStore {
  /** Parts of the day hidden in a member's group (RN-TAR-QUADRO-002). */
  hiddenParts(memberId: string): ReadonlyArray<DayPart>;
  hideParts(memberId: string, parts: ReadonlyArray<DayPart>): void;
  /** What the board hides on this device (RN-TAR-QUADRO-007). */
  filter(): BoardFilter;
  setFilter(filter: BoardFilter): void;
  /** The last day celebrated for a member: once a day on each device (RN-TAR-QUADRO-018). */
  celebrated(memberId: string): string | null;
  celebrate(memberId: string, date: string): void;
  /** The one timer of this device (RN-TAR-HABITO-008, -009). */
  timer(): TaskTimer | null;
  setTimer(timer: TaskTimer | null): void;
  /** Calls `listener` once the device dropped all of the above, as the person leaves the account or the family. */
  onForgotten(listener: () => void): () => void;
}
