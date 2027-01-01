// Erasure of a member who is no longer in the family (TAR-P-18, RN-IDF-FAMILIA-008, RN-IDF-AUTH-010): first what is of
// others too goes on without them, by commits with their events, and then what is only theirs is erased item by item.
import { copySks, parseKey, type FamilyDirectory, type TaskMark } from '@mfp/servico-tarefas-e-calendario-shared';
import { isOfMember, type MemberErasure } from '@mfp/service-kit/data-erasure';
import { isAbout, isConnectionFor, isEventOf, leave, type Shared } from '../domain/member-gone.ts';
import { Work } from '../domain/work.ts';
import type { Clock, IdGenerator, MemberDirectory, TaskRepository } from '../ports/task-repository.ts';
import { SYSTEM, systemMeta } from './system.ts';

export interface MemberErasureDeps {
  readonly repo: TaskRepository;
  readonly directory: MemberDirectory;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

const FIRST_DAY = '1970-01-01';
/** Before every date, where the marks of a task without a date are. */
const NO_DATE = '0000-00-00';
/** After every date, with room for the days the search adds. */
const FAR = '9998-12-31';

/**
 * One commit for each document: a run cut short goes on from there, as what was already done no longer names the member.
 * A document somebody changes at the same moment fails the commit, and the event is tried again.
 */
export const leaveShared = ({ repo, directory, clock, ids }: MemberErasureDeps) =>
  async (familyId: string, memberId: string): Promise<void> => {
    const known = await directory.get(familyId);
    if (!known) return;
    const members: FamilyDirectory = known;
    const write = async (doc: Shared, marks: ReadonlyArray<TaskMark> = []): Promise<void> => {
      const work = new Work({ now: clock.now(), newId: () => ids.next() }, members, SYSTEM, [doc, ...marks]);
      leave(work, doc, memberId, marks);
      const change = work.change();
      if (change.puts.length > 0) await repo.commit({ familyId, change, meta: systemMeta(ids.next()) });
    };
    const rules = new Work({ now: clock.now(), newId: () => ids.next() }, members, SYSTEM, []);
    const tasks = (await repo.everyTask(familyId)).filter((series) => isAbout(rules, series, memberId));
    // Whoever stays may have done a time of theirs on any day, and only the marks know it.
    const marks = Map.groupBy(tasks.length > 0 ? await repo.marksBetween(familyId, NO_DATE, FAR) : [], (mark) => mark.seriesId);
    for (const series of tasks) await write(series, marks.get(series.id));
    for (const event of await repo.events(familyId, FIRST_DAY, FAR)) if (isEventOf(event, memberId)) await write(event);
    for (const reward of await repo.rewards(familyId)) if (reward.memberIds?.includes(memberId)) await write(reward);
    for (const connection of await repo.connections(familyId)) if (isConnectionFor(connection, memberId)) await write(connection);
  };

/**
 * A time of anyone, or of somebody else, that they did stays as handled, without saying by whom: it would come back as
 * something to do. Their own times go.
 */
const markWithout = (mark: TaskMark, memberId: string): TaskMark | undefined => {
  const { completion, claimedBy } = mark;
  const isTheirs = parseKey(mark.id)?.memberId === memberId;
  const by = SYSTEM.memberId;
  if (completion?.countsFor === memberId) {
    return isTheirs ? undefined : { ...mark, completion: null, claimedBy: null, skip: { by, on: completion.date }, starsEarned: 0, updatedBy: by, version: mark.version + 1 };
  }
  if (isTheirs && !completion) return undefined;
  return claimedBy === memberId ? { ...mark, claimedBy: null, updatedBy: by, version: mark.version + 1 } : mark;
};

interface EventData {
  readonly completedBy?: string;
  readonly occurrenceKey?: string;
  /** Of a chore, the key of the time; of an event of the calendar, one that names nobody. */
  readonly reminderId?: string;
  readonly target?: { readonly occurrenceKey?: string };
}

/** Besides the ids the kit looks for: who a completion counts for, and whose the time in a key is. */
const isOfTheirTime = (data: EventData | undefined, memberId: string): boolean =>
  data?.completedBy === memberId || [data?.occurrenceKey, data?.target?.occurrenceKey, data?.reminderId].some((key) => key !== undefined && parseKey(key)?.memberId === memberId);

/**
 * What is left of an item without the member. Who created, changed or marked something of somebody else stays as an id that
 * no longer leads to anybody, as in the other services (PQ-215).
 */
export const withoutMember: MemberErasure = (item, memberId) => {
  const kind = item.SK.split('#', 1)[0];
  if (kind === 'MARK' || kind === 'SHOWN') {
    const mark = item as unknown as TaskMark;
    const left = markWithout(mark, memberId);
    if (left === mark) return item;
    // The copy by day goes when the mark is no longer shown on it.
    return left && (kind === 'MARK' || copySks({ ...left, kind: 'MARK' }).includes(item.SK)) ? { ...item, ...left } : undefined;
  }
  if (kind === 'DAYDONE') return item.SK.endsWith(`~${memberId}`) ? undefined : item;
  if (kind === 'PENDING') return item['startedBy'] === memberId ? undefined : item;
  if (kind === 'EVENT' && isOfTheirTime((item['detail'] as { readonly data?: EventData } | undefined)?.data, memberId)) return undefined;
  return ['STAR', 'BALANCE', 'REQUEST', 'ASKED', 'EVENT'].includes(kind as string) && isOfMember(item, memberId) ? undefined : item;
};
