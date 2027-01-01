// What a member who is no longer in the family leaves behind (TAR-P-18): their routines end, the chores that were only
// theirs are for anyone, and the events stay without them. What each one did is erased apart (`application/member-erasure.ts`).
import {
  Cycles,
  daysBetween,
  occurrenceKey,
  OPEN,
  parseKey,
  ROTATION,
  shiftTime,
  slotOf,
  type CalendarConnection,
  type CalendarEvent,
  type Cycle,
  type OneTimeChange,
  type Reward,
  type TaskSeries,
} from '@mfp/servico-tarefas-e-calendario-shared';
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
  if (series.assignment.kind === ROTATION && series.assignment.memberIds.includes(gone) && !goesOn(work, series)) return true;
  return (
    (series.assignment.kind === 'members' && series.assignment.memberIds.includes(gone)) ||
    gone in series.memberEnds ||
    gone in (series.continues ?? {}) ||
    gone in (series.chain ?? {}) ||
    Object.keys(series.exceptions).length !== Object.keys(exceptionsWithout(series, gone)).length ||
    Object.values(series.exceptions).some((change) => change.memberId === gone)
  );
};

/** The cycle going on, or the first one. */
const currentOf = (series: TaskSeries, today: string): Cycle | undefined => {
  if (series.recurrence?.mode !== 'scheduled' || series.date === null) return undefined;
  const cycles = new Cycles(series.recurrence, series.date, series.endsBefore);
  return cycles.upTo(today) ?? cycles.from(today);
};

/** Occurrences whose marks decide what is left: the only one of each member, or the one of the cycle going on. */
export const keysToRead = (series: TaskSeries, today: string): string[] => {
  if (series.type !== 'chore' || series.recurrence?.mode === 'afterCompletion') return [];
  const date = series.recurrence ? currentOf(series, today)?.date : series.date;
  return date === undefined ? [] : idsOf(series).map((memberId) => occurrenceKey({ seriesId: series.id, date, memberId, dayPart: null }));
};

/** The chore as anyone's, from the first time nobody handled; `undefined` when nothing is left to do. */
const freed = (work: Work, series: TaskSeries, gone: string, today: string): TaskSeries | undefined => {
  if (series.finished || (series.endsBefore !== null && series.endsBefore <= today) || (series.memberEnds[gone] ?? '9999') <= today) return undefined;
  const open: TaskSeries = { ...series, assignment: { kind: 'open' }, memberEnds: {}, continues: {}, exceptions: {} };
  const isHandled = keysToRead(series, today).some((key) => {
    work.relyOn('MARK', key);
    const mark = work.get('MARK', key);
    return Boolean(mark?.completion ?? mark?.skip);
  });
  if (!series.recurrence) return isHandled ? undefined : open;
  if (series.recurrence.mode === 'afterCompletion') {
    const link = series.chain?.[series.assignment.kind === ROTATION ? ROTATION : gone];
    return link && { ...open, chain: { [OPEN]: link } };
  }
  const current = currentOf(series, today);
  const first = current && isHandled ? new Cycles(series.recurrence, series.date as string, series.endsBefore).at(current.index + 1) : current;
  if (!first || (series.memberEnds[gone] ?? '9999') <= first.date) return undefined;
  const { timeZone } = series.recurrence;
  // What was changed only in one of the next times stays changed.
  const exceptions = Object.entries(series.exceptions).flatMap(([slot, { memberId, ...change }]) => {
    const parts = parseKey(`${series.id}~${slot}`);
    if (!parts?.date || parts.date < first.date || (series.assignment.kind === 'members' && parts.memberId !== gone)) return [];
    const given = memberId && isActive(work, memberId) ? { memberId } : {};
    return [[slotOf(occurrenceKey({ ...parts, memberId: null })), { ...change, ...given }] as const];
  });
  return {
    ...open,
    date: first.date,
    time: series.time && shiftTime(series.time, daysBetween(series.date as string, first.date), timeZone),
    exceptions: Object.fromEntries(exceptions),
  };
};


const leaveTask = (work: Work, series: TaskSeries, gone: string): void => {
  const today = work.now.slice(0, 10);
  const save = (next: TaskSeries) => work.put({ ...next, updatedAt: work.now });
  const updated = (newSeriesId?: string) => void work.emit('TaskUpdated', { seriesId: series.id, scope: 'thisAndFollowing', ...(newSeriesId ? { newSeriesId } : {}) }, series.id);
  const end = () => {
    save({ ...series, title: '-', icon: null, description: null, time: null, assignment: { kind: 'open' }, exceptions: {}, memberEnds: {}, continues: {}, chain: null, finished: true, deleted: true });
    work.emit('TaskDeleted', { seriesId: series.id, scope: 'all' }, series.id);
  };
  const stays = idsOf(series).filter((id) => id !== gone && isActive(work, id));
  const isTheirs = series.assignment.kind !== 'open' && idsOf(series).includes(gone);
  // Somebody else goes on with it, or it was not theirs to begin with.
  if (!isTheirs || stays.some((id) => (series.memberEnds[id] ?? '9999') > today) || (series.type === 'routine' && stays.length > 0)) {
    const left = without(series, gone);
    // They were the only one who had not done theirs: nothing is left to do.
    const keys = series.recurrence || series.type !== 'chore' || !isTheirs ? [] : stays.map((memberId) => occurrenceKey({ seriesId: series.id, date: series.date, memberId, dayPart: null }));
    for (const key of keys) work.relyOn('MARK', key);
    save({ ...left, finished: series.finished || (keys.length > 0 && keys.every((key) => work.get('MARK', key)?.completion)) });
    return updated();
  }
  const open = series.type === 'chore' ? freed(work, series, gone, today) : undefined;
  if (stays.length === 0) {
    if (!open) return end();
    save(open);
    return updated();
  }
  // The others were done with it before, and their part stays as it was.
  save(without(series, gone));
  if (!open) return updated();
  const id = work.ctx.newId();
  work.put({ ...open, id, follows: series.id, createdAt: work.now, updatedAt: work.now });
  updated(id);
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

/** Writes one document again without the member. */
export const leave = (work: Work, doc: Shared, gone: string): void => {
  switch (doc.kind) {
    case 'TASK':
      return leaveTask(work, doc, gone);
    case 'CALEVENT':
      return leaveEvent(work, doc, gone);
    case 'REWARD':
      return leaveReward(work, doc, gone);
    case 'CONNECTION':
      return leaveConnection(work, doc, gone);
  }
};
