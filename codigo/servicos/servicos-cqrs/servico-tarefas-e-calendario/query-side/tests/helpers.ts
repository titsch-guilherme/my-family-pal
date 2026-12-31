import { readFileSync } from 'node:fs';
import type { CloudEvent, ProblemDetails } from '@mfp/contracts';
import type { AnyDoc, CalendarConnection, CalendarEvent, ConnectedCalendar, EventWhen, SyncState, FamilyDirectory, TaskMark, TaskSeries, TaskTemplate } from '@mfp/servico-tarefas-e-calendario-shared';
import { copySk } from '@mfp/servico-tarefas-e-calendario-shared';
import { MemoryExternalCopy } from '@mfp/servico-tarefas-e-calendario-shared/memory';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { expect } from 'vitest';
import { MemoryReadModel, MemoryWriteModelSource } from '../src/adapters/outbound/memory/memory-read-model.ts';
import type { CalendarEntries, EventDetails, FoundEntries } from '../src/application/calendar.ts';
import type { HabitProgress } from '../src/application/habits.ts';
import type { TaskBoard, TaskDetails, TemplateView } from '../src/application/queries.ts';
import type { RewardList, StarsAnswer } from '../src/application/stars.ts';
import type { ConnectionList } from '../src/application/connections.ts';
import type { FoundTasks } from '../src/application/search.ts';
import { buildApp } from '../src/main/app.ts';
import type { Config } from '../src/main/config.ts';
import { createLocalContainer } from '../src/main/local.ts';

/** Wednesday, 23 December 2026: the day of the scenarios. */
export const WED = '2026-12-23';
export const FAMILY = 'FAM1';
const updatedAt = '2026-12-01T00:00:00.000Z';

export const DIRECTORY: FamilyDirectory = {
  familyId: FAMILY,
  members: [
    { memberId: 'guilherme', kind: 'adult', role: 'admin', userId: 'U-guilherme', status: 'active', updatedAt },
    { memberId: 'jessica', kind: 'adult', role: 'member', userId: 'U-jessica', status: 'active', updatedAt },
    { memberId: 'theo', kind: 'dependent', role: null, userId: 'U-theo', status: 'active', updatedAt },
    { memberId: 'maya', kind: 'dependent', role: null, userId: null, status: 'active', updatedAt },
  ],
};

export const testConfig: Config = {
  env: 'test',
  store: 'memory',
  tableName: undefined,
  writeTableName: undefined,
  port: 0,
  version: 'test',
  logLevel: 'silent',
  pseudonymSecret: 'test-secret',
};

const daily = { mode: 'scheduled', frequency: 'daily', interval: 1 } as const;

const seriesOf = (id: string, patch: Partial<TaskSeries>): TaskSeries => ({
  kind: 'TASK',
  id,
  familyId: FAMILY,
  version: 1,
  type: 'chore',
  title: id,
  icon: null,
  description: null,
  assignment: { kind: 'members', memberIds: ['guilherme'] },
  date: WED,
  time: null,
  dayParts: [],
  recurrence: null,
  endsBefore: null,
  follows: null,
  chain: null,
  reminder: false,
  stars: 0,
  durationMinutes: null,
  finished: false,
  deleted: false,
  memberEnds: {},
  exceptions: {},
  createdBy: 'guilherme',
  createdAt: updatedAt,
  updatedBy: 'guilherme',
  updatedAt,
  ...patch,
});

export const chore = (id: string, patch: Partial<TaskSeries> = {}): TaskSeries => seriesOf(id, patch);
export const routine = (id: string, memberIds: string[], dayParts: TaskSeries['dayParts'], patch: Partial<TaskSeries> = {}): TaskSeries =>
  seriesOf(id, { type: 'routine', assignment: { kind: 'members', memberIds }, dayParts, recurrence: daily, date: '2026-12-01', ...patch });

export const done = (key: string, countsFor: string, date = WED, version = 1): TaskMark => ({
  kind: 'MARK',
  id: key,
  familyId: FAMILY,
  version,
  seriesId: key.split('~')[0] as string,
  completion: { countsFor, markedBy: countsFor, completedAt: `${date}T12:00:00Z`, date },
  skip: null,
  claimedBy: null,
  previousLink: null,
  updatedBy: countsFor,
  updatedAt,
});

export const template = (id: string, patch: Partial<TaskTemplate> = {}): TaskTemplate => ({
  kind: 'TEMPLATE', id, familyId: FAMILY, version: 1, type: 'chore', title: id, icon: null, description: null, recurrence: null, dayParts: [], localTime: null, deleted: false,
  createdBy: 'guilherme', createdAt: updatedAt, updatedBy: 'guilherme', updatedAt, ...patch,
});

export const calendarEvent = (id: string, patch: Partial<CalendarEvent> = {}): CalendarEvent => ({
  kind: 'CALEVENT',
  id,
  familyId: FAMILY,
  version: 1,
  title: id,
  when: { allDay: true, startDate: '2026-12-01', endDate: '2026-12-01' },
  memberIds: [],
  location: null,
  notes: null,
  recurrence: null,
  reminders: [],
  timeZone: null,
  exceptions: {},
  deleted: false,
  createdBy: 'guilherme',
  createdAt: updatedAt,
  updatedBy: 'guilherme',
  updatedAt: updatedAt,
  ...patch,
});

