// Occurrences of a task (ADR-0087): pure functions of the series, the marks, the day shown and the client's today. No
// process writes "pending", "not done" or "blank"; they come out of here on every read, so two devices in different
// zones may see different days at the same moment, each one right (RN-TAR-CHORE-009).
import { hasLeft } from '@mfp/service-kit/family-members';
import { addDays, daysBetween, shiftTime } from './dates.ts';
import { occurrenceKey, OPEN, parseKey, slotOf } from './keys.ts';
import { DAY_PARTS, type ChainLink, type DayPart, type FamilyDirectory, type OneTimeChange, type TaskMark, type TaskSeries } from './model.ts';
import { Cycles, type Cycle } from './recurrence.ts';

/** Marks can be corrected in the last 7 days (RN-TAR-QUADRO-011). */
export const CORRECTION_DAYS = 7;
export const ROTATION = 'rotation';

export type OccurrenceState = 'todo' | 'pending' | 'done' | 'skipped' | 'notDone' | 'blank';

export interface Occurrence {
  readonly key: string;
  readonly series: TaskSeries;
  /** Planned date; `null` in a chore without a date. */
  readonly date: string | null;
  /** The date in the key: another one when this occurrence was moved. */
  readonly originalDate: string | null;
  /** What was changed only this time. */
  readonly change: OneTimeChange | null;
  /** Owner; `null` when the chore is for anyone. */
  readonly memberId: string | null;
  readonly dayPart: DayPart | null;
  /** The next cycle starts on this date and closes this one (RN-TAR-CHORE-008); `null` when nothing does. */
  readonly closesOn: string | null;
  /** The occurrence before this one, for the same slot. */
  readonly previousKey: string | null;
  /** Only when that one is of the series this one goes on from: where its cycle ends. */
  readonly previousClosesOn?: string;
  /** After completion only: the slot of the chain and the position in it. */
  readonly chain: { readonly slot: string; readonly link: ChainLink } | null;
}

const isActive = (directory: FamilyDirectory, memberId: string): boolean =>
  directory.members.some((m) => m.memberId === memberId && m.status === 'active');

/**
 * Whether a time of this owner no longer depends on them: it was given to somebody in the family, or to anyone, or it was
 * deleted. It stays so when the owner leaves.
 */
const isSettled = (series: TaskSeries, directory: FamilyDirectory, owner: string, when: { readonly date: string | null; readonly link?: number }): boolean => {
  const change = series.exceptions[slotOf(occurrenceKey({ seriesId: series.id, ...when, memberId: owner, dayPart: null }))];
  if (change?.deleted) return true;
  return change?.memberId !== undefined && (change.memberId === null || isActive(directory, change.memberId));
};

type Member = FamilyDirectory['members'][number];
const leftAt = (m: Member): string => m.partsAt?.status ?? m.updatedAt;
const leaversOf = (series: TaskSeries, directory: FamilyDirectory): ReadonlyArray<Member> =>
  series.assignment.kind === ROTATION ? directory.members.filter((m) => hasLeft(m) && idsIn(series).includes(m.memberId)) : [];
const idsIn = ({ assignment }: TaskSeries): ReadonlyArray<string> => (assignment.kind === 'open' ? [] : assignment.memberIds);

/**
 * Whose turn it is at a position of the rotation (RN-TAR-CHORE-015): it moves at every cycle, whoever did the last one.
 * A member who leaves is out from that date on; the turns before it do not change, and the next person in the order
 * goes on from there.
 */
const turnAt = (series: TaskSeries, leavers: ReadonlyArray<Member>, index: number, cycles: Cycles): string | null => {
  let order = series.assignment.kind === ROTATION ? [...series.assignment.memberIds] : [];
  let start = 0;
  let offset = 0;
  const left = leavers
    .map((m) => ({ memberId: m.memberId, on: m.removedOn ?? m.updatedAt.slice(0, 10) }))
    .sort((a, b) => (a.on < b.on ? -1 : a.on > b.on ? 1 : 0));
  for (const { memberId, on } of left) {
    const position = cycles.from(on)?.index;
    if (position === undefined || position > index) break;
    const turn = (offset + position - start) % order.length;
    const place = order.indexOf(memberId);
    order = order.filter((id) => id !== memberId);
    if (order.length === 0) return null;
    start = position;
    offset = (place < turn ? turn - 1 : turn) % order.length;
  }
  return order[(offset + index - start) % order.length] ?? null;
};

/**
 * Who had this turn when they left, if it is settled. A change to a turn they no longer had, because somebody left before
 * them and the order moved, says nothing of whoever has it now.
 */
