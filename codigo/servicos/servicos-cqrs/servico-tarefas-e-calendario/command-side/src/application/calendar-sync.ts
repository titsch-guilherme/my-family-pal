// Keeps the copy of each connected calendar as the provider has it (RF-TAR-AGENDA-004 to -006, ADR-0088). The copy is not
// written by a command: it is a projection of a calendar that lives somewhere else, so this writes it in the read table.
import { createHash, randomBytes } from 'node:crypto';
import {
  calendarsOf,
  connectionIdOf,
  copiedDays,
  copySk,
  isStale,
  type CalendarConnection,
  type CalendarDetail,
  type CalendarInConnection,
  type CopyRef,
  type DirectoryMember,
  type ExternalCopy,
  type ExternalEvent,
  type SyncState,
} from '@mfp/servico-tarefas-e-calendario-shared';
import type { FieldCipher } from '@mfp/service-kit/crypto';
import { disconnectAllOf } from '../domain/connections.ts';
import type { DisconnectReason } from '../domain/events.ts';
import { Work } from '../domain/work.ts';
import { SourceError, type CalendarSource, type SourceAnswer, type SourceEvent, type SyncRequests } from '../ports/calendar-source.ts';
import { ConcurrentUpdateError, type Clock, type IdGenerator, type TaskRepository } from '../ports/task-repository.ts';
import { cipherContext } from './commands.ts';
import { plainText } from './plain-text.ts';

export interface SyncDeps {
  readonly repo: TaskRepository;
  readonly copy: ExternalCopy;
  readonly sources: Readonly<Record<CalendarConnection['provider'], CalendarSource>>;
  readonly cipher: FieldCipher;
  readonly clock: Clock;
  readonly ids: IdGenerator;
  readonly sync: SyncRequests;
}

export type SyncOutcome = 'synced' | 'unchanged' | 'failed' | 'forgotten' | 'too-soon';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
/** RNF-DISP-011: Google within 5 minutes, a link within 2 hours, even when nothing has changed for long. */
const EVERY = { google: { first: 4, most: 4 }, link: { first: 60, most: 100 } } as const;
const FIRST_RETRY = 5;
/** A person may ask as often as they want: each calendar is read once a minute. */
const ASKED_AGAIN = MINUTE;
const MAX_ROUNDS = 3;
const MAX_ATTEMPTS = 3;
/** Occurrences in a copy, the nearest ones: more than this in a year is not the calendar of a family. */
export const MAX_COPIED = 5000;
/** Limits of the contract (GetEvent). */
const LIMITS = { title: 500, location: 500, notes: 8000 } as const;

/** The state of a calendar that was never read. */
const NEVER = ({ calendarId }: CopyRef): SyncState => ({ calendarId, lastSyncedAt: null, failingSince: null, reauthRequired: false, cursor: {}, madeFrom: '', readAllAt: null, triedAt: '', nextAt: '', failures: 0, quiet: 0, announced: false });

/** Nobody of the family asked for it. */
const SYSTEM: DirectoryMember = { memberId: 'system', kind: 'adult', role: null, userId: null, status: 'active', updatedAt: '' };

/** After a reading that did not work. */
const retryAt = (now: Date, failures: number): string => new Date(now.getTime() + Math.min(FIRST_RETRY * 2 ** (failures - 1), EVERY.link.first) * MINUTE).toISOString();

/** What the copy was made from: the detail and the version of the credential. */
const madeOf = (detail: string, credential: number): string => `${detail}:${credential}`;
const credentialOf = (madeFrom: string | undefined): string | undefined => madeFrom?.split(':')[1];

const hash = (text: string, length: number): string => createHash('sha256').update(text).digest('base64url').slice(0, length);

interface Copied {
  readonly sk: string;
  readonly event: ExternalEvent;
  readonly digest: string;
}

type Cut = (text: string | null) => string | null;

/** Each text is cleaned and cut once: every day of an event that repeats has the same one, and it may be long. */
const cutter = (most: number): Cut => {
  const done = new Map<string | null, string | null>();
  return (text) => {
    let short = done.get(text);
    if (short === undefined) {
      const plain = plainText(text);
      short = plain && plain.length > most ? `${plain.slice(0, most - 1)}…` : plain;
      done.set(text, short);
    }
    return short;
  };
};
const cutters = () => ({ title: cutter(LIMITS.title), location: cutter(LIMITS.location), notes: cutter(LIMITS.notes) });

