// The history of a routine for one member: a month, the days in a row and the record (RN-TAR-HABITO-001 to -006).
import {
  activeMember,
  addDays,
  addMonths,
  occurrencesOf,
  stateOn,
  type DirectoryMember,
  type FamilyDirectory,
  type OccurrenceState,
  type TaskSeries,
} from '@mfp/servico-tarefas-e-calendario-shared';
import { DomainError, ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import type { ReadModelRepository } from '../ports/read-model.ts';

export type HabitDayState = 'done' | 'partial' | 'skipped' | 'blank' | 'planned';

export interface HabitProgress {
  readonly title: string;
  readonly icon: string | null;
  /** Only the planned days. */
  readonly days: ReadonlyArray<{ readonly date: string; readonly state: HabitDayState }>;
  readonly doneDays: number;
  readonly streak: number;
  readonly record: number;
}

export interface HabitQuestion {
  readonly seriesId: string;
  readonly memberId: string;
  readonly month: string;
  readonly today: string;
}

const REACH_MONTHS = 12;

/** The routine across its edits: "this and the next ones" cuts a series and starts another one that follows it. */
const lineageOf = (target: TaskSeries, active: ReadonlyArray<TaskSeries>): TaskSeries[] => {
  const byId = new Map([target, ...active].map((series) => [series.id, series]));
  const rootOf = (series: TaskSeries): string => {
    const before = series.follows === null ? undefined : byId.get(series.follows);
    return before ? rootOf(before) : series.id;
  };
  const root = rootOf(target);
  return [...byId.values()].filter((series) => rootOf(series) === root);
};

/** A day with more than one part counts when all of them were done; a skipped part is out of the count. */
const dayState = (parts: ReadonlyArray<OccurrenceState>, date: string, today: string): HabitDayState => {
  const counted = parts.filter((state) => state !== 'skipped');
  if (counted.length === 0) return 'skipped';
  const done = counted.filter((state) => state === 'done').length;
  if (done === counted.length) return 'done';
  if (done > 0) return 'partial';
  return date < today ? 'blank' : 'planned';
};

/** Today only adds, once it is done; a skipped day neither adds nor ends a run (RN-TAR-HABITO-004). */
const runsOf = (days: HabitProgress['days'], today: string): Pick<HabitProgress, 'streak' | 'record'> => {
  let streak = 0;
  let record = 0;
  for (const { date, state } of days) {
    if (state === 'done') streak += 1;
    else if (state !== 'skipped' && date !== today) streak = 0;
    record = Math.max(record, streak);
  }
  return { streak, record };
};

export const habitOf = async (
  read: ReadModelRepository,
  directory: FamilyDirectory,
  viewer: DirectoryMember,
  { seriesId, memberId, month, today }: HabitQuestion,
): Promise<HabitProgress> => {
  if (viewer.kind === 'dependent' && viewer.memberId !== memberId) throw new ForbiddenError('O dependente só vê os próprios hábitos.', 'dependent-own-tasks-only');
  activeMember(directory, memberId);
  const oldest = addMonths(today, -REACH_MONTHS);
  if (month < oldest.slice(0, 7) || month > today.slice(0, 7)) {
    throw new DomainError('period-out-of-range', 'O histórico vai do mês atual até 12 meses atrás.', 422, [{ pointer: '/month', detail: 'not in the last 12 months' }]);
  }
  const { familyId } = directory;
  const [series, active] = await Promise.all([read.get(familyId, 'TASK', seriesId), read.activeTasks(familyId)]);
  if (!series || series.deleted) throw new NotFoundError('Esta tarefa não existe mais.', 'task-not-found');
  if (series.type !== 'routine') throw new DomainError('not-a-routine', 'O histórico existe só para rotinas.', 422, [{ pointer: '/seriesId', detail: 'not a routine' }]);

  const monthStart = `${month}-01`;
  const monthEnd = addDays(addMonths(monthStart, 1), -1);
  // One year with today in it: at most 366 days.
  const yearStart = addDays(oldest, 1);
  const from = monthStart < yearStart ? monthStart : yearStart;
  const to = monthEnd > today ? monthEnd : today;
  const own = lineageOf(series, active)
    .flatMap((s) => occurrencesOf(s, directory, from, to, today))
    .filter((o) => o.memberId === memberId && o.date !== null && o.date >= from && o.date <= to);
  // By key, so the cost is the one of this routine and not the one of the family's year.
  const marks = new Map((await read.marks(familyId, own.map((o) => o.key))).map((mark) => [mark.id, mark]));

  const byDate = new Map<string, OccurrenceState[]>();
  for (const o of own) {
    const date = o.date as string;
    const state = stateOn(o, marks.get(o.key), date, today);
    if (state) byDate.set(date, [...(byDate.get(date) ?? []), state]);
  }
  const all = [...byDate].map(([date, parts]) => ({ date, state: dayState(parts, date, today) })).sort((a, b) => (a.date < b.date ? -1 : 1));
  const days = all.filter(({ date }) => date >= monthStart && date <= monthEnd);
  return {
    title: series.title,
    icon: series.icon,
    days,
    doneDays: days.filter(({ state }) => state === 'done').length,
    ...runsOf(all.filter(({ date }) => date >= yearStart && date <= today), today),
  };
};