const settledAt = (series: TaskSeries, directory: FamilyDirectory, leavers: ReadonlyArray<Member>, { index, date }: Cycle, cycles: Cycles): string | undefined =>
  leavers
    .filter((m) => isSettled(series, directory, m.memberId, { date }) && hadTurn(series, leavers, m, index, cycles))
    .sort((a, b) => (leftAt(a) < leftAt(b) ? -1 : 1))[0]?.memberId;

const hadTurn = (series: TaskSeries, leavers: ReadonlyArray<Member>, member: Member, index: number, cycles: Cycles): boolean =>
  turnAt(series, leavers.filter((m) => leftAt(m) < leftAt(member)), index, cycles) === member.memberId;

/**
 * Whose the turn is. One of who left that is settled is still that one, in the place of whoever the order says: it does not
 * move the turns after it, so they are the same when that person leaves too.
 */
const turnOf = (series: TaskSeries, directory: FamilyDirectory, cycle: Cycle, cycles: Cycles): string | null => {
  const leavers = leaversOf(series, directory);
  return settledAt(series, directory, leavers, cycle, cycles) ?? turnAt(series, leavers, cycle.index, cycles);
};

const cyclesOf = (series: TaskSeries, cut = true): Cycles | undefined =>
  series.recurrence?.mode === 'scheduled' && series.date !== null
    ? new Cycles(series.recurrence, series.date, cut ? series.endsBefore : null)
    : undefined;

/** On a date of a rotation: whose the turn is now, and who of the ones who left had it when they did. */
export const turnOn = (series: TaskSeries, directory: FamilyDirectory, date: string): { readonly now: string | null; readonly had: ReadonlyArray<string> } => {
  const cycles = cyclesOf(series);
  const cycle = cycles?.from(date);
  if (!cycles || cycle?.date !== date) return { now: null, had: [] };
  const leavers = leaversOf(series, directory);
  return { now: turnOf(series, directory, cycle, cycles), had: leavers.filter((m) => hadTurn(series, leavers, m, cycle.index, cycles)).map((m) => m.memberId) };
};

/** Members (or `null`, open) that have an occurrence on a date. */
const ownersAt = (series: TaskSeries, directory: FamilyDirectory, date: string | null, turn: () => string | null): Array<string | null> => {
  switch (series.assignment.kind) {
    case 'members':
      return series.assignment.memberIds.filter((id) => (isActive(directory, id) || isSettled(series, directory, id, { date: date ?? series.date })) && !(date !== null && date >= (series.memberEnds[id] ?? '9999')));
    case 'open':
      return [null];
    case 'rotation': {
      const memberId = turn();
      return memberId ? [memberId] : [];
    }
  }
};

/** The occurrence as it was left by a change to this one only; `undefined` when it was deleted. */
const changed = (o: Omit<Occurrence, 'originalDate' | 'change'>): Occurrence[] => {
  const change = o.series.exceptions[slotOf(o.key)] ?? null;
  if (change?.deleted) return [];
  return [{ ...o, originalDate: o.date, date: change?.date ?? o.date, memberId: change?.memberId === undefined ? o.memberId : change.memberId, change }];
};

/** Occurrences the series alone does not give (`OneTimeChange.added`). They are few, so all of them are returned. */
const addedTo = (series: TaskSeries): Occurrence[] =>
  Object.entries(series.exceptions).flatMap(([slot, change]) => {
    const key = `${series.id}~${slot}`;
    const parts = change.added ? parseKey(key) : undefined;
    if (!parts) return [];
    const cycles = cyclesOf(series, false);
    const cycle = parts.date === null ? undefined : cycles?.from(parts.date);
    return changed({ key, series, date: parts.date, memberId: parts.memberId, dayPart: parts.dayPart, closesOn: (cycle && cycles?.at(cycle.index + 1)?.date) ?? null, previousKey: null, chain: null });
  });

const withAdded = (series: TaskSeries, own: ReadonlyArray<Occurrence>): Occurrence[] => {
  const keys = new Set(own.map((o) => o.key));
  return [...own, ...addedTo(series).filter((o) => !keys.has(o.key))];
};

/** The slot of an owner, as the chain names it. */
export const slotOfOwner = ({ assignment }: Pick<TaskSeries, 'assignment'>, memberId: string | null): string =>
  assignment.kind === ROTATION ? ROTATION : (memberId ?? OPEN);

const partsOf = (series: TaskSeries): ReadonlyArray<DayPart | null> => (series.type === 'routine' ? series.dayParts : [null]);

