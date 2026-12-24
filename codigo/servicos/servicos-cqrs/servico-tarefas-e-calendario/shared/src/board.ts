// Task board (QRY-GetTaskBoard): open chores and one group per member, with the progress and the order to show.
import { addDays, daysBetween } from './dates.ts';
import type { DirectoryMember, FamilyDirectory, TaskMark, TaskSeries } from './model.ts';
import { DAY_PARTS } from './model.ts';
import {
  canCompleteOn,
  CORRECTION_DAYS,
  occurrenceOf,
  occurrencesOf,
  shownOn,
  stateOn,
  timeOf,
  type Marks,
  type Occurrence,
  type OccurrenceState,
} from './occurrences.ts';

/** An occurrence as the contracts show it (`planner`, "Uma ocorrência pronta para mostrar"). */
export interface OccurrenceView {
  readonly occurrenceKey: string;
  readonly seriesId: string;
  readonly type: TaskSeries['type'];
  readonly title: string;
  readonly icon: string | null;
  readonly state: OccurrenceState;
  readonly date: string | null;
  readonly originalDate: string | null;
  readonly time: string | null;
  readonly dayPart: Occurrence['dayPart'];
  readonly memberId: string | null;
  readonly open: boolean;
  readonly recurring: boolean;
  readonly stars: number;
  readonly durationMinutes: number | null;
  readonly completion: TaskMark['completion'];
  readonly canChange: boolean;
}

export interface Progress {
  readonly done: number;
  readonly total: number;
}

export interface MemberDay {
  readonly memberId: string;
  readonly progress: Progress;
  readonly occurrences: ReadonlyArray<OccurrenceView>;
}

export interface BoardDay {
  readonly date: string;
  readonly open: ReadonlyArray<OccurrenceView>;
  readonly members: ReadonlyArray<MemberDay>;
}

/** Everything the board of a period needs, already read. */
export interface Window {
  readonly directory: FamilyDirectory;
  readonly from: string;
  readonly to: string;
  readonly today: string;
  readonly tasks: ReadonlyMap<string, TaskSeries>;
  readonly marks: Marks;
}

/** Whose it is now: who did it, who took it, or its owner. */
export const holderOf = (o: Occurrence, mark: TaskMark | undefined): string | null =>
  mark?.completion?.countsFor ?? mark?.claimedBy ?? o.memberId;

/**
 * The group it is shown in: an open chore done without being taken stays with the open ones, saying who did it; only
 * taking it moves it to a member's group (RN-TAR-CHORE-012, -013).
 */
export const groupOf = (o: Occurrence, mark: TaskMark | undefined): string | null =>
  o.memberId === null && !mark?.claimedBy ? null : holderOf(o, mark);

/** An adult changes anyone's; a dependent with an account, their own and the open ones (RN-TAR-QUADRO-012, -013). */
export const mayMark = (actor: DirectoryMember, o: Occurrence, mark: TaskMark | undefined): boolean => {
  if (actor.kind === 'adult') return true;
  const holder = holderOf(o, mark);
  return holder === null || holder === actor.memberId;
};

type Details = Pick<TaskSeries, 'title' | 'icon' | 'description' | 'reminder' | 'stars' | 'durationMinutes'>;

/** Fields of an occurrence: the ones of its series, with what was changed only this time. */
export const detailsOf = ({ series, change }: Pick<Occurrence, 'series' | 'change'>): Details => {
  const { title, icon, description, reminder, stars, durationMinutes } = { ...series, ...change };
  return { title, icon, description, reminder, stars, durationMinutes };
};

export const viewOf = (o: Occurrence, state: OccurrenceState, day: string, window: Pick<Window, 'marks' | 'today'>, actor: DirectoryMember): OccurrenceView => {
  const { series } = o;
  const details = detailsOf(o);
  const mark = window.marks.get(o.key);
  const { today } = window;
  const possible =
    state === 'done'
      ? daysBetween(mark?.completion?.date ?? day, today) <= CORRECTION_DAYS
      : state !== 'skipped' && canCompleteOn(o, window.marks, day > today && series.type === 'chore' ? today : day, today);
  return {
    occurrenceKey: o.key,
    seriesId: series.id,
    type: series.type,
    title: details.title,
    icon: details.icon,
    state,
    date: o.date,
    originalDate: o.originalDate,
    time: timeOf(o),
    dayPart: o.dayPart,
    memberId: groupOf(o, mark),
    open: o.memberId === null,
    recurring: series.recurrence !== null,
    stars: details.stars,
    durationMinutes: details.durationMinutes,
    completion: mark?.completion ?? null,
    canChange: possible && mayMark(actor, o, mark),
  };
};

