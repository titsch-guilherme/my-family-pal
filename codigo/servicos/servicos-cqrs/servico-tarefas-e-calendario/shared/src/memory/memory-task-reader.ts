import { parseKey } from '../keys.ts';
import { copySks, eventRanges } from '../layout.ts';
import type { AnyDoc, CalendarConnection, CalendarEvent, DocKind, DocMap, Reward, RewardRequest, StarBalance, StarEntry, TaskMark, TaskSeries, TaskTemplate } from '../model.ts';
import { shownOn } from '../occurrences.ts';
import type { StatementPage, TaskReader } from '../window.ts';

/** In-memory reader (tests and the `memory` local profile), with the same answers as the DynamoDB one. */
export class MemoryTaskReader implements TaskReader {
  readonly docs = new Map<string, AnyDoc>();

  protected keyOf(familyId: string, kind: DocKind, id: string): string {
    return `${familyId}|${kind}|${id}`;
  }

  get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined> {
    return Promise.resolve(this.docs.get(this.keyOf(familyId, kind, id)) as DocMap[K] | undefined);
  }

  #all<K extends DocKind>(familyId: string, kind: K): DocMap[K][] {
    return [...this.docs.values()].filter((d): d is DocMap[K] => d.kind === kind && d.familyId === familyId);
  }

  activeTasks(familyId: string): Promise<TaskSeries[]> {
    return Promise.resolve(this.#all(familyId, 'TASK').filter((t) => !t.finished && !t.deleted));
  }

  everyTask(familyId: string): Promise<TaskSeries[]> {
    return Promise.resolve(this.#all(familyId, 'TASK'));
  }

  tasks(familyId: string, ids: ReadonlyArray<string>): Promise<TaskSeries[]> {
    return Promise.resolve(this.#all(familyId, 'TASK').filter((t) => ids.includes(t.id)));
  }

  marksBetween(familyId: string, from: string, to: string): Promise<TaskMark[]> {
    const inside = (day: string | null) => day !== null && day >= from && day <= to;
    return Promise.resolve(
      this.#all(familyId, 'MARK').filter((m) => {
        const date = parseKey(m.id)?.date ?? null;
        return inside(date) || inside(shownOn(m, date));
      }),
    );
  }

  marks(familyId: string, keys: ReadonlyArray<string>): Promise<TaskMark[]> {
    return Promise.resolve(this.#all(familyId, 'MARK').filter((m) => keys.includes(m.id)));
  }

  templates(familyId: string): Promise<TaskTemplate[]> {
    return Promise.resolve(this.#all(familyId, 'TEMPLATE').filter((t) => !t.deleted));
  }

  balances(familyId: string): Promise<StarBalance[]> {
    return Promise.resolve(this.#all(familyId, 'BALANCE'));
  }

  statement(familyId: string, { memberId, limit, after }: StatementPage): Promise<StarEntry[]> {
    const lines = this.#all(familyId, 'STAR').filter((e) => e.memberId === memberId && (after === undefined || e.id < after));
    return Promise.resolve(lines.sort((a, b) => (a.id < b.id ? 1 : -1)).slice(0, limit));
  }

  rewards(familyId: string): Promise<Reward[]> {
    return Promise.resolve(this.#all(familyId, 'REWARD').filter((r) => !r.deleted));
  }

  requests(familyId: string, declinedSince: string): Promise<RewardRequest[]> {
    return Promise.resolve(this.#all(familyId, 'REQUEST').filter((r) => r.status === 'waiting' || (r.status === 'declined' && (r.decidedAt ?? '') >= declinedSince)));
  }

  events(familyId: string, from: string, to: string): Promise<CalendarEvent[]> {
    const ranges = eventRanges(from, to);
    return Promise.resolve(this.#all(familyId, 'CALEVENT').filter((e) => copySks(e).some((sk) => ranges.some(([low, high]) => sk >= low && sk <= high))));
  }

  connections(familyId: string): Promise<CalendarConnection[]> {
    return Promise.resolve(this.#all(familyId, 'CONNECTION').filter((c) => !c.deleted));
  }
}
