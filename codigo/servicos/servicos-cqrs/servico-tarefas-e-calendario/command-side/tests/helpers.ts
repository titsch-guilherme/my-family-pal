import { Headers, type CloudEvent, type ProblemDetails } from '@mfp/contracts';
import { boardOf, loadWindow, type FamilyDirectory, type OccurrenceView } from '@mfp/servico-tarefas-e-calendario-shared';
import { MemoryMemberDirectory, MemoryTaskRepository } from '../src/adapters/outbound/memory/memory-task-repository.ts';
import { buildApp } from '../src/main/app.ts';
import type { Config } from '../src/main/config.ts';
import type { Overrides } from '../src/main/container.ts';
import { createLocalContainer } from '../src/main/local.ts';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';
import { expectAnswerFollowsContract } from './answer-contract.ts';

/** Wednesday, 23 December 2026: the day of the scenarios. */
export const WED = '2026-12-23';
export const FAMILY = 'FAM1';

export const testConfig: Config = {
  env: 'test',
  store: 'memory',
  tableName: undefined,
  port: 0,
  version: 'test',
  logLevel: 'silent',
  pseudonymSecret: 'test-secret',
  readTableName: undefined,
  calendarKeyId: undefined,
  syncQueueUrl: undefined,
  reminderKeyId: undefined,
  reminderQueueUrl: undefined,
  google: undefined,
};

export type Person = 'guilherme' | 'jessica' | 'theo' | 'maya' | 'outsider';

const updatedAt = '2026-12-01T00:00:00.000Z';
/** Two adults, Theo (dependent with an account) and Maya (dependent without one). Synthetic. */
export const DIRECTORY: FamilyDirectory = {
  familyId: FAMILY,
  members: [
    { memberId: 'guilherme', kind: 'adult', role: 'admin', userId: 'U-guilherme', status: 'active', updatedAt },
    { memberId: 'jessica', kind: 'adult', role: 'member', userId: 'U-jessica', status: 'active', updatedAt },
    { memberId: 'theo', kind: 'dependent', role: null, userId: 'U-theo', status: 'active', updatedAt },
    { memberId: 'maya', kind: 'dependent', role: null, userId: null, status: 'active', updatedAt },
  ],
};

export interface Reply<R = Record<string, unknown>> {
  readonly status: number;
  readonly body: { readonly result: R; readonly aggregateId?: string; readonly versions?: ReadonlyArray<{ aggregateId: string; version: number }> } & ProblemDetails;
}

export type Marked = { occurrence: OccurrenceView; alreadyDone: boolean; starsEarned: number; starsReversed: number; dayCompleted: boolean };

export const commandUrl = (name: string) => `/api/${SERVICE_SLUG}/v${API_MAJOR}/commands/${name}`;

/** The command side with a clock the test moves. Every accepted answer is checked against its contract. */
export const setup = async (overrides: Overrides = {}) => {
  let now = new Date(`${WED}T15:00:00.000Z`);
  let keys = 0;
  const repo = new MemoryTaskRepository();
  const members = new MemoryMemberDirectory([DIRECTORY]);
  // The board breaks ties by the series id, and two ULIDs of the same millisecond have no order: here the ids follow creation.
  let created = 0;
  const ids = { next: () => String((created += 1)).padStart(26, '0') };
  const container = await createLocalContainer(testConfig, { repo, directory: members, clock: { now: () => now }, ids, ...overrides });
  const app = buildApp(container);

  const send = async <R = Marked>(person: Person, name: string, body: object, key = `key-${(keys += 1)}-000000`): Promise<Reply<R>> => {
    const response = await app.inject({
      method: 'POST',
      url: commandUrl(name),
      headers: { 'x-dev-actor': JSON.stringify({ userId: `U-${person}` }), [Headers.idempotencyKey]: key },
      payload: { familyId: FAMILY, ...body },
    });
    const reply = { status: response.statusCode, body: response.json() } as Reply<R>;
    if (reply.status === 200) expectAnswerFollowsContract(name, reply.body);
    return reply;
  };

  const today = () => now.toISOString().slice(0, 10);
  /** The day as a member sees it, from what the commands stored. */
  const day = async (date = today(), { as = 'guilherme', on = today() }: { as?: Person; on?: string } = {}) => {
    const directory = (await members.get(FAMILY)) as FamilyDirectory;
    const actor = directory.members.find((m) => m.memberId === as);
    if (!actor) throw new Error(`unknown member ${as}`);
    const [shown] = boardOf(await loadWindow(repo, directory, { from: date, to: date, today: on }), actor);
    if (!shown) throw new Error('no day');
    const of = (memberId: string) => shown.members.find((m) => m.memberId === memberId);
    return {
      open: shown.open,
      members: shown.members.map((m) => m.memberId),
      of: (memberId: string) => of(memberId)?.occurrences ?? [],
      progress: (memberId: string) => of(memberId)?.progress,
      /** `title: state` of a member's group, in order. */
      list: (memberId: string) => (of(memberId)?.occurrences ?? []).map((o) => `${o.title}: ${o.state}`),
    };
  };

  return {
    app,
    repo,
    calendars: container.calendars,
    members,
    send,
    day,
    /** Moves the clock to a date (15:00 UTC). */
    goTo: (date: string) => void (now = new Date(`${date}T15:00:00.000Z`)),
    after: ({ minutes }: { readonly minutes: number }) => void (now = new Date(now.getTime() + minutes * 60_000)),
    now: () => now,
    today,
    events: (name: string): CloudEvent[] => repo.outbox.filter((e) => e.type === `mfp.planner.${name}.v1`),
    routine: async (person: Person, body: object) =>
      (await send<{ seriesId: string }>(person, 'CreateRoutine', { memberIds: ['guilherme'], recurrence: { mode: 'scheduled', frequency: 'daily', interval: 1 }, dayParts: ['morning'], startDate: today(), ...body })).body.result.seriesId,
    chore: async (person: Person, body: object) =>
      (await send<{ seriesId: string }>(person, 'CreateChore', { assignment: { kind: 'members', memberIds: ['guilherme'] }, ...body })).body.result.seriesId,
    /** Edits a series as the app does: with the version it read. */
    update: (person: Person, seriesId: string, changes: object, body: object = {}) =>
      send<{ seriesId: string; newSeriesId: string | null }>(person, 'UpdateTask', {
        seriesId, scope: 'thisAndFollowing', changes, today: today(), expectedVersion: repo.docs.get(`${FAMILY}|TASK|${seriesId}`)?.version ?? 1, ...body,
      }),
    remove: (person: Person, seriesId: string, scope: string, occurrenceKey?: string) => send(person, 'DeleteTask', { seriesId, scope, today: today(), ...(occurrenceKey ? { occurrenceKey } : {}) }),
    mark: (person: Person, occurrenceKey: string, body: object = {}) => send(person, 'CompleteTaskOccurrence', { occurrenceKey, date: today(), today: today(), ...body }),
    act: (person: Person, name: 'Reopen' | 'Skip' | 'Unskip' | 'Claim', occurrenceKey: string, body: object = {}) =>
      send(person, `${name}TaskOccurrence`, { occurrenceKey, today: today(), ...body }),
  };
};

export const weekly = (...weekdays: string[]) => ({ mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays });
export const daily = { mode: 'scheduled', frequency: 'daily', interval: 1 };
export const members = (...memberIds: string[]) => ({ kind: 'members', memberIds });
