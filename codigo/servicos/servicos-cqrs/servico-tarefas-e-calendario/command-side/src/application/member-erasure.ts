// Erasure of a member who is no longer in the family (TAR-P-18, RN-IDF-FAMILIA-008, RN-IDF-AUTH-010): first what is of
// others too goes on without them, by commits with their events, and then what is only theirs is erased item by item.
import { copySks, parseKey, type FamilyDirectory, type TaskMark } from '@mfp/servico-tarefas-e-calendario-shared';
import { isOfMember, type MemberErasure } from '@mfp/service-kit/data-erasure';
import { isAbout, isConnectionFor, isEventOf, keysToRead, leave, type Shared } from '../domain/member-gone.ts';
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
    const write = async (doc: Shared, keys: ReadonlyArray<string> = []): Promise<void> => {
      const marks = keys.length > 0 ? await repo.marks(familyId, keys) : [];
      const work = new Work({ now: clock.now(), newId: () => ids.next() }, members, SYSTEM, [doc, ...marks]);
      leave(work, doc, memberId);
      await repo.commit({ familyId, change: work.change(), meta: systemMeta(ids.next()) });
    };
    const rules = new Work({ now: clock.now(), newId: () => ids.next() }, members, SYSTEM, []);
    const today = rules.now.slice(0, 10);
    for (const series of await repo.everyTask(familyId)) if (isAbout(rules, series, memberId)) await write(series, keysToRead(series, today));
    for (const event of await repo.events(familyId, FIRST_DAY, FAR)) if (isEventOf(event, memberId)) await write(event);
    for (const reward of await repo.rewards(familyId)) if (reward.memberIds?.includes(memberId)) await write(reward);
    for (const connection of await repo.connections(familyId)) if (isConnectionFor(connection, memberId)) await write(connection);
  };

/** A time of anyone's chore they did stays as handled, without saying by whom: it would come back as something to do. */
const markWithout = (mark: TaskMark, memberId: string): TaskMark | undefined => {
  const { completion, claimedBy, skip } = mark;
  const owner = parseKey(mark.id)?.memberId;
  if (completion?.countsFor === memberId) {
    return owner === null ? { ...mark, completion: null, claimedBy: null, skip: { by: SYSTEM.memberId, on: completion.date }, starsEarned: 0, version: mark.version + 1 } : undefined;
  }
  if (owner === memberId && !completion) return undefined;
  return claimedBy === memberId ? { ...mark, claimedBy: null, skip, version: mark.version + 1 } : mark;
};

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
  if (kind === 'EVENT') {
    const data = (item['detail'] as { readonly data?: { readonly completedBy?: string; readonly occurrenceKey?: string } } | undefined)?.data;
    if (data?.completedBy === memberId || (data?.occurrenceKey && parseKey(data.occurrenceKey)?.memberId === memberId)) return undefined;
  }
  return ['STAR', 'BALANCE', 'REQUEST', 'ASKED', 'EVENT'].includes(kind as string) && isOfMember(item, memberId) ? undefined : item;
};
