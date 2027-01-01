// What a member who is no longer in the family leaves behind (TAR-P-18): their routines end, the chores that were only
// theirs are for anyone, and the events stay without them. What each one did is erased apart (`application/member-erasure.ts`).
import {
  addDays,
  Cycles,
  daysBetween,
  occurrenceKey,
  OPEN,
  parseKey,
  ROTATION,
  shiftTime,
  slotOf,
  turnOn,
  type CalendarConnection,
  type CalendarEvent,
  type Cycle,
  type OneTimeChange,
  type Reward,
  type TaskMark,
  type TaskSeries,
} from '@mfp/servico-tarefas-e-calendario-shared';
import { KEPT_DAYS, MAX_EXCEPTIONS } from './changes.ts';
import type { Work } from './work.ts';

const isActive = ({ directory }: Work, memberId: string): boolean => directory.members.some((m) => m.memberId === memberId && m.status === 'active');
const omit = <T>(record: Readonly<Record<string, T>>, key: string): Record<string, T> => Object.fromEntries(Object.entries(record).filter(([k]) => k !== key));
const idsOf = ({ assignment }: TaskSeries): ReadonlyArray<string> => (assignment.kind === 'open' ? [] : assignment.memberIds);
const slotMember = (series: TaskSeries, slot: string): string | null | undefined => parseKey(`${series.id}~${slot}`)?.memberId;

/** In a rotation the id stays in the order, which says whose each turn was; whoever left has no turn (RN-TAR-CHORE-015). */
const goesOn = (work: Work, series: TaskSeries): boolean => series.assignment.kind === ROTATION && series.assignment.memberIds.some((id) => isActive(work, id));

/** Changes to one occurrence only, without the ones that were theirs and the times given to them. */
const exceptionsWithout = (series: TaskSeries, gone: string): Record<string, OneTimeChange> =>
  Object.fromEntries(
    Object.entries(series.exceptions).flatMap(([slot, change]) => {
      const { memberId, ...rest } = change;
      if (memberId !== gone) return slotMember(series, slot) === gone && !memberId ? [] : [[slot, change]];
      // Back to the owner, or to nobody when the series alone does not give it.
      return slotMember(series, slot) === gone || change.added || Object.keys(rest).length === 0 ? [] : [[slot, rest]];
    }),
  );

const without = (series: TaskSeries, gone: string): TaskSeries => ({
  ...series,
  ...(series.assignment.kind === 'members' ? { assignment: { kind: 'members', memberIds: series.assignment.memberIds.filter((id) => id !== gone) } } : {}),
  memberEnds: omit(series.memberEnds, gone),
  exceptions: exceptionsWithout(series, gone),
  ...(series.continues ? { continues: omit(series.continues, gone) } : {}),
  chain: series.chain && omit(series.chain, gone),
});

/** Whether the series says anything about the member that still has to go. */
export const isAbout = (work: Work, series: TaskSeries, gone: string): boolean => {
  if (series.deleted) return false;
  // Only the marks know what was done of their turns in a rotation.
  if (series.assignment.kind === ROTATION && series.assignment.memberIds.includes(gone)) return true;
  return (
    (series.assignment.kind === 'members' && series.assignment.memberIds.includes(gone)) ||
    gone in series.memberEnds ||
    gone in (series.continues ?? {}) ||
    gone in (series.chain ?? {}) ||
    Object.keys(series.exceptions).length !== Object.keys(exceptionsWithout(series, gone)).length ||
    Object.values(series.exceptions).some((change) => change.memberId === gone) ||
    Object.entries(series.exceptions).some(([slot, change]) => slotMember(series, slot) === gone && change.memberId !== undefined)
  );
};

/** The cycle going on, or the first one. */
const currentOf = (series: TaskSeries, today: string): Cycle | undefined => {
  if (series.recurrence?.mode !== 'scheduled' || series.date === null) return undefined;
  const cycles = new Cycles(series.recurrence, series.date, series.endsBefore);
  return cycles.upTo(today) ?? cycles.from(today);
};

/** The marks of a series, by the slot of their occurrence. */
type SlotMarks = ReadonlyMap<string, TaskMark>;
type Changes = Record<string, OneTimeChange>;

