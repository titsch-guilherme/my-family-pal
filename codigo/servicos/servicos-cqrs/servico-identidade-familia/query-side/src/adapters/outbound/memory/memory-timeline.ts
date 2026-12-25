import type { TimelineEntry, TimelineOwner } from '../../../domain/timeline.ts';
import type { TimelineStore } from '../../../ports/timeline.ts';

const idOf = (owner: TimelineOwner): string => ('familyId' in owner ? owner.familyId : owner.userId);

/** In-memory adapter (tests and the `memory` local profile). */
export class MemoryTimeline implements TimelineStore {
  readonly entries = new Map<string, Map<string, TimelineEntry>>();
  readonly #deleted = new Set<string>();

  async put(owner: TimelineOwner, entry: TimelineEntry): Promise<void> {
    const kept = this.entries.get(idOf(owner)) ?? new Map<string, TimelineEntry>();
    this.entries.set(idOf(owner), kept.set(`${entry.at}#${entry.id}`, entry));
  }

  async *read(owner: TimelineOwner, before?: string): AsyncGenerator<TimelineEntry> {
    const kept = [...(this.entries.get(idOf(owner)) ?? [])].sort(([a], [b]) => (a < b ? 1 : -1));
    for (const [key, entry] of kept) if (!before || key < before) yield entry;
  }

  async delete(owner: TimelineOwner): Promise<void> {
    this.#deleted.add(idOf(owner));
    this.entries.delete(idOf(owner));
  }

  async wasDeleted(owner: TimelineOwner): Promise<boolean> {
    return this.#deleted.has(idOf(owner));
  }
}
