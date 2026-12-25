import type { AuditReader, AuditRecord, Session } from '@mfp/admin-kit/core';
import { isTestOperator } from '@mfp/admin-kit/core';
import type { CloudEvent } from '@mfp/contracts';
import { NotFoundError, ValidationError } from '@mfp/service-kit/errors';
import { ENTRY_TYPES, entryOf, eventName, timelineStart, type EntryType, type TimelineEntry, type TimelineOwner } from '../domain/timeline.ts';
import type { AccountDirectory } from '../ports/read-model.ts';
import type { TimelineStore } from '../ports/timeline.ts';
import type { Device } from './admin-records.ts';
import { NO_FAMILY } from './projector.ts';
import type { Clock } from './queries.ts';

/** Keeps the events of the three services that the timeline shows. The events come from the bus, at least once. */
export const createTimelineProjector = (timeline: TimelineStore) => async (event: CloudEvent): Promise<'applied' | 'ignored'> => {
  const userId = (event.data as { readonly userId?: string } | undefined)?.userId;
  const family = event.familyid && event.familyid !== NO_FAMILY ? { familyId: event.familyid } : undefined;
  const account = userId ? { userId } : undefined;
  const name = eventName(event);
  const deleted = name === 'UserAccountDeleted' ? account : name === 'FamilyDeleted' ? family : undefined;
  if (deleted) {
    await timeline.delete(deleted);
    return 'applied';
  }
  const entry = entryOf(event);
  const owner = family ?? account;
  if (!entry || !owner) return 'ignored';
  await timeline.put(owner, entry);
  // The queue does not keep the order: this event may come after the deletion. The mark is written before the entries are
  // read to be deleted, and looked for after the entry is written, so one of the two always removes it.
  if (await timeline.wasDeleted(owner)) await timeline.delete(owner);
  return 'applied';
};

const PAGE_SIZE = 50;
/** Entries read for one page; a narrow filter over a long history goes on in the next page. */
const MAX_READ = 2_000;
/** What the team looked at stays in the audit trail: here it would bury what happened. */
const isConsultation = (operation: string): boolean => /^Admin(Get|List|Search)/.test(operation);

/** Actions of the team on the access of an account, found by the "account" filter too (RF-BKO-VISAO-006, C03). */
const ACCESS_OPERATIONS: ReadonlySet<string> = new Set([
  'AdminBlockUser', 'AdminUnblockUser', 'AdminBlockFamily', 'AdminUnblockFamily', 'AdminEndUserSessions', 'AdminRevokeInvite',
  'AdminGrantMemberMcpAccess', 'AdminRevokeMemberMcpAccess',
]);

export interface GetTimeline {
  readonly familyId?: string;
  readonly userId?: string;
  readonly types?: ReadonlyArray<EntryType>;
  readonly cursor?: string;
}

interface Item {
  readonly key: string;
  /** Account or member it is about, and who did it. */
  readonly about: ReadonlyArray<string | undefined>;
  /** Filters that find it. */
  readonly types: ReadonlyArray<EntryType>;
  readonly view: {
    readonly at: string;
    readonly type: EntryType;
    readonly event: string;
    readonly summaryKey: string;
    readonly actor: { readonly type: 'user' | 'operator' | 'system' | 'agent'; readonly name: string | null };
    readonly channel: 'app' | 'web' | 'agent' | 'api' | 'mcp' | null;
    readonly subjectMemberId: string | null;
    readonly subjectName: string | null;
    readonly reason: AuditRecord['reason'] | null;
  };
}

const keyOf = (at: string, id: string): string => `${at}#${id}`;

const positionOf = (cursor: string): string => {
  const key = Buffer.from(cursor, 'base64url').toString('utf8');
  if (Number.isNaN(Date.parse(key.split('#')[0] ?? ''))) throw new ValidationError('Invalid cursor.', [{ pointer: '/cursor', detail: 'unknown cursor' }]);
  return key;
};

/** Joins sources that are already newest first; an entry two of them have comes out once. */
async function* newestFirst(sources: ReadonlyArray<AsyncIterable<Item>>): AsyncGenerator<Item> {
  const iterators = sources.map((source) => source[Symbol.asyncIterator]());
  const heads = await Promise.all(iterators.map((iterator) => iterator.next()));
  let last: string | undefined;
  for (;;) {
    let first = -1;
    heads.forEach((head, i) => {
      const best = heads[first];
      if (!head.done && (!best || best.done || head.value.key > best.value.key)) first = i;
    });
    const head = heads[first];
    if (!head || head.done) return;
    if (head.value.key !== last) yield head.value;
    last = head.value.key;
    heads[first] = await iterators[first]!.next();
  }
}

export interface TimelineDeps {
  readonly directory: Pick<AccountDirectory, 'getFamily' | 'getUser'>;
  readonly timeline: TimelineStore;
  readonly trail: AuditReader;
  readonly clock: Clock;
  readonly devices: Readonly<Record<string, Device>>;
}