/** A time the chain left behind without anybody doing it: it was deleted, and only the change to it is still there. */
const isLeftBehind = (series: TaskSeries, slot: string, change: OneTimeChange, mark: TaskMark | undefined): boolean => {
  if (series.recurrence?.mode !== 'afterCompletion' || change.added || mark?.completion) return false;
  const parts = parseKey(`${series.id}~${slot}`);
  const link = series.chain?.[series.assignment.kind === ROTATION ? ROTATION : (parts?.memberId ?? OPEN)];
  return link === undefined || link.n !== parts?.link || link.date !== parts.date;
};

/**
 * What belongs to who stays among the times of who left: the ones given to somebody else, done or not, and the ones somebody
 * else did. They no longer depend on the owner (`added`), like the ones that stay behind when a series is cut.
 */
const othersShare = (work: Work, series: TaskSeries, marks: SlotMarks, left: ReadonlyArray<string>): Changes => {
  const isLeft = (slot: string) => left.includes(slotMember(series, slot) ?? '');
  const share: Changes = {};
  for (const [slot, change] of Object.entries(series.exceptions)) {
    const { memberId } = change;
    if (!isLeft(slot) || change.deleted || memberId === undefined || (memberId !== null && !isActive(work, memberId))) continue;
    if (!isOver(work, marks.get(slot)) && !isLeftBehind(series, slot, change, marks.get(slot))) share[slot] = { ...change, added: true };
  }
  for (const [slot, { completion }] of marks) {
    if (completion && isLeft(slot) && !share[slot] && isActive(work, completion.countsFor)) share[slot] = { ...series.exceptions[slot], added: true, memberId: completion.countsFor };
  }
  // The board reaches 12 months back, and a series holds a limited number of them: the oldest go first.
  const oldest = addDays(work.now.slice(0, 10), -KEPT_DAYS);
  const reached = Object.entries(share).filter(([slot]) => slot.startsWith('no-date') || slot.slice(0, 10) >= oldest);
  return Object.fromEntries(reached.sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, MAX_EXCEPTIONS).reverse());
};

/** Skipped, or done by somebody who left: the mark goes, and without it the time would be asked again. */
const isOver = (work: Work, mark: TaskMark | undefined): boolean => Boolean(mark?.skip) || (mark?.completion ? !isActive(work, mark.completion.countsFor) : false);

/**
 * In a rotation that goes on, the turns that nobody has to do again although the order gives them to somebody else now. Of
 * who left: the ones somebody else did are of who did them, and the ones handled or deleted are not of the next in the
 * order. Of who stays: the ones handled are still theirs. The turns of who left before count too, as one of them may have
 * been given to who leaves now. What somebody after them already did or changed before the erasure stays theirs.
 */
const settledTurns = (work: Work, series: TaskSeries, marks: SlotMarks): Changes => {
  if (series.recurrence?.mode !== 'scheduled' || !goesOn(work, series)) return {};
  const settled: Changes = {};
  for (const slot of new Set([...Object.keys(series.exceptions), ...marks.keys()])) {
    const parts = parseKey(`${series.id}~${slot}`);
    if (!parts?.date || !parts.memberId) continue;
    const { now, had } = turnOn(series, work.directory, parts.date);
    if (!had.includes(parts.memberId)) continue;
    const owner = work.directory.members.find((m) => m.memberId === parts.memberId);
    const stays = owner?.status === 'active';
    if (now === parts.memberId && (stays || !owner || parts.date < (owner.removedOn ?? owner.updatedAt.slice(0, 10)))) continue;
    const isTouched = had.slice(had.indexOf(parts.memberId) + 1).some((memberId) => {
      const next = slotOf(occurrenceKey({ seriesId: series.id, date: parts.date as string, memberId, dayPart: null }));
      const { deleted, memberId: givenTo } = series.exceptions[next] ?? {};
      const isGiven = givenTo === null || (givenTo !== undefined && isActive(work, givenTo));
      return next !== slot && (isGiven || Boolean(deleted ?? marks.get(next)?.completion ?? marks.get(next)?.skip));
    });
    if (isTouched) continue;
    const change = series.exceptions[slot];
    const mark = marks.get(slot);
    const doer = mark?.completion && isActive(work, mark.completion.countsFor) ? mark.completion.countsFor : undefined;
    if (stays) {
      if (mark?.completion ?? mark?.skip) settled[slot] = { ...change, memberId: doer ?? parts.memberId };
    } else if (change?.deleted || isOver(work, mark)) settled[slot] = { deleted: true };
    else if (doer) settled[slot] = { ...change, memberId: doer };
  }
  return settled;
};

