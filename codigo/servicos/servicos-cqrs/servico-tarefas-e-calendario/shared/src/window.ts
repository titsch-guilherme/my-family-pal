import type { Window } from './board.ts';
import type { CalendarConnection, CalendarEvent, FamilyDirectory, Reward, RewardRequest, StarBalance, StarEntry, TaskMark, TaskSeries, TaskTemplate } from './model.ts';
import { parseKey } from './keys.ts';
import { occurrenceOf, occurrencesOf } from './occurrences.ts';

/** A page of the statement of a member, the newest first; `after` is the id of the last line seen. */
export interface StatementPage {
  readonly memberId: string;
  readonly limit: number;
  readonly after?: string;
}

/** What the service reads, from either table. */
export interface TaskReader {
  /** Series that may still have an occurrence: finished chores stay out, or the board would grow with the history. */
  activeTasks(familyId: string): Promise<TaskSeries[]>;
  /** Every series there ever was, deleted ones too: it grows with the history, so only for a deletion that has to reach it. */
  everyTask(familyId: string): Promise<TaskSeries[]>;
  tasks(familyId: string, ids: ReadonlyArray<string>): Promise<TaskSeries[]>;
  /** Marks whose original date or shown date is in the period. */
  marksBetween(familyId: string, from: string, to: string): Promise<TaskMark[]>;
  marks(familyId: string, keys: ReadonlyArray<string>): Promise<TaskMark[]>;
  /** The task box, without the deleted ones. */
  templates(familyId: string): Promise<TaskTemplate[]>;
  /** Of the members who ever had stars. */
  balances(familyId: string): Promise<StarBalance[]>;
  statement(familyId: string, page: StatementPage): Promise<StarEntry[]>;
  /** Without the deleted ones. */
  rewards(familyId: string): Promise<Reward[]>;
  /** Requests without an answer and the ones declined since a day (UTC). */
  requests(familyId: string, declinedSince: string): Promise<RewardRequest[]>;
  /** Calendar events that may be on a day of the period; the caller calculates the occurrences. */
  events(familyId: string, from: string, to: string): Promise<CalendarEvent[]>;
  /** Accounts and links connected by the family, without the disconnected ones. */
  connections(familyId: string): Promise<CalendarConnection[]>;
}

/**
 * A series that goes on from another waits for the last occurrence there (RN-TAR-CHORE-010), but not for one that is
 * gone: deleted later, or handed to a third series by an earlier cut.
 */
const withoutGoneLinks = (series: TaskSeries, tasks: ReadonlyMap<string, TaskSeries>, directory: FamilyDirectory): TaskSeries => {
  if (!series.continues) return series;
  const waiting = Object.entries(series.continues).filter(([, { key }]) => {
    const before = tasks.get(parseKey(key)?.seriesId ?? '');
    return before !== undefined && occurrenceOf(before, directory, key) !== undefined;
  });
  return { ...series, continues: Object.fromEntries(waiting) };
};

/**
 * Reads what a period needs and nothing else: the active series, the marks of the period and, by key, the marks of the
 * occurrences that may be open from before it. The cost does not grow with the history (RNF-CUSTOS-012).
 */
export const loadWindow = async (
  reader: TaskReader,
  directory: FamilyDirectory,
  period: Pick<Window, 'from' | 'to' | 'today'>,
  /** Occurrences to load whatever their date (the one a command is about). */
  keys: ReadonlyArray<string> = [],
): Promise<Window> => {
  const { familyId } = directory;
  const { from, to, today } = period;
  const [stored, inPeriod] = await Promise.all([reader.activeTasks(familyId), reader.marksBetween(familyId, from, to)]);
  const byId = new Map(stored.map((t) => [t.id, t]));
  const active = stored.map((t) => withoutGoneLinks(t, byId, directory));
  const tasks = new Map(active.map((t) => [t.id, t]));
  const marks = new Map(inPeriod.map((m) => [m.id, m]));

  const wanted = new Set(keys);
  for (const series of active) {
    for (const o of occurrencesOf(series, directory, from, to, today)) {
      // By the date in the key, which is where the mark is stored.
      const inside = o.originalDate !== null && o.originalDate >= from && o.originalDate <= to;
      if (!inside) wanted.add(o.key);
      // The one before the next decides whether it can be done early (RN-TAR-CHORE-010).
      if (series.type === 'chore' && o.previousKey && o.date !== null && o.date > today) wanted.add(o.previousKey);
    }
  }
  const missingMarks = [...wanted].filter((key) => !marks.has(key));
  if (missingMarks.length > 0) for (const mark of await reader.marks(familyId, missingMarks)) marks.set(mark.id, mark);

  const missingTasks = [...new Set([...marks.values()].map((m) => m.seriesId))].filter((id) => !tasks.has(id));
  if (missingTasks.length > 0) for (const series of await reader.tasks(familyId, missingTasks)) if (!series.deleted) tasks.set(series.id, series);
  return { directory, from, to, today, tasks, marks };
};