/** A connection with its calendars, `calendarId` in the order given. */
export const connection = (id: string, calendars: ReadonlyArray<Partial<ConnectedCalendar>>, patch: Partial<CalendarConnection> = {}): CalendarConnection => ({
  kind: 'CONNECTION',
  id,
  familyId: FAMILY,
  version: 1,
  provider: 'link',
  connectedBy: 'jessica',
  accountLabel: null,
  calendars: calendars.map((calendar, i) => ({ calendarId: `${id}-${i}`, externalId: null, name: `Agenda ${i}`, enabled: true, detail: 'full', ownerMemberId: null, ...calendar }) as ConnectedCalendar),
  deleted: false,
  createdAt: updatedAt,
  updatedAt,
  ...patch,
});

const ajv = new Ajv2020({ strict: false, allErrors: true });
(addFormats as unknown as (a: Ajv2020) => void)(ajv);
const resultOf = (name: string): object => JSON.parse(readFileSync(new URL(`../../../../../contratos/planner/queries/${name}.v1.json`, import.meta.url), 'utf8')).properties.result;
const valid = Object.fromEntries(['GetTaskBoard', 'GetTask', 'SearchTasks', 'ListTaskTemplates', 'GetStars', 'ListRewards', 'GetHabitProgress', 'ListCalendarEntries', 'GetEvent', 'SearchCalendar', 'ListCalendarConnections'].map((name) => [name, ajv.compile(resultOf(name))]));

export type Person = 'guilherme' | 'jessica' | 'theo' | 'outsider';
export interface Reply<R> {
  readonly status: number;
  readonly body: R & ProblemDetails;
  readonly headers: Record<string, unknown>;
}

export const setup = async (...docs: AnyDoc[]) => {
  const read = new MemoryReadModel([DIRECTORY]);
  const source = new MemoryWriteModelSource();
  for (const doc of docs) await read.putIfNewer(doc);
  const copy = new MemoryExternalCopy();
  const container = await createLocalContainer(testConfig, { read, source, copy, clock: { now: () => new Date(`${WED}T15:00:00.000Z`) } });
  const app = buildApp(container);
  /** Every answer is checked against the contract. */
  const ask = async <R>(name: string, person: Person, params: Record<string, string | number>): Promise<Reply<R>> => {
    const query = new URLSearchParams(Object.entries({ familyId: FAMILY, ...(['ListTaskTemplates', 'GetStars', 'ListRewards', 'GetEvent', 'ListCalendarConnections'].includes(name) ? {} : { today: WED }), ...params }).map(([k, v]) => [k, String(v)]));
    const response = await app.inject({ method: 'GET', url: `/api/planner/v1/queries/${name}?${query}`, headers: { 'x-dev-actor': JSON.stringify({ userId: `U-${person}` }) } });
    const body = response.json();
    if (response.statusCode === 200) expect(valid[name]?.(body), JSON.stringify(valid[name]?.errors)).toBe(true);
    return { status: response.statusCode, body, headers: response.headers };
  };
  return {
    app,
    read,
    source,
    container,
    copy,
    /** What the synchronization wrote. */
    copied: async (calendarId: string, title: string, when: EventWhen, recurring = false): Promise<void> => {
      const sk = copySk(when, Buffer.from(title).toString('hex'));
      await copy.write({ familyId: FAMILY, calendarId }, [{ sk, digest: title, event: { title, when, location: 'Sala 3', notes: 'Levar caderno', recurring } as never }], []);
    },
    synced: (calendarId: string, patch: Partial<SyncState> = {}): Promise<void> =>
      copy.putState({ familyId: FAMILY, calendarId }, { calendarId, lastSyncedAt: `${WED}T14:00:00.000Z`, failingSince: null, reauthRequired: false, cursor: {}, madeFrom: '', readAllAt: null, triedAt: updatedAt, nextAt: updatedAt, failures: 0, quiet: 0, announced: false, ...patch }),
    connections: (person: Person) => ask<ConnectionList>('ListCalendarConnections', person, {}),
    board: (person: Person, params: Record<string, string | number> = {}) => ask<TaskBoard>('GetTaskBoard', person, { from: WED, days: 1, ...params }),
    task: (person: Person, seriesId: string, params: Record<string, string | number> = {}) => ask<TaskDetails>('GetTask', person, { seriesId, ...params }),
    templates: (person: Person, params: Record<string, string | number> = {}) => ask<{ templates: ReadonlyArray<TemplateView> }>('ListTaskTemplates', person, params),
    stars: (person: Person, params: Record<string, string | number> = {}) => ask<StarsAnswer>('GetStars', person, params),
    rewards: (person: Person, params: Record<string, string | number> = {}) => ask<RewardList>('ListRewards', person, params),
    habit: (person: Person, seriesId: string, params: Record<string, string | number> = {}) =>
      ask<HabitProgress>('GetHabitProgress', person, { seriesId, memberId: person, month: WED.slice(0, 7), ...params }),
    calendar: (person: Person, from: string, to: string, params: Record<string, string | number> = {}) => ask<CalendarEntries>('ListCalendarEntries', person, { from, to, ...params }),
    calendarEvent: (person: Person, eventId: string, params: Record<string, string | number> = {}) => ask<EventDetails>('GetEvent', person, { eventId, ...params }),
    searchCalendar: (person: Person, text: string, params: Record<string, string | number> = {}) => ask<FoundEntries>('SearchCalendar', person, { text, ...params }),
    search: (person: Person, text: string, params: Record<string, string | number> = {}) => ask<FoundTasks>('SearchTasks', person, { text, ...params }),
  };
};

let sequence = 0;
export const event = (type: string, data: Record<string, unknown>, extra: Partial<CloudEvent> = {}): CloudEvent =>
  ({ specversion: '1.0', id: `E${(sequence += 1)}`, source: 'mfp/test', type, time: `${WED}T12:00:00.000Z`, familyid: FAMILY, correlationid: 'c', traceparent: 't', data, ...extra }) as unknown as CloudEvent;