/** The chore as anyone's, from the first time nobody handled or was given; `undefined` when nothing is left to do. */
const freed = (work: Work, series: TaskSeries, marks: SlotMarks, gone: string, today: string): TaskSeries | undefined => {
  if (series.finished || (series.endsBefore !== null && series.endsBefore <= today) || (series.memberEnds[gone] ?? '9999') <= today) return undefined;
  const open: TaskSeries = { ...series, assignment: { kind: 'open' }, memberEnds: {}, continues: {}, exceptions: {} };
  const isRotation = series.assignment.kind === ROTATION;
  const owners = isRotation ? idsOf(series) : [gone];
  const isGiven = ({ memberId }: OneTimeChange): boolean => memberId === null || (memberId !== undefined && isActive(work, memberId));
  if (series.recurrence?.mode === 'afterCompletion') {
    const link = series.chain?.[isRotation ? ROTATION : gone];
    if (!link) return undefined;
    // The open time keeps what was changed in it, also who it was given to.
    const exceptions = Object.entries(series.exceptions).flatMap(([slot, change]) => {
      const parts = parseKey(`${series.id}~${slot}`);
      if (!parts || parts.link !== link.n || parts.date !== link.date || !owners.includes(parts.memberId ?? '')) return [];
      const { memberId: _memberId, added: _added, ...rest } = change;
      return [[slotOf(occurrenceKey({ ...parts, memberId: null })), isGiven(change) ? { ...rest, memberId: change.memberId } : rest] as const];
    });
    return { ...open, exceptions: Object.fromEntries(exceptions) as Changes, chain: { [OPEN]: link } };
  }
  const slotsAt = (date: string | null) => owners.map((memberId) => slotOf(occurrenceKey({ seriesId: series.id, date, memberId, dayPart: null })));
  /** Nobody else has to do it: it was handled, or it is of somebody who stays. */
  const isTaken = (date: string | null): boolean =>
    slotsAt(date).some((slot) => {
      const mark = marks.get(slot);
      const change = series.exceptions[slot];
      return Boolean(mark?.completion ?? mark?.skip) || (change !== undefined && !change.deleted && isGiven(change));
    });
  const relyOn = (date: string | null) => slotsAt(date).forEach((slot) => work.relyOn('MARK', `${series.id}~${slot}`));
  if (!series.recurrence) {
    relyOn(series.date);
    return isTaken(series.date) ? undefined : open;
  }
  const cycles = new Cycles(series.recurrence, series.date as string, series.endsBefore);
  let first = currentOf(series, today);
  if (first) relyOn(first.date);
  while (first && isTaken(first.date)) first = cycles.at(first.index + 1);
  if (!first || (series.memberEnds[gone] ?? '9999') <= first.date) return undefined;
  relyOn(first.date);
  const start = first.date;
  const openSlot = (date: string) => slotOf(occurrenceKey({ seriesId: series.id, date, memberId: null, dayPart: null }));
  const exceptions: Changes = {};
  // What was changed only in one of the next times stays changed, and one that is taken is not asked again.
  for (const slot of new Set([...Object.keys(series.exceptions), ...marks.keys()])) {
    const parts = parseKey(`${series.id}~${slot}`);
    if (!parts?.date || parts.date < start || !owners.includes(parts.memberId ?? '')) continue;
    const { memberId: _memberId, added: _added, ...change } = series.exceptions[slot] ?? {};
    if (isTaken(parts.date)) exceptions[openSlot(parts.date)] = { deleted: true };
    else if (Object.keys(change).length > 0) exceptions[openSlot(parts.date)] = change;
  }
  const { timeZone } = series.recurrence;
  return { ...open, date: start, time: series.time && shiftTime(series.time, daysBetween(series.date as string, start), timeZone), exceptions };
};

/** The series with only what is of who stays: no time of its own, as when a series is cut at its start. */
const closedWith = (series: TaskSeries, marks: SlotMarks, share: Changes): TaskSeries => {
  const holders = Object.entries(share).map(([slot, { memberId }]) => (memberId === undefined ? (slotMember(series, slot) ?? null) : memberId));
  const memberIds = [...new Set(holders.filter((id) => id !== null))];
  const repeats = series.recurrence !== null;
  const own = repeats ? [] : (memberIds.length > 0 ? memberIds : [null]).map((memberId) => slotOf(occurrenceKey({ seriesId: series.id, date: series.date, memberId, dayPart: null })));
  return {
    ...series,
    assignment: memberIds.length > 0 ? { kind: 'members', memberIds } : { kind: 'open' },
    memberEnds: {},
    continues: {},
    chain: series.chain && {},
    exceptions: { ...Object.fromEntries(own.map((slot) => [slot, { deleted: true as const }])), ...share },
    endsBefore: series.recurrence?.mode === 'scheduled' ? series.date : series.endsBefore,
    finished: series.recurrence?.mode !== 'scheduled' && Object.keys(share).every((slot) => marks.get(slot)?.completion),
  };
};

