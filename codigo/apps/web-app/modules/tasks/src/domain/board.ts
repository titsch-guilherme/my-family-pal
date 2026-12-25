// The task board as GetTaskBoard answers it (servico-tarefas-e-calendario, `planner`): the service calculates each
// occurrence and its order (ADR-0087); here only what the screen decides, such as sections, the optimistic mark and dates.

export type DayPart = 'morning' | 'afternoon' | 'evening';
/** `notDone`: chore whose cycle is over; `blank`: routine of a past day nobody marked (no charge, RN-TAR-QUADRO-005). */
export type OccurrenceState = 'todo' | 'pending' | 'done' | 'skipped' | 'notDone' | 'blank';

export interface Completion {
  readonly countsFor: string;
  readonly markedBy: string;
  readonly completedAt: string;
  readonly date: string;
}

export interface Occurrence {
  readonly occurrenceKey: string;
  readonly seriesId: string;
  readonly type: 'routine' | 'chore';
  readonly title: string;
  readonly icon: string | null;
  readonly state: OccurrenceState;
  readonly date: string | null;
  readonly originalDate: string | null;
  /** Instant in UTC, shown in the device's time zone (DEC-1244). */
  readonly time: string | null;
  readonly dayPart: DayPart | null;
  readonly memberId: string | null;
  readonly open: boolean;
  readonly recurring: boolean;
  readonly stars: number;
  readonly durationMinutes: number | null;
  readonly completion: Completion | null;
  readonly canChange: boolean;
}

export interface MemberDay {
  readonly memberId: string;
  readonly progress: { readonly done: number; readonly total: number };
  readonly occurrences: ReadonlyArray<Occurrence>;
}

export interface BoardDay {
  readonly date: string;
  readonly open: ReadonlyArray<Occurrence>;
  readonly members: ReadonlyArray<MemberDay>;
}

export interface Member {
  readonly memberId: string;
  readonly displayName: string;
}

export interface BoardContext {
  readonly familyId: string;
  readonly familyName: string;
  readonly memberId: string;
  /** A dependent marks and takes, but does not skip, edit or say that somebody else did it (RN-TAR-QUADRO-013). */
  readonly isAdult: boolean;
  /** Every active member in the family's order: it gives each one the same avatar tone on every screen. */
  readonly members: ReadonlyArray<Member>;
}

/** The device's date: the day belongs to whoever is looking (RN-TAR-QUADRO-004). */
export const localDate = (now: Date): string =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

export const dateOf = (day: string): Date => {
  const [y = 0, m = 1, d = 1] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (day: string, days: number): string => {
  const date = dateOf(day);
  date.setDate(date.getDate() + days);
  return localDate(date);
};

export const isDate = (value: string | null | undefined): value is string => !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && localDate(dateOf(value)) === value;

/** Days from `a` to `b`, whatever the daylight saving changes in between. */
export const daysBetween = (a: string, b: string): number => Math.round((dateOf(b).getTime() - dateOf(a).getTime()) / 86_400_000);

/** The board goes up to 12 months back and forth (RN-TAR-QUADRO-005). */
export const inReach = (day: string, today: string): boolean => {
  const limit = (months: number) => {
    const date = dateOf(today);
    const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
    // 31 January + 1 month is the last day of February, not 3 March.
    const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(date.getDate(), last));
    return localDate(target);
  };
  return day >= limit(-12) && day <= limit(12);
};

/** The first day of the week: Sunday in both languages of the app, pt-BR and en-US (RN-TAR-QUADRO-006). */
export const weekStartOf = (day: string): string => addDays(day, -dateOf(day).getDay());
export const WEEK_DAYS = 7;

/** Marks of the last 7 days can be corrected (RN-TAR-QUADRO-011). */
export const CORRECTION_DAYS = 7;
export const isCorrectable = (day: string, today: string): boolean => day < today && daysBetween(day, today) <= CORRECTION_DAYS;

export type SectionId = 'pending' | 'day' | 'noDate' | DayPart;
export interface Section {
  readonly id: SectionId;
  readonly occurrences: ReadonlyArray<Occurrence>;
}

const SECTIONS: ReadonlyArray<SectionId> = ['pending', 'day', 'noDate', 'morning', 'afternoon', 'evening'];

const sectionOf = (o: Occurrence, day: string): SectionId => {
  if (o.type === 'routine') return o.dayPart ?? 'morning';
  if (o.date === null) return 'noDate';
  // Done late or skipped, it is no longer pending: it belongs to the day it was closed on (RF-TAR-CHORE-002 C02).
  return o.date < day && o.state !== 'done' && o.state !== 'skipped' ? 'pending' : 'day';
};

/** Pending, chores of the day, without a date and the routines by part of the day (RN-TAR-QUADRO-001), in the order received. */
export const sectionsOf = (occurrences: ReadonlyArray<Occurrence>, day: string): Section[] =>
  SECTIONS.map((id) => ({ id, occurrences: occurrences.filter((o) => sectionOf(o, day) === id) })).filter((s) => s.occurrences.length > 0);

export const isDayPart = (id: SectionId): id is DayPart => id === 'morning' || id === 'afternoon' || id === 'evening';

export const isEmpty = (day: BoardDay): boolean => day.open.length === 0 && day.members.every((m) => m.occurrences.length === 0);

export const findOccurrence = (day: BoardDay, key: string): Occurrence | undefined =>
  [...day.open, ...day.members.flatMap((m) => m.occurrences)].find((o) => o.occurrenceKey === key);

/** Done out of total: a skipped one leaves the total (RN-TAR-QUADRO-003). */
const progressOf = (occurrences: ReadonlyArray<Occurrence>) => ({
  done: occurrences.filter((o) => o.state === 'done').length,
  total: occurrences.filter((o) => o.state !== 'skipped').length,
});

/** The day with one occurrence replaced and the progress of its group counted again. */
export const withOccurrence = (day: BoardDay, next: Occurrence): BoardDay => {
  const replace = (list: ReadonlyArray<Occurrence>) => list.map((o) => (o.occurrenceKey === next.occurrenceKey ? next : o));
  const holds = (list: ReadonlyArray<Occurrence>) => list.some((o) => o.occurrenceKey === next.occurrenceKey);
  return {
    ...day,
    open: holds(day.open) ? replace(day.open) : day.open,
    members: day.members.map((m) => {
      if (!holds(m.occurrences)) return m;
      const occurrences = replace(m.occurrences);
      return { ...m, occurrences, progress: progressOf(occurrences) };
    }),
  };
};

/** A chore of a day still to come can be done early: it counts today (RN-TAR-CHORE-010). */
export const markDate = (day: string, today: string): string => (day > today ? today : day);

export const marked = (o: Occurrence, by: string, day: string, now: Date, countsFor = o.memberId ?? by): Occurrence => ({
  ...o,
  state: 'done',
  completion: { countsFor, markedBy: by, completedAt: now.toISOString(), date: markDate(day, localDate(now)) },
});

/** Back to the state it had before being done or skipped, by its date (RN-TAR-QUADRO-009). */
export const unmarked = (o: Occurrence, day: string, today: string): Occurrence => {
  const past = day < today;
  const state: OccurrenceState = o.type === 'routine' ? (past ? 'blank' : 'todo') : o.date !== null && o.date < today ? 'pending' : 'todo';
  return { ...o, state, completion: null };
};

/** The member did everything of the day, with at least one done (RN-TAR-QUADRO-018). */
export const isComplete = ({ progress }: MemberDay): boolean => progress.done > 0 && progress.done === progress.total;
