import type { TimelineEntry, TimelineOwner } from '../domain/timeline.ts';

/** Table `-timeline`: kept for 12 months, apart from the projections so the search never reads through it. */
export interface TimelineStore {
  /** Idempotent: the same entry again changes nothing. */
  put(owner: TimelineOwner, entry: TimelineEntry): Promise<void>;
  /** Newest first, only the entries before the position `<at>#<id>` when there is one. */
  read(owner: TimelineOwner, before?: string): AsyncIterable<TimelineEntry>;
  /** Of an account or a family that was deleted (RN-IDF-AUTH-010). Leaves a mark that `wasDeleted` finds for 30 days. */
  delete(owner: TimelineOwner): Promise<void>;
  /** Sees a `delete` that started before this call. */
  wasDeleted(owner: TimelineOwner): Promise<boolean>;
}