/** The same text for the same content: the table gives the attributes back in another order. */
const contentOf = (doc: object): string =>
  JSON.stringify(doc, (_key, value: unknown) =>
    value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1))) : value,
  );

/** A time only the change gives (`added`), handed to them and done by somebody who stays, is of who did it. */
const withDoers = (work: Work, series: TaskSeries, marks: SlotMarks, gone: string): TaskSeries => ({
  ...series,
  exceptions: Object.fromEntries(
    Object.entries(series.exceptions).map(([slot, change]) => {
      const doer = change.added && change.memberId === gone ? marks.get(slot)?.completion?.countsFor : undefined;
      return [slot, doer !== undefined && isActive(work, doer) ? { ...change, memberId: doer } : change];
    }),
  ),
});

const leaveTask = (work: Work, stored: TaskSeries, gone: string, read: ReadonlyArray<TaskMark>): void => {
  const today = work.now.slice(0, 10);
  const marks: SlotMarks = new Map(read.map((mark) => [slotOf(mark.id), mark]));
  const series = withDoers(work, stored, marks, gone);
  const updated = (newSeriesId?: string) => void work.emit('TaskUpdated', { seriesId: series.id, scope: 'thisAndFollowing', ...(newSeriesId ? { newSeriesId } : {}) }, series.id);
  const save = (next: TaskSeries, newSeriesId?: string) => {
    // Nothing left to change: a second delivery writes nothing.
    if (!newSeriesId && contentOf(next) === contentOf(stored)) return;
    work.put({ ...next, updatedAt: work.now });
    updated(newSeriesId);
  };
  const andAnother = (open: TaskSeries): string => {
    const id = work.ctx.newId();
    work.put({ ...open, id, follows: series.id, createdAt: work.now, updatedAt: work.now });
    return id;
  };
  const end = () => {
    work.put({ ...series, title: '-', icon: null, description: null, time: null, assignment: { kind: 'open' }, exceptions: {}, memberEnds: {}, continues: {}, chain: null, finished: true, deleted: true, updatedAt: work.now });
    work.emit('TaskDeleted', { seriesId: series.id, scope: 'all' }, series.id);
  };
  const stays = idsOf(series).filter((id) => id !== gone && isActive(work, id));
  const isTheirs = series.assignment.kind !== 'open' && idsOf(series).includes(gone);
  if (isTheirs && goesOn(work, series)) {
    // The turns before still come from the order; only what would be asked again goes.
    const left = without(series, gone);
    const isAsked = ([slot]: readonly [string, OneTimeChange]) => slotMember(series, slot) !== gone || !isOver(work, marks.get(slot));
    return save({ ...left, exceptions: { ...Object.fromEntries(Object.entries(left.exceptions).filter(isAsked)), ...settledTurns(work, series, marks) } });
  }
  /** Without them, and with what others have among their times. */
  const remaining = (): TaskSeries => {
    const left = without(series, gone);
    const others = Object.entries(left.exceptions).filter(([slot]) => slotMember(series, slot) !== gone);
    return { ...left, exceptions: { ...Object.fromEntries(others), ...othersShare(work, series, marks, [gone]), ...settledTurns(work, series, marks) } };
  };
  // Somebody else goes on with it, or it was not theirs to begin with.
  if (!isTheirs || stays.some((id) => (series.memberEnds[id] ?? '9999') > today) || (series.type === 'routine' && stays.length > 0)) {
    // They were the only one who had not done theirs: nothing is left to do.
    const keys = series.recurrence || series.type !== 'chore' || !isTheirs ? [] : stays.map((memberId) => occurrenceKey({ seriesId: series.id, date: series.date, memberId, dayPart: null }));
    for (const key of keys) work.relyOn('MARK', key);
    return save({ ...remaining(), finished: series.finished || (keys.length > 0 && keys.every((key) => work.get('MARK', key)?.completion)) });
  }
  const open = series.type === 'chore' ? freed(work, series, marks, gone, today) : undefined;
  // The others were done with it before, and their part stays as it was.
  if (stays.length > 0) return save(remaining(), open && andAnother(open));
  const isOpenLink = (slot: string): boolean => {
    const parts = parseKey(`${series.id}~${slot}`);
    return Object.values(open?.chain ?? {}).some((link) => link.n === parts?.link && link.date === parts.date);
  };
  const added = Object.entries(series.exceptions).filter(([slot, { added: isAdded, memberId }]) => {
    const holder = memberId === undefined ? slotMember(series, slot) : memberId;
    return isAdded && !idsOf(series).includes(slotMember(series, slot) ?? '') && (holder === null || (holder !== undefined && isActive(work, holder)));
  });
  const share = { ...Object.fromEntries(added), ...Object.fromEntries(Object.entries(othersShare(work, series, marks, idsOf(series))).filter(([slot]) => !isOpenLink(slot))) };
  if (Object.keys(share).length > 0) return save(closedWith(series, marks, share), open && andAnother(open));
  return open ? save(open) : end();
};