/** An occurrence on the day it now belongs to: `day` when it is there, or else today, its own date or the day it was done. */
export const showOn = (o: Occurrence, day: string, window: Pick<Window, 'marks' | 'today'>, actor: DirectoryMember): OccurrenceView => {
  const { today } = window;
  const mark = window.marks.get(o.key);
  const handledOn = mark && shownOn(mark, o.date);
  const shown = [day, today, o.date ?? today, handledOn ?? today].find((d) => stateOn(o, mark, d, today)) ?? day;
  return viewOf(o, stateOn(o, mark, shown, today) ?? 'todo', shown, window, actor);
};

/** Pending, chores of the day (with a time first), without a date, routines by part of the day (RN-TAR-QUADRO-001). */
const sectionOf = (view: OccurrenceView, day: string): number => {
  if (view.type === 'routine') return 4 + DAY_PARTS.indexOf(view.dayPart ?? 'morning');
  if (view.date === null) return 3;
  if (view.date < day) return 0;
  return view.time ? 1 : 2;
};

const compare = <T>(a: T, b: T): number => (a < b ? -1 : a > b ? 1 : 0);

const inOrder = (day: string) => (a: OccurrenceView, b: OccurrenceView) =>
  sectionOf(a, day) - sectionOf(b, day) ||
  compare(a.date ?? '', b.date ?? '') ||
  compare(a.time ?? '', b.time ?? '') ||
  compare(a.seriesId, b.seriesId) ||
  compare(a.occurrenceKey, b.occurrenceKey);

/** Every occurrence the period may show: calculated from the series, plus the ones only their marks still know. */
export const occurrencesIn = (window: Window): Occurrence[] => {
  const found = new Map<string, Occurrence>();
  for (const series of window.tasks.values()) {
    for (const o of occurrencesOf(series, window.directory, window.from, window.to, window.today)) found.set(o.key, o);
  }
  for (const mark of window.marks.values()) {
    const series = window.tasks.get(mark.seriesId);
    const o = series && !found.has(mark.id) ? occurrenceOf(series, window.directory, mark.id, mark) : undefined;
    if (o) found.set(o.key, o);
  }
  return [...found.values()];
};

/** Done out of total (RN-TAR-QUADRO-003): a skipped one leaves the total. */
export const progressOf = (views: ReadonlyArray<Pick<OccurrenceView, 'state'>>): Progress => ({
  done: views.filter((v) => v.state === 'done').length,
  total: views.filter((v) => v.state !== 'skipped').length,
});

/** The board of each day of the period as this member may see it. */
export const boardOf = (window: Window, actor: DirectoryMember): BoardDay[] => {
  const occurrences = occurrencesIn(window);
  const others = window.directory.members.filter((m) => m.status === 'active' && m.memberId !== actor.memberId);
  // A dependent with an account sees only their own group (RN-TAR-QUADRO-013).
  const members = actor.kind === 'dependent' ? [actor] : [actor, ...others];
  const days: BoardDay[] = [];
  for (let day = window.from; day <= window.to; day = addDays(day, 1)) {
    const groups = new Map<string | null, OccurrenceView[]>();
    for (const o of occurrences) {
      const state = stateOn(o, window.marks.get(o.key), day, window.today);
      if (!state) continue;
      const view = viewOf(o, state, day, window, actor);
      groups.set(view.memberId, [...(groups.get(view.memberId) ?? []), view]);
    }
    const viewsOf = (memberId: string | null) => (groups.get(memberId) ?? []).sort(inOrder(day));
    days.push({
      date: day,
      open: viewsOf(null),
      members: members.map(({ memberId }) => {
        const views = viewsOf(memberId);
        return { memberId, progress: progressOf(views), occurrences: views };
      }),
    });
  }
  return days;
};

/** The member did everything of today, with at least one done (RN-TAR-QUADRO-018). Open chores do not count, unless taken. */
export const isDayCompleted = (window: Window, memberId: string): boolean => {
  const states = occurrencesIn(window).flatMap((o) => {
    const mark = window.marks.get(o.key);
    const state = groupOf(o, mark) === memberId ? stateOn(o, mark, window.today, window.today) : undefined;
    return state ? [{ state }] : [];
  });
  const { done, total } = progressOf(states);
  return done > 0 && done === total;
};
