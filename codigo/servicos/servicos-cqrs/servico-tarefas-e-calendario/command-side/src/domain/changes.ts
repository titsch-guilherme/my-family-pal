// Editing and deleting a task (RN-TAR-QUADRO-015, -016). "Only this" writes an exception in the series; "this and the next
// ones" cuts the series and starts another one, so what already happened keeps its title, its owner and its marks.
import {
  activeMember,
  addDays,
  assertAdult,
  assertDate,
  Cycles,
  DAY_PARTS,
  daysBetween,
  firstLinks,
  isTimeZone,
  localDateOf,
  occurrenceKey,
  occurrenceOf,
  occurrencesOf,
  parseKey,
  shiftTime,
  slotOfOwner,
  slotOf,
  timeOf,
  type Assignment,
  type DayPart,
  type Occurrence,
  type OneTimeChange,
  type Recurrence,
  type TaskSeries,
  type Window,
} from '@mfp/servico-tarefas-e-calendario-shared';
import { ConflictError, DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { advance, hasEnded, settle } from './marks.ts';
import { assertRoom, checkChore, checkRule, checkTime, invalid } from './tasks.ts';
import type { Work } from './work.ts';

export interface TaskChanges {
  readonly title?: string;
  readonly icon?: string | null;
  readonly description?: string | null;
  readonly assignment?: Assignment;
  readonly date?: string | null;
  readonly time?: string | null;
  readonly dayParts?: ReadonlyArray<DayPart>;
  readonly recurrence?: Recurrence | null;
  readonly reminder?: boolean;
  readonly stars?: number;
  readonly durationMinutes?: number | null;
}

export interface UpdateInput {
  readonly seriesId: string;
  readonly occurrenceKey?: string;
  readonly scope: 'this' | 'thisAndFollowing';
  readonly memberScope?: 'one' | 'all';
  readonly changes: TaskChanges;
  readonly expectedVersion: number;
}

export interface DeleteInput {
  readonly seriesId: string;
  readonly occurrenceKey?: string;
  readonly scope: 'this' | 'thisAndFollowing' | 'all';
}

type Exceptions = Record<string, OneTimeChange>;

/** Exceptions of one series; the ones the board no longer reaches (12 months back) are dropped on each edit. */
export const MAX_EXCEPTIONS = 300;
export const KEPT_DAYS = 400;

const find = (work: Work, seriesId: string): TaskSeries => {
  const series = work.get('TASK', seriesId);
  if (!series || series.deleted) throw new NotFoundError('Esta tarefa não existe mais.', 'task-not-found');
  return series;
};

const targetOf = (series: TaskSeries, window: Window, key: string | undefined): Occurrence => {
  if (key === undefined) throw invalid('/occurrenceKey', 'required in a task that repeats', 'Falta dizer a partir de que vez.');
  const o = occurrenceOf(series, window.directory, key, window.marks.get(key));
  if (!o) throw new NotFoundError('Esta vez da tarefa não existe mais.', 'occurrence-not-found');
  return o;
};

const store = (work: Work, window: Window, series: TaskSeries, patch: Partial<TaskSeries>): TaskSeries => {
  const oldest = addDays(window.today, -KEPT_DAYS);
  const kept = Object.entries(patch.exceptions ?? series.exceptions).filter(([slot]) => slot.startsWith('no-date') || slot.slice(0, 10) >= oldest);
  if (kept.length > MAX_EXCEPTIONS) throw new DomainError('too-many-exceptions', 'Muitas mudanças de uma vez só nesta tarefa. Mude esta e as próximas.', 422);
  work.put({ ...series, ...patch, exceptions: Object.fromEntries(kept), updatedBy: work.actor.memberId, updatedAt: work.now });
  return work.get('TASK', series.id) as TaskSeries;
};

const handled = (window: Window, o: Occurrence): boolean => {
  const mark = window.marks.get(o.key);
  return Boolean(mark?.completion ?? mark?.skip);
};

/** Occurrences of the series that somebody did or skipped, among the marks read. */
const handledOf = (series: TaskSeries, window: Window): Occurrence[] =>
  [...window.marks.values()].flatMap((mark) => {
    const o = mark.seriesId === series.id && (mark.completion ?? mark.skip) ? occurrenceOf(series, window.directory, mark.id, mark) : undefined;
    return o ? [o] : [];
  });

const alreadyHandled = (): ConflictError => new ConflictError('Esta vez já foi feita ou pulada.', 'occurrence-handled');

const assertOpen = (window: Window, o: Occurrence): void => {
  if (handled(window, o)) throw alreadyHandled();
  if (hasEnded(o, window.today)) throw new DomainError('occurrence-closed', 'Esta vez já passou.', 422);
};

const SIMPLE = ['title', 'icon', 'description', 'reminder', 'stars', 'durationMinutes'] as const;

/** Fields that do not depend on dates or people, as they were sent. */
const simpleOf = (changes: TaskChanges): Partial<Pick<TaskSeries, (typeof SIMPLE)[number]>> => ({
  ...Object.fromEntries(SIMPLE.filter((field) => changes[field] !== undefined).map((field) => [field, changes[field]])),
  ...(changes.description === '' ? { description: null } : {}),
});

/** What the type of the task accepts: the contract has one shape for both. */
const checkType = (series: TaskSeries, { assignment, date, time, dayParts, recurrence, reminder }: TaskChanges): void => {
  if (series.type === 'chore') {
    if (dayParts) throw invalid('/changes/dayParts', 'only in a routine', 'A parte do dia só existe na rotina.');
    return;
  }
  if (assignment && assignment.kind !== 'members') throw invalid('/changes/assignment', 'a routine belongs to members', 'A rotina é de um ou mais membros.');
  if (date === null) throw invalid('/changes/date', 'required in a routine', 'A rotina precisa de uma data de início.');
  if (time || reminder) throw invalid(time ? '/changes/time' : '/changes/reminder', 'only in a chore', 'A rotina não tem hora nem lembrete.');
  if (recurrence === undefined) return;
  if (recurrence?.mode !== 'scheduled' || (recurrence.frequency !== 'daily' && recurrence.frequency !== 'weekly') || recurrence.timeZone) {
    throw invalid('/changes/recurrence', 'daily or weekly in a routine', 'A rotina se repete por dia ou por semana.');
  }
};

/* ---------- only this ---------- */

/** Date of one occurrence that is being moved: between the one before and the next one, and never in the past. */
const checkMove = (series: TaskSeries, o: Occurrence, date: string, today: string): void => {
  assertDate(date, '/changes/date');
  const cycles = series.recurrence?.mode === 'scheduled' ? new Cycles(series.recurrence, series.date as string) : undefined;
  const cycle = cycles?.from(o.originalDate as string);
  const previous = cycle && cycles?.at(cycle.index - 1)?.date;
  if (date < today || (previous !== undefined && date <= previous) || (o.closesOn !== null && date >= o.closesOn)) {
    throw new DomainError('date-outside-cycle', 'Só esta vez pode mudar para um dia entre a anterior e a próxima.', 422, [{ pointer: '/changes/date', detail: 'outside this cycle' }]);
  }
};

const datesOf = (series: TaskSeries, o: Occurrence, { date, time, reminder }: TaskChanges, today: string): OneTimeChange => {
  if (date === null) throw invalid('/changes/date', 'required in a task that repeats', 'A tarefa que se repete precisa de data.');
  if (date !== undefined && date !== o.date) checkMove(series, o, date, today);
  const day = date ?? (o.date as string);
  const current = timeOf(o);
  // An hour changed only this time goes along when the occurrence is moved.
  const moved = o.change?.time && date !== undefined ? shiftTime(o.change.time, daysBetween(o.date as string, date), series.recurrence?.mode === 'scheduled' ? series.recurrence.timeZone : undefined) : undefined;
  if (time) checkTime(time, day, null);
  if (reminder && !(time === undefined ? current : time)) throw invalid('/changes/time', 'required with a reminder', 'O lembrete só existe com hora.');
  return {
    ...(date !== undefined ? { date } : {}),
    ...(time !== undefined ? { time: time && new Date(time).toISOString() } : moved ? { time: moved } : {}),
    ...(time === null ? { reminder: false } : time && !current && reminder === undefined ? { reminder: true } : {}),
  };
};

const changeOne = (work: Work, window: Window, series: TaskSeries, target: Occurrence, input: UpdateInput): void => {
  const { changes, memberScope = 'all' } = input;
  assertOpen(window, target);
  const { today, directory } = window;
  const date = target.originalDate as string;
  // The same time of every member or, if the parts of the day change, the whole day of the routine.
  const group = occurrencesOf(series, directory, date, date, today).filter(
    (o) =>
      o.originalDate === date &&
      !handled(window, o) &&
      (memberScope === 'all' || o.memberId === target.memberId) &&
      (changes.dayParts !== undefined || o.dayPart === target.dayPart),
  );
  const { assignment } = changes;
  if (assignment?.kind === 'rotation') throw new DomainError('rotation-needs-following', 'O revezamento vale para esta e as próximas.', 422, [{ pointer: '/changes/assignment', detail: 'not for one time only' }]);
  const owners = assignment && (assignment.kind === 'open' ? [null] : assignment.memberIds);
  const patch: OneTimeChange = { ...simpleOf(changes), ...datesOf(series, target, changes, today) };

  const exceptions: Exceptions = { ...series.exceptions };
  const write = (key: string, change: OneTimeChange) => void (exceptions[slotOf(key)] = change);
  const parts = changes.dayParts ?? [target.dayPart];
  for (const o of group) if (!parts.includes(o.dayPart as DayPart)) write(o.key, { deleted: true });
  for (const dayPart of parts) {
    const here = group.filter((o) => o.dayPart === dayPart);
    const wanted: ReadonlyArray<string | null> = owners ?? [...new Set(group.map((o) => o.memberId))];
    const leaving = here.filter((o) => !wanted.includes(o.memberId));
    for (const o of here) if (!leaving.includes(o)) write(o.key, { ...o.change, ...patch });
    for (const memberId of wanted.filter((id) => !here.some((o) => o.memberId === id))) {
      // Whoever comes in takes the place of someone who leaves; the others get an occurrence of their own.
      const place = leaving.shift();
      if (place) write(place.key, { ...place.change, ...patch, memberId });
      else if (target.chain) throw new DomainError('one-member-only', 'Só esta vez pode passar para um membro só.', 422, [{ pointer: '/changes/assignment', detail: 'one member at most' }]);
      else write(occurrenceKey({ seriesId: series.id, date, memberId, dayPart }), { ...patch, added: true });
    }
    for (const o of leaving) write(o.key, { deleted: true });
  }
  store(work, window, series, { exceptions });
};

/* ---------- this and the next ones ---------- */

interface Split {
  /** Date of the occurrence the change starts from. */
  readonly from: string | null;
  /** Members the change is for, when it is not for everybody. */
  readonly only: string | null;
  /** Whether something of the series stays as it was: it is then cut, and the rest goes on in a new one. */
  readonly cut: boolean;
  /** What stays in the old series. */
  readonly old: Partial<TaskSeries>;
  /** Assignment and pending links the new series starts with. */
  readonly assignment: Assignment;
  readonly links: TaskSeries['chain'];
  /** Changes to one occurrence only that go on in the new series. */
  readonly exceptions: Exceptions;
  readonly continues?: TaskSeries['continues'] | undefined;
}

/**
 * Who goes on with the series from a date. When all of them left the family, and one gave a time of theirs to somebody
 * who stays, it goes on as theirs until the erasure makes it anyone's (TAR-P-18): with nobody, it would be lost.
 */
const activeOf = (series: TaskSeries, window: Window, date: string | null): ReadonlyArray<string> => {
  if (series.assignment.kind === 'open') return [];
  const owners = series.assignment.memberIds.filter(
    (id) =>
      !(date !== null && date >= (series.memberEnds[id] ?? '9999')) &&
      // Whoever left a chain by an edit "for one member only" has no link in it any more.
      !(series.chain && series.assignment.kind === 'members' && !series.chain[id]),
  );
  const active = owners.filter((id) => window.directory.members.some((m) => m.memberId === id && m.status === 'active'));
  return active.length > 0 ? active : owners;
};

const endsOf = (series: TaskSeries, memberIds: ReadonlyArray<string>, date: string): TaskSeries['memberEnds'] => ({ ...series.memberEnds, ...Object.fromEntries(memberIds.map((id) => [id, date])) });

/** Separates a chore that does not repeat: what was done stays, the rest changes. */
const splitSingle = (series: TaskSeries, window: Window, only: string | null): Split => {
  const all = occurrencesOf(series, window.directory, window.today, window.today, window.today);
  const moving = all.filter((o) => !handled(window, o) && (only === null || o.memberId === only));
  if (moving.length === 0) throw new ConflictError('Esta tarefa já foi feita.', 'occurrence-handled');
  const gone = Object.fromEntries(moving.map((o) => [slotOf(o.key), { deleted: true as const }]));
  const rest = all.filter((o) => !moving.includes(o));
  const members = moving.flatMap((o) => (o.memberId === null ? [] : [o.memberId]));
  return {
    from: series.date,
    only,
    cut: rest.length > 0,
    old: { exceptions: { ...series.exceptions, ...gone }, finished: rest.every((o) => handled(window, o)), memberEnds: endsOf(series, members, window.today) },
    assignment: series.assignment.kind === 'members' ? { kind: 'members', memberIds: members } : series.assignment,
    links: null,
    exceptions: {},
  };
};

/** Separates an after-completion chain: what was done keeps the old series, the open links go on. */
const splitChain = (series: TaskSeries, window: Window, only: string | null): Split => {
  const chain = Object.entries(series.chain ?? {});
  const moving = chain.filter(([slot]) => only === null || slot === only);
  if (moving.length === 0) throw alreadyHandled();
  const left = Object.fromEntries(chain.filter((entry) => !moving.includes(entry)));
  const { assignment } = series;
  const turn = moving[0]?.[1].n ?? 0;
  const order = assignment.kind === 'open' ? [] : assignment.memberIds;
  const active = activeOf(series, window, null);
  return {
    from: moving.map(([, link]) => link.date).sort()[0] ?? series.date,
    only,
    cut: only !== null || moving.some(([, link]) => link.n > 0),
    old: { chain: left, finished: Object.keys(left).length === 0, ...(only === null ? {} : { memberEnds: endsOf(series, [only], window.today) }) },
    assignment:
      assignment.kind === 'open'
        ? assignment
        : assignment.kind === 'members'
          ? { kind: 'members', memberIds: only === null ? active : [only] }
          : { kind: 'rotation', memberIds: order.map((_, i) => order[(turn + i) % order.length] as string).filter((id) => active.includes(id)) },
    links: Object.fromEntries(moving.map(([slot, link]) => [slot, { n: 0, date: link.date }])),
    // The links start again from the first, so the changes made to one of them are not carried.
    exceptions: {},
  };
};

/** The last occurrence before a cut, of each slot: the first one after it waits for that one (RN-TAR-CHORE-010). */
const lastBefore = (series: TaskSeries, window: Window, cycles: Cycles, from: string): TaskSeries['continues'] => {
  const last = series.type === 'chore' ? cycles.upTo(addDays(from, -1)) : undefined;
  if (!last) return series.continues;
  const own = occurrencesOf(series, window.directory, last.date, last.date, window.today).filter((o) => o.originalDate === last.date && !o.change?.added);
  return Object.fromEntries(own.map((o) => [slotOfOwner(series, parseKey(o.key)?.memberId ?? null), { key: o.key, closesOn: from }]));
};

/** Separates a repetition on dates, from the date of the occurrence or, if its time is over, from the current one. */
const splitDates = (series: TaskSeries, window: Window, target: Occurrence, only: string | null): Split => {
  const cycles = new Cycles(series.recurrence as ConstructorParameters<typeof Cycles>[0], series.date as string, series.endsBefore);
  const { today } = window;
  const from = !hasEnded(target, today) ? (target.originalDate as string) : ((series.type === 'chore' ? cycles.upTo(today)?.date : undefined) ?? today);
  // An earlier edit already ended the series there: cutting again would bring back the days another series now has.
  if (from >= (series.endsBefore ?? '9999') || (only !== null && !activeOf(series, window, from).includes(only))) {
    if (hasEnded(target, today)) throw new DomainError('occurrence-closed', 'Esta vez já passou.', 422);
    throw alreadyHandled();
  }
  // Done or skipped ahead of the cut: they stay with the old series, and the new one does not ask for them again.
  const ahead = handledOf(series, window).filter((o) => (o.originalDate as string) >= from && (only === null || o.memberId === only));
  const added = Object.fromEntries(ahead.map((o) => [slotOf(o.key), { ...o.change, added: true as const }]));
  const later = Object.entries(series.exceptions).filter(([slot, change]) => slot.slice(0, 10) >= from && !added[slot] && (only === null || slot.split('~')[1] === only || change.memberId === only));
  const behind = Object.fromEntries(Object.entries(series.exceptions).filter(([slot]) => !later.some(([key]) => key === slot)));
  const active = activeOf(series, window, from);
  const first = cycles.from(from);
  const { assignment } = series;
  const order = assignment.kind === 'open' ? [] : assignment.memberIds;
  // Whose turn it is by the order alone: a change to that time only does not move the rotation (RN-TAR-CHORE-015).
  const planned = first && assignment.kind === 'rotation' ? occurrencesOf({ ...series, exceptions: {} }, window.directory, first.date, first.date, today).find((o) => o.originalDate === first.date) : undefined;
  const start = Math.max(0, order.indexOf(planned?.memberId ?? ''));
  return {
    from,
    only,
    cut: only !== null || (first?.index ?? 1) > 0 || handledOf(series, window).length > 0,
    old: { exceptions: { ...behind, ...added }, ...(only === null ? { endsBefore: from } : { memberEnds: endsOf(series, [only], from) }) },
    assignment:
      assignment.kind === 'open'
        ? assignment
        : assignment.kind === 'members'
          ? { kind: 'members', memberIds: only === null ? active : [only] }
          : { kind: 'rotation', memberIds: [...order.slice(start), ...order.slice(0, start)].filter((id) => active.includes(id)) },
    links: null,
    continues: lastBefore(series, window, cycles, from),
    exceptions: { ...Object.fromEntries(later), ...Object.fromEntries(Object.keys(added).map((slot) => [slot, { deleted: true as const }])) },
  };
};

const splitOf = (series: TaskSeries, window: Window, target: Occurrence | undefined, only: string | null): Split => {
  if (!series.recurrence) return splitSingle(series, window, only);
  return series.recurrence.mode === 'scheduled' ? splitDates(series, window, target as Occurrence, only) : splitChain(series, window, only);
};

/** Whether the task repeats on other dates. The zone comes and goes with the hour, and changes no date. */
const repeatsAnew = (series: TaskSeries, { recurrence }: TaskChanges): boolean => {
  const datesOnly = (rule: Recurrence | null) =>
    JSON.stringify(rule && Object.entries(rule).filter(([field]) => field !== 'timeZone').map(([field, value]) => [field, Array.isArray(value) ? [...value].sort() : value]).sort());
  return recurrence !== undefined && datesOnly(recurrence) !== datesOnly(series.recurrence);
};

/** The hour that was sent, on the date the series starts: it comes on the day the person sees, which is another one if
 * the task is late, was moved only that time or was opened on a day that went by. */
const startTime = (time: string, seen: string | null, date: string | null, recurrence: Recurrence | null): string => {
  const zone = recurrence?.mode === 'scheduled' ? recurrence.timeZone : undefined;
  if (seen === null || date === null || (zone && isTimeZone(zone) && localDateOf(time, zone) === date)) return new Date(time).toISOString();
  return shiftTime(time, daysBetween(seen, date), zone && isTimeZone(zone) ? zone : undefined);
};

/** The fields of the series from the cut on. @param seen date of the occurrence the person opened. */
const next = (series: TaskSeries, split: Split, changes: TaskChanges, today: string, seen: string | null): Partial<TaskSeries> => {
  const recurrence = changes.recurrence === undefined ? series.recurrence : changes.recurrence;
  const { from } = split;
  // A new repetition does not bring back days that already went by. One that stops repeating is still late (RN-TAR-CHORE-005).
  const date = changes.date !== undefined ? changes.date : recurrence && repeatsAnew(series, changes) && series.recurrence && from !== null && from < today ? today : from;
  const zone = series.recurrence?.mode === 'scheduled' ? series.recurrence.timeZone : undefined;
  const shifted = series.time && series.date && date ? shiftTime(series.time, daysBetween(series.date, date), zone) : null;
  const time = changes.time ? startTime(changes.time, changes.date ?? seen, date, recurrence) : changes.time === null ? null : shifted;
  const assignment = changes.assignment ?? split.assignment;
  // The zone of the device only exists next to an hour (TAR-P-19).
  const rule = recurrence?.mode === 'scheduled' && !time && changes.recurrence === undefined ? withoutZone(recurrence) : recurrence;
  if (series.type === 'chore') checkChore({ assignment, date, time, recurrence: rule, reminder: changes.reminder });
  else {
    assertDate(date as string, '/changes/date');
    if (rule?.mode === 'scheduled') checkRule(rule, date as string);
  }
  const keepsLinks = split.links && changes.date === undefined && changes.assignment === undefined && rule?.mode === 'afterCompletion';
  return {
    ...simpleOf(changes),
    assignment,
    date,
    time,
    dayParts: changes.dayParts ? DAY_PARTS.filter((part) => changes.dayParts?.includes(part)) : series.dayParts,
    recurrence: rule,
    reminder: time ? (changes.reminder ?? (series.time ? series.reminder : true)) : false,
    ...limitsOf(series, changes, rule, assignment, date),
    chain: rule?.mode === 'afterCompletion' ? (keepsLinks ? split.links : firstLinks({ assignment }, date as string)) : null,
  };
};

/** Where an earlier edit already cut the series, for everybody or for one member: another series goes on from there. */
const limitsOf = (series: TaskSeries, changes: TaskChanges, rule: Recurrence | null, assignment: Assignment, date: string | null): Pick<TaskSeries, 'endsBefore' | 'memberEnds'> => {
  if (rule?.mode !== 'scheduled') return { endsBefore: null, memberEnds: {} };
  const { endsBefore } = series;
  if (endsBefore !== null && date !== null && date >= endsBefore) {
    throw new DomainError('date-outside-cycle', 'A nova data precisa ser antes da próxima mudança desta tarefa.', 422, [{ pointer: '/changes/date', detail: 'after the series was cut' }]);
  }
  const kept = changes.assignment === undefined && assignment.kind === 'members' ? assignment.memberIds : [];
  return { endsBefore, memberEnds: Object.fromEntries(Object.entries(series.memberEnds).filter(([id]) => kept.includes(id))) };
};

const withoutZone = (rule: Extract<Recurrence, { mode: 'scheduled' }>): Recurrence => {
  const { timeZone: _zone, ...rest } = rule;
  return rest as Recurrence;
};

/** Changes to one occurrence only, after a change to all: the fields that were just changed follow the series again. */
const carried = (series: TaskSeries, exceptions: Exceptions, changes: TaskChanges): Exceptions => {
  if (changes.date !== undefined || repeatsAnew(series, changes) || changes.assignment !== undefined || changes.dayParts !== undefined) {
    // On other dates only the ones already done matter, so that nobody is asked twice.
    return Object.fromEntries(Object.entries(exceptions).filter(([, change]) => change.deleted));
  }
  return Object.fromEntries(Object.entries(exceptions).map(([slot, change]) => [slot, Object.fromEntries(Object.entries(change).filter(([field]) => !(field in changes)))]));
};

/** The new start of a repetition cannot reach into what already happened. */
const checkStart = (series: TaskSeries, from: string, date: string, today: string): void => {
  const before = series.recurrence?.mode === 'scheduled' ? new Cycles(series.recurrence, series.date as string).upTo(addDays(from, -1)) : undefined;
  if ((before && date <= before.date) || (date < today && date < from)) {
    throw new DomainError('date-outside-cycle', 'A nova data precisa ser depois da vez anterior.', 422, [{ pointer: '/changes/date', detail: 'before the previous one' }]);
  }
};

const changeFollowing = (work: Work, window: Window, series: TaskSeries, target: Occurrence | undefined, input: UpdateInput, activeTasks: number): string | null => {
  const { changes } = input;
  // The member of the series, even if that time was given to someone else.
  const owner = (target && parseKey(target.key)?.memberId) ?? null;
  const active = activeOf(series, window, target?.originalDate ?? null);
  const only = input.memberScope === 'one' && series.assignment.kind === 'members' && !(active.length === 1 && active[0] === owner) ? owner : null;
  const split = splitOf(series, window, target, only);
  if (split.cut && changes.date && target && !target.chain) checkStart(series, split.from as string, changes.date, window.today);
  const fields = { ...next(series, split, changes, window.today, target?.date ?? series.date), exceptions: carried(series, split.exceptions, changes) };
  if (!split.cut) {
    settle(work, window, store(work, window, series, fields));
    return null;
  }
  // For one member only, both go on.
  if (only !== null && !split.old.finished) assertRoom(activeTasks);
  store(work, window, series, split.old);
  const id = work.ctx.newId();
  store(work, window, { ...series, id, version: 0, follows: series.id, finished: false, continues: split.continues ?? {}, createdAt: work.now }, fields);
  // Who had taken an open one keeps it, if it is still on the same date.
  for (const mark of window.marks.values()) {
    if (mark.seriesId !== series.id || !mark.claimedBy || mark.completion || mark.skip) continue;
    const key = `${id}~${slotOf(mark.id)}`;
    if (!occurrenceOf(work.get('TASK', id) as TaskSeries, window.directory, key)) continue;
    work.put({ ...mark, id: key, seriesId: id });
    work.emit('TaskOccurrenceClaimed', { occurrenceKey: key, memberId: mark.claimedBy }, id);
  }
  return id;
};

/** RF-TAR-QUADRO-007. */
export const updateTask = (work: Work, window: Window, input: UpdateInput, activeTasks: number): { seriesId: string; newSeriesId: string | null } => {
  assertAdult(work.actor);
  const series = find(work, input.seriesId);
  const { changes, scope, seriesId } = input;
  const opened = input.occurrenceKey === undefined ? undefined : occurrenceOf(series, window.directory, input.occurrenceKey, window.marks.get(input.occurrenceKey));
  // Marking can change the version too, and then it is the mark that the person has to hear about (TAR-P-28).
  if (opened && handled(window, opened) && (series.recurrence ? scope === 'this' : series.finished)) throw alreadyHandled();
  if (series.version !== input.expectedVersion) throw new ConflictError('A tarefa mudou enquanto era editada. Abra de novo para ver como ficou.', 'version-conflict');
  checkType(series, changes);
  if (changes.assignment && changes.assignment.kind !== 'open') for (const id of changes.assignment.memberIds) activeMember(work.directory, id);
  const target = series.recurrence || input.occurrenceKey !== undefined ? targetOf(series, window, input.occurrenceKey) : undefined;
  let newSeriesId: string | null = null;
  // In a task that does not repeat, "only this" and "this and the next ones" are the same thing.
  if (scope === 'this' && series.recurrence) changeOne(work, window, series, target as Occurrence, input);
  else newSeriesId = changeFollowing(work, window, series, target, input, activeTasks);
  work.emit('TaskUpdated', { seriesId, scope, ...(newSeriesId ? { newSeriesId } : {}) }, seriesId);
  return { seriesId, newSeriesId };
};

/* ---------- delete ---------- */

/** Nothing is left but the id and the version. The marks stay without a series, and no query shows them. */
const erase = (work: Work, window: Window, series: TaskSeries): void =>
  void store(work, window, series, { title: '-', icon: null, description: null, time: null, exceptions: {}, memberEnds: {}, chain: null, finished: true, deleted: true });

const deleteOne = (work: Work, window: Window, series: TaskSeries, target: Occurrence): void => {
  assertOpen(window, target);
  // The next one of a chain is counted from today, as if this one had been skipped (RN-TAR-CHORE-011).
  if (target.chain) return void advance(work, target, window.today);
  const left = store(work, window, series, { exceptions: { ...series.exceptions, [slotOf(target.key)]: { deleted: true } } });
  if (series.recurrence) return;
  if (occurrencesOf(left, window.directory, window.today, window.today, window.today).length === 0) erase(work, window, series);
  else settle(work, window, left);
};

/** Whether an edit already divided the task: only then there are other parts to look for (TAR-P-25). */
export const wasDivided = ({ follows, endsBefore, memberEnds, finished }: TaskSeries): boolean =>
  follows !== null || endsBefore !== null || finished || Object.keys(memberEnds).length > 0;

/** A part that was already ended and only has what somebody did or skipped in it. */
const isOver = (part: TaskSeries, window: Window): boolean => {
  const done = handledOf(part, window).length;
  return done > 0 && (part.recurrence?.mode === 'scheduled' ? part.endsBefore === part.date && Object.keys(part.exceptions).length === done : part.finished);
};

/** A part that only starts later: it goes away, except for what somebody already did or skipped in it. */
const endPart = (work: Work, window: Window, part: TaskSeries): void => {
  const done = handledOf(part, window);
  if (done.length === 0) return erase(work, window, part);
  if (part.recurrence?.mode === 'scheduled') {
    store(work, window, part, { endsBefore: part.date, exceptions: Object.fromEntries(done.map((o) => [slotOf(o.key), { ...o.change, added: true as const }])) });
  } else store(work, window, part, part.recurrence ? splitChain(part, window, null).old : splitSingle(part, window, null).old);
};

/** The parts of the task that come after a date, each one before the ones that follow it. */
const partsAfter = (series: TaskSeries, parts: ReadonlyArray<TaskSeries>, from: string): TaskSeries[] =>
  parts.filter((part) => part.follows === series.id && (part.date ?? '9999') > from).flatMap((part) => [part, ...partsAfter(part, parts, from)]);

/** Parts of a divided task that one transaction can change: DynamoDB takes 100 items, and each one has up to three. */
const MAX_PARTS = 30;

/**
 * RF-TAR-QUADRO-008. @param parts the other parts of a task that was divided, if there are any.
 * @returns `false` when they do not fit in one transaction: only the farthest ones went away, and the command goes on.
 */
export const deleteTask = (work: Work, window: Window, { seriesId, occurrenceKey: key, scope }: DeleteInput, parts: ReadonlyArray<TaskSeries>): boolean => {
  assertAdult(work.actor);
  const series = find(work, seriesId);
  /** The farthest first: what stops halfway still finds the others. */
  const remove = (others: ReadonlyArray<TaskSeries>, apply: typeof endPart): boolean => {
    for (const part of others.slice(-MAX_PARTS)) {
      apply(work, window, part);
      work.emit('TaskDeleted', { seriesId: part.id, scope }, part.id);
    }
    return others.length < MAX_PARTS;
  };
  if (scope === 'all') {
    if (!remove(parts, erase)) return false;
    erase(work, window, series);
  } else {
    const target = targetOf(series, window, key);
    if (scope === 'this') deleteOne(work, window, series, target);
    else {
      const { cut, old, from } = splitOf(series, window, target, null);
      // The next times of the same task, whatever an earlier edit changed in them.
      const later = target.chain || from === null ? [] : partsAfter(series, parts, from).filter((part) => !isOver(part, window));
      if (!remove(later, endPart)) return false;
      if (cut) store(work, window, series, old);
      else erase(work, window, series);
    }
  }
  work.emit('TaskDeleted', { seriesId, scope }, seriesId);
  return true;
};