const occurrencesIn = (series: TaskSeries, directory: FamilyDirectory, cycles: Cycles, cycle: Cycle): Occurrence[] => {
  const next = cyclesOf(series, false)?.at(cycle.index + 1);
  const previous = cycles.at(cycle.index - 1);
  const before = (memberId: string | null, dayPart: DayPart | null): Pick<Occurrence, 'previousKey' | 'previousClosesOn'> => {
    if (!previous) {
      const last = series.continues?.[slotOfOwner(series, memberId)];
      return last ? { previousKey: last.key, previousClosesOn: last.closesOn } : { previousKey: null };
    }
    const owner = series.assignment.kind === ROTATION ? turnOf(series, directory, previous, cycles) : memberId;
    const key = occurrenceKey({ seriesId: series.id, date: previous.date, memberId: owner, dayPart });
    return { previousKey: series.exceptions[slotOf(key)]?.deleted ? null : key };
  };
  return ownersAt(series, directory, cycle.date, () => turnOf(series, directory, cycle, cycles)).flatMap((memberId) =>
    partsOf(series).flatMap((dayPart) => changed({
      key: occurrenceKey({ seriesId: series.id, date: cycle.date, memberId, dayPart }),
      series,
      date: cycle.date,
      memberId,
      dayPart,
      closesOn: next?.date ?? null,
      ...before(memberId, dayPart),
      chain: null,
    })),
  );
};

const linked = (series: TaskSeries, slot: string, link: ChainLink, memberId: string | null): Occurrence[] => changed({
  key: occurrenceKey({ seriesId: series.id, date: link.date, link: link.n, memberId, dayPart: null }),
  series,
  date: link.date,
  memberId,
  dayPart: null,
  closesOn: null,
  previousKey: null,
  chain: { slot, link },
});

/** The open occurrence of each slot of an after-completion series. */
const openLinks = (series: TaskSeries, directory: FamilyDirectory): Occurrence[] =>
  Object.entries(series.chain ?? {}).flatMap(([slot, link]) => {
    if (slot === OPEN) return linked(series, slot, link, null);
    if (slot !== ROTATION) return isActive(directory, slot) || isSettled(series, directory, slot, { date: link.date, link: link.n }) ? linked(series, slot, link, slot) : [];
    const order = series.assignment.kind === ROTATION ? series.assignment.memberIds : [];
    const turn = order.map((_, i) => order[(link.n + i) % order.length] as string).find((id) => isActive(directory, id) || isSettled(series, directory, id, { date: link.date, link: link.n }));
    return turn ? linked(series, slot, link, turn) : [];
  });

/** Slots of a new after-completion series, all waiting for the first date. */
export const firstLinks = (series: Pick<TaskSeries, 'assignment'>, date: string): Record<string, ChainLink> => {
  const slots = series.assignment.kind === 'members' ? series.assignment.memberIds : [series.assignment.kind === 'open' ? OPEN : ROTATION];
  return Object.fromEntries(slots.map((slot) => [slot, { n: 0, date }]));
};

/** Occurrences that do not depend on a period: a chore that does not repeat, or the open link of a chain. */
const standing = (series: TaskSeries, directory: FamilyDirectory): Occurrence[] => {
  if (series.recurrence?.mode === 'afterCompletion') return openLinks(series, directory);
  if (series.recurrence) return [];
  return ownersAt(series, directory, null, () => null).flatMap((memberId) =>
    partsOf(series).flatMap((dayPart) => changed({
      key: occurrenceKey({ seriesId: series.id, date: series.date, memberId, dayPart }),
      series,
      date: series.date,
      memberId,
      dayPart,
      closesOn: null,
      previousKey: null,
      chain: null,
    })),
  );
};

/**
 * Occurrences planned in a period, plus the ones that may be open today whatever their date: the current cycle of a
 * chore, the next one (the only one that can be done early) and the standing ones.
 */
export const occurrencesOf = (series: TaskSeries, directory: FamilyDirectory, from: string, to: string, today: string): Occurrence[] => {
  const cycles = cyclesOf(series);
  if (!cycles) return withAdded(series, standing(series, directory));
  const wanted = new Map<number, Cycle>(cycles.between(from, to).map((c) => [c.index, c]));
  if (series.type === 'chore') {
    for (const cycle of [cycles.upTo(today), cycles.from(addDays(today, 1))]) if (cycle) wanted.set(cycle.index, cycle);
  }
  // Moved into the period from another date.
  for (const [slot, { date }] of Object.entries(series.exceptions)) {
    const cycle = date !== undefined && date >= from && date <= to ? cycles.from(slot.slice(0, 10)) : undefined;
    if (cycle) wanted.set(cycle.index, cycle);
  }
  return withAdded(series, [...wanted.values()].flatMap((cycle) => occurrencesIn(series, directory, cycles, cycle)));
};

