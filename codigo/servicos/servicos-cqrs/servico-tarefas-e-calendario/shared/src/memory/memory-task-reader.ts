import { parseKey } from '../keys.ts';
import type { AnyDoc, DocKind, DocMap, TaskMark, TaskSeries, TaskTemplate } from '../model.ts';
import { shownOn } from '../occurrences.ts';
import type { TaskReader } from '../window.ts';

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
}