/** Events of somebody and of nobody else stay with the adults, the only ones who saw them: with no one they would be shown to everybody. */
const people = (work: Work, memberIds: ReadonlyArray<string>, gone: string): ReadonlyArray<string> => {
  if (!memberIds.includes(gone)) return memberIds;
  const others = memberIds.filter((id) => id !== gone);
  return others.length > 0 ? others : work.directory.members.filter((m) => m.kind === 'adult' && m.status === 'active' && m.memberId !== gone).map((m) => m.memberId);
};

export const isEventOf = ({ memberIds, exceptions }: CalendarEvent, gone: string): boolean =>
  memberIds.includes(gone) || Object.values(exceptions).some((change) => change.memberIds?.includes(gone));

const leaveEvent = (work: Work, event: CalendarEvent, gone: string): void => {
  const exceptions = Object.fromEntries(Object.entries(event.exceptions).map(([date, change]) => [date, change.memberIds ? { ...change, memberIds: people(work, change.memberIds, gone) } : change]));
  work.put({ ...event, memberIds: people(work, event.memberIds, gone), exceptions, updatedAt: work.now });
  work.emit('CalendarEventUpdated', { eventId: event.id, scope: 'all' }, event.id);
};

/** A reward for them alone goes with them. */
const leaveReward = (work: Work, reward: Reward, gone: string): void => {
  const memberIds = (reward.memberIds ?? []).filter((id) => id !== gone);
  if (memberIds.length > 0) {
    work.put({ ...reward, memberIds, updatedAt: work.now });
    return void work.emit('RewardSaved', { rewardId: reward.id, cost: reward.cost }, reward.id);
  }
  work.put({ ...reward, title: '', icon: null, description: null, memberIds: [], deleted: true, cancelled: [], updatedAt: work.now });
  work.emit('RewardDeleted', { rewardId: reward.id }, reward.id);
};

/** A calendar somebody else connected for them is now of who connected it: shown to the whole family it could say too much. */
const leaveConnection = (work: Work, connection: CalendarConnection, gone: string): void => {
  const calendars = connection.calendars.map((calendar) => (calendar.ownerMemberId === gone ? { ...calendar, ownerMemberId: connection.connectedBy } : calendar));
  work.put({ ...connection, calendars, updatedAt: work.now });
  for (const { calendarId, enabled, detail } of calendars.filter((_, i) => connection.calendars[i]?.ownerMemberId === gone)) {
    work.emit('ExternalCalendarUpdated', { calendarId, enabled, detail }, connection.id);
  }
};

/** What they connected themselves is disconnected by the calendar sync, which gives the access back (RF-TAR-AGENDA-006). */
export const isConnectionFor = ({ calendars, connectedBy }: CalendarConnection, gone: string): boolean =>
  connectedBy !== gone && calendars.some((calendar) => calendar.ownerMemberId === gone);

export type Shared = TaskSeries | CalendarEvent | Reward | CalendarConnection;

/** Writes one document again without the member. @param marks every mark of the task. */
export const leave = (work: Work, doc: Shared, gone: string, marks: ReadonlyArray<TaskMark> = []): void => {
  switch (doc.kind) {
    case 'TASK':
      return leaveTask(work, doc, gone, marks);
    case 'CALEVENT':
      return leaveEvent(work, doc, gone);
    case 'REWARD':
      return leaveReward(work, doc, gone);
    case 'CONNECTION':
      return leaveConnection(work, doc, gone);
  }
};