/** QRY-AdminGetFamilyTimeline (RF-BKO-VISAO-006): one family with its accounts, or one account. */
export const createTimelineQuery = ({ directory, timeline, trail, clock, devices }: TimelineDeps) => async ({ familyId, userId, types, cursor }: GetTimeline, { operator }: Session) => {
  if (Boolean(familyId) === Boolean(userId)) throw new ValidationError('Give the family or the account.', [{ pointer: '/familyId', detail: 'one of familyId and userId' }]);
  const user = userId ? await directory.getUser(userId) : undefined;
  if (userId && !user) throw new NotFoundError('Account not found.', 'user-not-found');
  const family = await (familyId ?? user?.familyId ? directory.getFamily((familyId ?? user?.familyId) as string) : undefined);
  if (familyId && !family) throw new NotFoundError('Family not found.', 'family-not-found');

  const accounts = userId ? [userId] : (family?.members ?? []).flatMap((m) => (m.userId ? [m.userId] : []));
  /** By account and by member. */
  const nameOf = new Map((family?.members ?? []).flatMap((m) => [m.memberId, ...(m.userId ? [m.userId] : [])].map((id) => [id, m.displayName] as const)));
  if (user && !nameOf.has(user.userId)) nameOf.set(user.userId, user.displayName);
  const before = cursor ? positionOf(cursor) : undefined;
  const test = isTestOperator(operator.email);

  const happened = async function* (owner: TimelineOwner): AsyncGenerator<Item> {
    for await (const entry of timeline.read(owner, before)) {
      const item = ofEntry(entry, nameOf, devices);
      yield 'userId' in owner ? { ...item, about: [owner.userId] } : item;
    }
  };
  const doneByTheTeam = async function* (about: string): AsyncGenerator<Item> {
    for await (const record of trail.about(about, before)) {
      // Real operators do not see what the test ones did (RN-BKO-ACESSO-011).
      const shown = record.result === 'done' && !isConsultation(record.operation) && (record.test ?? false) === test;
      // What is not shown still comes out, found by no filter: it counts as read, and ends the page at 12 months.
      const item = ofRecord(record, nameOf);
      yield shown ? item : { ...item, types: [] };
    }
  };
  const owners: TimelineOwner[] = [...(family ? [{ familyId: family.familyId }] : []), ...accounts.map((id) => ({ userId: id }))];
  const wanted = new Set<EntryType>(types?.length ? types : ENTRY_TYPES);
  const mine = userId ? new Set([userId, ...(user?.memberId ? [user.memberId] : [])]) : undefined;
  const oldest = timelineStart(clock.now()).toISOString();

  const sources = [
    // Reads only the sources that the filter can find something in.
    ...([...wanted].some((type) => type !== 'team') ? owners.map(happened) : []),
    ...(wanted.has('team') || wanted.has('account') ? [...(family ? [family.familyId] : []), ...accounts].map(doneByTheTeam) : []),
  ];
  const items: Item['view'][] = [];
  let read = 0;
  let last: string | undefined;
  let more = false;
  for await (const { key, about, types: found, view } of newestFirst(sources)) {
    if (view.at < oldest) break;
    const shown = found.some((type) => wanted.has(type)) && (!mine || about.some((id) => id !== undefined && mine.has(id)));
    if (read === MAX_READ || (shown && items.length === PAGE_SIZE)) {
      more = true;
      break;
    }
    read += 1;
    last = key;
    if (shown) items.push(view);
  }
  return { items, nextCursor: more && last ? Buffer.from(last, 'utf8').toString('base64url') : null };
};

const ofEntry = (entry: TimelineEntry, nameOf: ReadonlyMap<string, string>, devices: Readonly<Record<string, Device>>): Item => {
  const { id, at, type, event, actorType, actorId, memberId, clientId } = entry;
  const device = clientId ? devices[clientId] : undefined;
  return {
    key: keyOf(at, id),
    about: [memberId, actorId],
    types: [type],
    view: {
      at,
      type,
      event,
      summaryKey: `timeline.${event}`,
      actor: { type: actorType === 'assistant' ? 'agent' : actorType, name: (actorId && nameOf.get(actorId)) || null },
      channel: actorType === 'assistant' ? 'agent' : device ? (device === 'web' ? 'web' : 'app') : null,
      subjectMemberId: memberId ?? null,
      subjectName: (memberId && nameOf.get(memberId)) || null,
      reason: null,
    },
  };
};

/** The team signs as one: which operator it was is for the audit trail, which has its own rule (RN-BKO-AUDIT-003). */
const ofRecord = ({ id, at, operation, target, channel, reason }: AuditRecord, nameOf: ReadonlyMap<string, string>): Item => ({
  key: keyOf(at.toISOString(), id),
  about: [target?.id],
  types: ACCESS_OPERATIONS.has(operation) ? ['team', 'account'] : ['team'],
  view: {
    at: at.toISOString(),
    type: 'team',
    event: operation,
    summaryKey: `timeline.${operation}`,
    actor: { type: 'operator', name: null },
    channel: channel ?? null,
    subjectMemberId: target?.type === 'member' ? target.id : null,
    subjectName: (target?.type === 'member' && nameOf.get(target.id)) || null,
    reason: reason ?? null,
  },
});

export type TimelineQuery = ReturnType<typeof createTimelineQuery>;