/** What the copy keeps: with "Busy only" the text is thrown away before anything is written (RN-TAR-AGENDA-007). */
const copied = ({ key, title, when, location, notes, recurring }: SourceEvent, detail: CalendarDetail, cut: ReturnType<typeof cutters>): Copied => {
  const text = detail === 'full' ? { title: cut.title(title), location: cut.location(location), notes: cut.notes(notes) } : { title: null, location: null, notes: null };
  const event = { id: '', ...text, when, recurring };
  return { sk: copySk(when, hash(key, 20)), event, digest: hash(JSON.stringify(event), 16) };
};

const startOf = ({ when }: SourceEvent): string => (when.allDay ? when.startDate : when.start);
/** The part of the sort key that does not change when the event goes to another day. */
const hashOf = (sk: string): string => sk.slice(sk.indexOf('~') + 1);

/** Use cases of the synchronization: one calendar, the sweep and what the events of the service and of the family mean to it. */
export const createCalendarSync = ({ repo, copy, sources, cipher, clock, ids, sync }: SyncDeps) => {
  const commit = async (familyId: string, load: () => Promise<ReadonlyArray<CalendarConnection>>, apply: (work: Work, connections: ReadonlyArray<CalendarConnection>) => void | Promise<void>): Promise<void> => {
    for (let attempt = 1; ; attempt += 1) {
      const connections = await load();
      const credentials = await Promise.all(connections.map((c) => repo.get(familyId, 'CREDENTIAL', c.id)));
      const docs = [...connections, ...credentials.filter((c) => c !== undefined)];
      const work = new Work({ now: clock.now(), newId: () => ids.next() }, { familyId, members: [] }, SYSTEM, docs);
      await apply(work, connections);
      const change = work.change();
      if (change.puts.length + change.events.length === 0) return;
      try {
        const id = ids.next();
        await repo.commit({ familyId, change, meta: { correlationId: id, causationId: id, traceparent: `00-${randomBytes(16).toString('hex')}-${randomBytes(8).toString('hex')}-01`, actorType: 'system' } });
        return;
      } catch (error) {
        if (!(error instanceof ConcurrentUpdateError) || attempt >= MAX_ATTEMPTS) throw error;
      }
    }
  };
  const nothing = () => Promise.resolve([]);

  const find = async ({ familyId, calendarId }: CopyRef): Promise<(CalendarInConnection & { readonly credentialVersion: number; readonly secret: string }) | undefined> => {
    const connectionId = connectionIdOf(calendarId);
    const [connection, credential] = await Promise.all([repo.get(familyId, 'CONNECTION', connectionId), repo.get(familyId, 'CREDENTIAL', connectionId)]);
    const found = connection && !connection.deleted ? calendarsOf([connection]).find(({ calendar }) => calendar.calendarId === calendarId) : undefined;
    if (!found?.calendar.enabled || !credential?.cipher) return undefined;
    return { ...found, credentialVersion: credential.version, secret: await cipher.decrypt(credential.cipher, cipherContext(familyId, connectionId)) };
  };

  /** Writes what is different and says how much it was. */
  const write = async (ref: CopyRef, answer: SourceAnswer, detail: CalendarDetail, everything: boolean): Promise<{ readonly added: number; readonly updated: number; readonly removed: number }> => {
    if (answer.kind === 'same' || (answer.kind === 'changes' && answer.changed.length + answer.removed.length === 0)) return { added: 0, updated: 0, removed: 0 };
    const source = answer.kind === 'all' ? [...answer.events].sort((a, b) => (startOf(a) < startOf(b) ? -1 : 1)).slice(0, MAX_COPIED) : answer.changed;
    const cut = cutters();
    const next = new Map(source.map((event) => copied(event, detail, cut)).map((c) => [c.sk, c]));
    const before = await copy.digests(ref);
    const puts = [...next.values()].filter(({ sk, digest }) => everything || before.get(sk) !== digest);
    // In an answer with only the changes, an event that went to another day leaves the day it was on.
    const touched = answer.kind === 'changes' ? new Set([...next.keys()].map(hashOf).concat(answer.removed.map((key) => hash(key, 20)))) : undefined;
    const deletes = [...before.keys()].filter((sk) => !next.has(sk) && (!touched || touched.has(hashOf(sk))));
    await copy.write(ref, puts, deletes);
    const [known, gone] = [new Set([...before.keys()].map(hashOf)), new Set([...next.keys()].map(hashOf))];
    const added = puts.filter(({ sk }) => !known.has(hashOf(sk))).length;
    return { added, updated: puts.filter(({ sk, digest }) => known.has(hashOf(sk)) && before.get(sk) !== digest).length, removed: deletes.filter((sk) => !gone.has(hashOf(sk))).length };
  };

  /** Says it once for the whole account, even when all its calendars fail at the same moment. */
  const announce = (ref: CopyRef, { id, provider }: CalendarConnection, reason: 'reauthRequired' | 'notUpdating', credential: number): Promise<void> =>
    commit(
      ref.familyId,
      async () => [await repo.get(ref.familyId, 'CONNECTION', id)].filter((c) => c !== undefined),
      (work, [stored]) => {
        if (!stored || stored.deleted || (stored.broken?.reason === reason && stored.broken.credential === credential)) return;
        work.put({ ...stored, broken: { reason, credential } });
        work.emit('CalendarConnectionBroken', { ...(provider === 'google' ? { connectionId: id } : { calendarId: ref.calendarId }), reason }, id);
      },
    );

  const failed = async (ref: CopyRef, connection: CalendarConnection, credential: number, before: SyncState | undefined, error: SourceError): Promise<void> => {
    const now = clock.now();
    const at = now.toISOString();
    const failures = (before?.failures ?? 0) + 1;
    // Only another credential brings the access back: until then, an address that does not answer does not hide it.
    const same = credentialOf(before?.madeFrom) === String(credential);
    const reauthRequired = error.problem === 'access-removed' || (same && before?.reauthRequired === true);
    const failingSince = before?.failingSince ?? at;
    const problem = reauthRequired ? 'reauthRequired' : isStale(failingSince, now) ? 'notUpdating' : null;
    if (problem && !(same && before?.announced)) await announce(ref, connection, problem, credential);
    await copy.putState(ref, {
      ...(before ?? NEVER(ref)),
      // Without the detail, the next reading writes everything again.
      madeFrom: same && before ? before.madeFrom : madeOf('', credential),
      failingSince,
      reauthRequired,
      failures,
      announced: problem !== null,
      reading: false,
      triedAt: at,
      nextAt: retryAt(now, failures),
    });
  };

  const worksAgain = (ref: CopyRef, connectionId: string): Promise<void> =>
    commit(
      ref.familyId,
      async () => [await repo.get(ref.familyId, 'CONNECTION', connectionId)].filter((c) => c !== undefined),
      (work, [stored]) => {
        if (stored?.broken) work.put({ ...stored, broken: null });
      },
    );

  /** Reads one calendar. Running twice at the same time, or again, leaves the same copy. */
  const synchronize = async (ref: CopyRef, asked = false): Promise<SyncOutcome> => {
    let before: SyncState | undefined;
    for (let round = 1; ; round += 1) {
      const found = await find(ref);
      if (!found) {
        await copy.forget(ref);
        return 'forgotten';
      }
      const { connection, calendar, credentialVersion, secret } = found;
      const now = clock.now();
      const at = now.toISOString();
      const madeFrom = madeOf(calendar.detail, credentialVersion);
      if (round === 1) {
        before = await copy.state(ref);
        if (asked && before && now.getTime() - Date.parse(before.triedAt) < ASKED_AGAIN) return 'too-soon';
        // Another reading is going on, or died: a message that comes again does not take the place of other families.
        if (before?.reading && before.nextAt > at && [madeFrom, madeOf('', credentialVersion)].includes(before.madeFrom)) return 'too-soon';
        const failures = (before?.failures ?? 0) + 1;
        await copy.putState(ref, { ...(before ?? { ...NEVER(ref), madeFrom: madeOf('', credentialVersion) }), failingSince: before?.failingSince ?? at, failures, reading: true, triedAt: at, nextAt: retryAt(now, failures) });
      }
      const last = before;
      const goesOn = last?.madeFrom === madeFrom && last.readAllAt !== null && now.getTime() - Date.parse(last.readAllAt) < DAY;
      const [from, to] = copiedDays(now);
      let answer: SourceAnswer;
      try {
        answer = await sources[connection.provider].read({ secret, providerId: calendar.providerId, cursor: goesOn ? last.cursor : {}, from, to });
      } catch (error) {
        if (!(error instanceof SourceError)) throw error;
        await failed(ref, connection, credentialVersion, before, error);
        return 'failed';
      }
      const changes = await write(ref, answer, calendar.detail, before?.madeFrom !== madeFrom);
      // The person may have changed or removed it meanwhile: what was just written has to follow.
      const after = await repo.get(ref.familyId, 'CONNECTION', connection.id);
      if (after?.version !== connection.version && round < MAX_ROUNDS) continue;
      const changed = changes.added + changes.updated + changes.removed > 0;
      const quiet = changed ? 0 : (before?.quiet ?? 0) + 1;
      const { first, most } = EVERY[connection.provider];
      await copy.putState(ref, {
        calendarId: ref.calendarId,
        lastSyncedAt: at,
        failingSince: null,
        reauthRequired: false,
        cursor: answer.cursor,
        madeFrom,
        readAllAt: answer.kind === 'all' ? at : (before?.readAllAt ?? at),
        triedAt: at,
        nextAt: new Date(now.getTime() + Math.min(first + quiet * 10, most) * MINUTE).toISOString(),
        failures: 0,
        reading: false,
        quiet,
        announced: false,
      });
      if (before?.announced) await worksAgain(ref, connection.id);
      if (changed) await commit(ref.familyId, nothing, (work) => void work.emit('ExternalCalendarSynced', { calendarId: ref.calendarId, ...changes }, ref.calendarId));
      return changed ? 'synced' : 'unchanged';
    }
  };

  /** Erases the copy of a connection that ended, gives the access back and then forgets the token or the link. */
  const forget = async (familyId: string, connectionId: string): Promise<void> => {
    const [connection, credential] = await Promise.all([repo.get(familyId, 'CONNECTION', connectionId), repo.get(familyId, 'CREDENTIAL', connectionId)]);
    if (!connection?.deleted) return;
    for (const { calendarId } of connection.calendars) await copy.forget({ familyId, calendarId });
    // Google takes back every token of the account at once: with another connection still using it, ours is only erased (DEC-1259).
    const shared = connection.accountLabel !== null && (await repo.connections(familyId)).some((c) => c.provider === connection.provider && c.accountLabel === connection.accountLabel);
    if (credential?.cipher && !shared) await sources[connection.provider].revoke(await cipher.decrypt(credential.cipher, cipherContext(familyId, connectionId)));
    await commit(familyId, () => Promise.resolve([connection]), (work) => {
      const stored = work.get('CONNECTION', connectionId);
      if (stored && (stored.calendars.length > 0 || stored.accountLabel !== null)) work.put({ ...stored, accountLabel: null, calendars: [], updatedAt: work.now });
      if (work.get('CREDENTIAL', connectionId)?.cipher) work.put({ kind: 'CREDENTIAL', id: connectionId, cipher: null });
    });
  };

  return {
    synchronize,
    forget,
    /** RF-TAR-AGENDA-006 C02. */
    memberGone: (familyId: string, memberId: string | undefined, reason: DisconnectReason): Promise<void> =>
      commit(familyId, () => repo.connections(familyId), (work, connections) => disconnectAllOf(work, connections, memberId, reason)),
    /** Puts in the queue every calendar whose time has come. */
    sweep: async (): Promise<number> => {
      const due = await copy.due(clock.now());
      const families = Map.groupBy(due, ({ familyId }) => familyId);
      for (const [familyId, refs] of families) await sync.request(familyId, refs.map(({ calendarId }) => calendarId), 'due');
      return due.length;
    },
  };
};

export type CalendarSync = ReturnType<typeof createCalendarSync>;