/** The next occurrences of a series, whatever their state: the current ones and the ones of the next few dates. */
export const upcoming = (series: TaskSeries, directory: FamilyDirectory, today: string, dates = 4): Occurrence[] => {
  const next = cyclesOf(series)?.from(today);
  let to = next?.date ?? today;
  for (let i = 1; next && i < dates; i += 1) to = cyclesOf(series)?.at(next.index + i)?.date ?? to;
  const order = (o: Occurrence) => `${o.date ?? '9999'}~${o.dayPart ? DAY_PARTS.indexOf(o.dayPart) : 0}`;
  return occurrencesOf(series, directory, today, to, today).sort((a, b) => (order(a) < order(b) ? -1 : order(a) > order(b) ? 1 : 0));
};

const isHandled = (mark: TaskMark | undefined): boolean => Boolean(mark?.completion ?? mark?.skip);

/** The occurrence a key names, or `undefined` when the series has no such one. */
export const occurrenceOf = (series: TaskSeries, directory: FamilyDirectory, key: string, mark?: TaskMark): Occurrence | undefined => {
  const cycles = cyclesOf(series);
  const parts = parseKey(key);
  if (!parts || parts.seriesId !== series.id) return undefined;
  if (series.exceptions[slotOf(key)]?.added) return addedTo(series).find((o) => o.key === key);
  if (cycles) {
    const cycle = parts.date ? cycles.from(parts.date) : undefined;
    if (!cycle || cycle.date !== parts.date) return undefined;
    return occurrencesIn(series, directory, cycles, cycle).find((o) => o.key === key);
  }
  const open = standing(series, directory).find((o) => o.key === key);
  if (open || !isHandled(mark) || !series.chain || parts.date === null || parts.link === undefined) return open;
  // A link of the chain that was already done or skipped: only its mark still knows it. A mark that was undone does not
  // bring back a link the chain left behind.
  const slot = parts.memberId === null ? OPEN : (series.assignment.kind === ROTATION ? ROTATION : parts.memberId);
  return linked(series, slot, { n: parts.link, date: parts.date }, parts.memberId)[0];
};

/** Day the board shows a handled occurrence on: done late or early, it counts on the day it was done. */
export const shownOn = (mark: Pick<TaskMark, 'completion' | 'skip'>, date: string | null): string | null => {
  if (mark.completion) return mark.completion.date;
  if (mark.skip) return date !== null && date > mark.skip.on ? date : mark.skip.on;
  return date;
};

/** The cycle ended without anybody doing it. */
const isClosed = (o: Occurrence, today: string): boolean => o.closesOn !== null && o.closesOn <= today;

/** State of an occurrence on a day of the board, or `undefined` when that day does not show it. */
export const stateOn = (o: Occurrence, mark: TaskMark | undefined, day: string, today: string): OccurrenceState | undefined => {
  if (mark?.completion || mark?.skip) return shownOn(mark, o.date) === day ? (mark.completion ? 'done' : 'skipped') : undefined;
  if (o.series.type === 'routine') return o.date === day ? (day < today ? 'blank' : 'todo') : undefined;
  // Without a date it waits in today's board until somebody does it (RN-TAR-CHORE-002).
  if (o.date === null) return day === today ? 'todo' : undefined;
  if (o.date === day) return day >= today ? 'todo' : isClosed(o, today) ? 'notDone' : 'pending';
  return day === today && o.date < today && !isClosed(o, today) ? 'pending' : undefined;
};

/** Hour of an occurrence, as a UTC instant. */
export const timeOf = (o: Occurrence): string | null => {
  const { time, date, recurrence } = o.series;
  if (o.change?.time !== undefined) return o.change.time && shiftTime(o.change.time, 0, undefined);
  if (time === null || date === null || o.date === null) return null;
  return shiftTime(time, daysBetween(date, o.date), recurrence?.mode === 'scheduled' ? recurrence.timeZone : undefined);
};

export type Marks = ReadonlyMap<string, TaskMark>;

/**
 * Whether a mark on `date` is possible (RN-TAR-QUADRO-011, RN-TAR-CHORE-010, RN-TAR-ROTINA-006): today or one of the last
 * 7 days. A routine only counts on its own day. A chore whose cycle ended is corrected inside that cycle, and one that
 * is still ahead can be done early if nothing before it is waiting.
 */
export const canCompleteOn = (o: Occurrence, marks: Marks, date: string, today: string): boolean => {
  if (date > today || daysBetween(date, today) > CORRECTION_DAYS) return false;
  if (o.series.type === 'routine') return o.date === date;
  if (o.date === null || o.series.recurrence === null || o.chain) return true;
  if (isClosed(o, today)) return date >= o.date && date < (o.closesOn as string);
  // The current cycle, even when this time was moved ahead: the one before it is over.
  if (o.date <= today || (o.originalDate as string) <= today) return true;
  const over = o.previousClosesOn !== undefined && o.previousClosesOn <= today;
  if (o.previousKey === null || over || isHandled(marks.get(o.previousKey))) return cyclesOf(o.series)?.from(addDays(today, 1))?.date === o.originalDate;
  return false;
};
