import { eventsIn, type CalendarEvent, type EventWhen } from '@mfp/servico-tarefas-e-calendario-shared';
import { describe, expect, it } from 'vitest';
import { FakeDynamo } from '../../shared/tests/fake-dynamo.ts';
import { DynamoTaskRepository } from '../src/adapters/outbound/dynamodb/dynamo-task-repository.ts';
import { FAMILY, setup as base, WED, type Person } from './helpers.ts';

const NY = 'America/New_York';
const timed = (start: string, end?: string) => ({ allDay: false, start, ...(end ? { end } : {}) });
const allDay = (startDate: string, endDate?: string) => ({ allDay: true, startDate, ...(endDate ? { endDate } : {}) });
const tuesdays = { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['TU'], timeZone: NY };
/** "Natação", every Tuesday at 18h in New York, from 29 December to June. */
const swimming = { title: 'Natação', when: timed('2026-12-29T23:00:00Z', '2026-12-30T00:00:00Z'), memberIds: ['maya'], recurrence: { ...tuesdays, until: '2027-06-30' } };

const setup = async () => {
  const t = await base();
  const create = (body: object, person: Person = 'guilherme') => t.send<{ eventId: string }>(person, 'CreateEvent', body);
  const get = (id: string) => t.repo.docs.get(`${FAMILY}|CALEVENT|${id}`) as CalendarEvent;
  const change = (eventId: string, scope: string, changes: object, occurrenceDate?: string, extra: object = {}) =>
    t.send<{ eventId: string; newEventId: string | null }>('guilherme', 'UpdateEvent', { eventId, scope, changes, expectedVersion: get(eventId)?.version ?? 1, ...(occurrenceDate ? { occurrenceDate } : {}), ...extra });
  const remove = (eventId: string, scope: string, occurrenceDate?: string) => t.send('guilherme', 'DeleteEvent', { eventId, scope, ...(occurrenceDate ? { occurrenceDate } : {}) });
  /** `date title start` of what the family sees in a period. */
  const list = async (from: string, to: string) =>
    (await t.repo.events(FAMILY, from, to))
      .flatMap((e) => eventsIn(e, from, to))
      .map((o) => `${startOf(o.when)} ${o.title}`)
      .sort();
  return { ...t, create, get, change, remove, list, id: async (body: object) => (await create(body)).body.result.eventId };
};
const startOf = (when: EventWhen) => (when.allDay ? when.startDate : when.start.slice(0, 16));
const problem = (reply: { status: number; body: { code?: string; errors?: ReadonlyArray<{ pointer: string }> } }) => [reply.status, reply.body.code, reply.body.errors?.[0]?.pointer];

describe('RF-TAR-CALENDARIO-002 Criar um evento', () => {
  it('[RF-TAR-CALENDARIO-002] C01 Evento com hora', async () => {
    const t = await setup();
    const reply = await t.create({ title: 'Consulta da Maya', when: timed('2026-12-29T15:00:00Z', '2026-12-29T16:00:00Z'), memberIds: ['maya', 'jessica'], timeZone: NY }, 'jessica');
    const { eventId } = reply.body.result;
    expect(reply.body.versions).toEqual([{ aggregateId: `calevent/${eventId}`, version: 1 }]);
    expect(t.get(eventId)).toMatchObject({ title: 'Consulta da Maya', memberIds: ['maya', 'jessica'], when: { start: '2026-12-29T15:00:00Z', end: '2026-12-29T16:00:00Z' }, reminders: ['30min'], createdBy: 'jessica' });
    // Ids only: the title stays out of the event (RNF-PRIV-019).
    expect(t.events('CalendarEventCreated').map((e) => e.data)).toEqual([{ eventId, memberIds: ['maya', 'jessica'] }]);
  });

  it('[RF-TAR-CALENDARIO-002] C02 Dia inteiro', async () => {
    const t = await setup();
    const id = await t.id({ title: 'Aniversário da Natália', when: allDay('2026-12-30'), timeZone: NY });
    expect(t.get(id)).toMatchObject({ when: { allDay: true, startDate: '2026-12-30', endDate: '2026-12-30' }, memberIds: [], reminders: ['dayBeforeAt9'], timeZone: NY });
    expect(problem(await t.create({ title: 'X', when: allDay('2026-12-30') }))).toEqual([400, 'validation-failed', '/timeZone']);
    expect((await t.create({ title: 'X', when: allDay('2026-12-30'), reminders: [] })).status).toBe(200);
    expect(problem(await t.create({ title: 'X', when: allDay('2026-12-30'), reminders: ['1hour'], timeZone: NY }))).toEqual([400, 'validation-failed', '/reminders']);
  });

  it('[RF-TAR-CALENDARIO-002] C03 Repetição', async () => {
    const t = await setup();
    const id = await t.id(swimming);
    expect(await t.list('2027-01-01', '2027-01-20')).toEqual(['2027-01-05T23:00 Natação', '2027-01-12T23:00 Natação', '2027-01-19T23:00 Natação']);
    // Daylight saving: still 18h in New York. The last one is on 29 June.
    expect(await t.list('2027-06-25', '2027-08-01')).toEqual(['2027-06-29T22:00 Natação']);
    expect(t.get(id).timeZone).toBe(NY);
    // Created on a Wednesday for every Tuesday: it starts on the first Tuesday.
    const other = await t.id({ ...swimming, when: timed(`${WED}T23:00:00Z`) });
    expect(t.get(other).when).toMatchObject({ start: '2026-12-29T23:00:00Z' });
    const bad = (recurrence: object, when: object = swimming.when) => t.create({ ...swimming, when, recurrence, reminders: [] }).then(problem);
    expect(await bad({ ...tuesdays, timeZone: undefined })).toEqual([400, 'validation-failed', '/recurrence/timeZone']);
    expect(await bad(tuesdays, allDay('2026-12-29'))).toEqual([400, 'validation-failed', '/recurrence/timeZone']);
    expect(await bad({ ...tuesdays, timeZone: 'Marte/Base' })).toEqual([400, 'validation-failed', '/recurrence/timeZone']);
    expect(await bad({ ...tuesdays, until: '2026-12-01' })).toEqual([422, 'recurrence-without-dates', '/recurrence/until']);
    expect(await bad({ ...tuesdays, timeZone: undefined }, allDay('2026-01-01', '2027-06-01'))).toEqual([422, 'event-too-long', '/when']);
  });

  it('[RF-TAR-CALENDARIO-002] C04 Fim antes do início', async () => {
    const t = await setup();
    expect(problem(await t.create({ title: 'X', when: timed('2026-12-29T15:00:00Z', '2026-12-29T14:00:00Z') }))).toEqual([422, 'event-ends-before-start', '/when/end']);
    expect(problem(await t.create({ title: 'X', when: allDay('2026-12-29', '2026-12-28'), reminders: [] }))).toEqual([422, 'event-ends-before-start', '/when/endDate']);
    expect((await t.create({ title: 'X', when: allDay('2026-02-30'), reminders: [] })).status).toBe(400);
    expect(t.repo.docs.size).toBe(0);
  });

  it('[RF-TAR-CALENDARIO-002] C05 Conflito de horário: it is saved all the same', async () => {
    const t = await setup();
    await t.create({ title: 'Consulta', when: timed('2026-12-29T15:00:00Z', '2026-12-29T16:00:00Z'), memberIds: ['jessica'] });
    expect((await t.create({ title: 'Reunião', when: timed('2026-12-29T15:30:00Z'), memberIds: ['jessica'] })).status).toBe(200);
    expect(await t.list('2026-12-29', '2026-12-29')).toEqual(['2026-12-29T15:00 Consulta', '2026-12-29T15:30 Reunião']);
  });

  it('only an adult, and only for members of the family', async () => {
    const t = await setup();
    const event = { title: 'X', when: timed('2026-12-29T15:00:00Z') };
    expect((await t.create(event, 'theo')).body).toMatchObject({ status: 403, code: 'adult-required' });
    expect((await t.create(event, 'outsider')).status).toBe(403);
    expect((await t.create({ ...event, memberIds: ['ninguem'] })).body).toMatchObject({ status: 404, code: 'member-not-found' });
  });
});

describe('RF-TAR-CALENDARIO-003 Editar e excluir um evento', () => {
  const JANUARY = ['2027-01-01', '2027-01-20'] as const;

  it('[RF-TAR-CALENDARIO-003] C01 Mudar só uma vez', async () => {
    const t = await setup();
    const id = await t.id(swimming);
    const reply = await t.change(id, 'this', { when: timed('2027-01-06T00:30:00Z', '2027-01-06T01:30:00Z') }, '2027-01-05');
    expect(reply.body.result).toEqual({ eventId: id, newEventId: null });
    expect(await t.list(...JANUARY)).toEqual(['2027-01-06T00:30 Natação', '2027-01-12T23:00 Natação', '2027-01-19T23:00 Natação']);
    // What was not changed only this time follows the event.
    await t.change(id, 'all', { title: 'Natação da Maya' });
    expect(await t.list(...JANUARY)).toEqual(['2027-01-06T00:30 Natação da Maya', '2027-01-12T23:00 Natação da Maya', '2027-01-19T23:00 Natação da Maya']);
    expect(t.events('CalendarEventUpdated').map((e) => e.data)).toEqual([{ eventId: id, scope: 'this' }, { eventId: id, scope: 'all' }]);
    expect((await t.change(id, 'this', { title: 'X' }, '2027-01-06')).body).toMatchObject({ status: 404, code: 'occurrence-not-found' });
    expect((await t.change(id, 'this', { title: 'X' })).status).toBe(400);
    expect((await t.change(id, 'this', { recurrence: null }, '2027-01-05')).status).toBe(400);
  });

  it('[RF-TAR-CALENDARIO-003] C02 Excluir os próximos', async () => {
    const t = await setup();
    const id = await t.id(swimming);
    await t.remove(id, 'thisAndFollowing', '2027-01-12');
    expect(await t.list('2026-12-20', '2027-01-30')).toEqual(['2026-12-29T23:00 Natação', '2027-01-05T23:00 Natação']);
    await t.remove(id, 'this', '2026-12-29');
    expect(await t.list('2026-12-20', '2027-01-30')).toEqual(['2027-01-05T23:00 Natação']);
    await t.remove(id, 'all');
    expect(t.get(id)).toMatchObject({ title: '-', memberIds: [], deleted: true });
    expect((await t.remove(id, 'all')).body).toMatchObject({ status: 404, code: 'event-not-found' });
    expect(t.events('CalendarEventDeleted').map((e) => (e.data as { scope: string }).scope)).toEqual(['thisAndFollowing', 'this', 'all']);
  });

  it('this and the next ones: the days before stay as they were', async () => {
    const t = await setup();
    const id = await t.id(swimming);
    await t.remove(id, 'this', '2027-01-19');
    await t.change(id, 'this', { location: 'Clube' }, '2027-01-26');
    const { newEventId } = (await t.change(id, 'thisAndFollowing', { title: 'Judô', when: timed('2027-01-13T22:00:00Z') }, '2027-01-12')).body.result;
    // From Tuesday to Wednesday: every one of the next days goes along, also the deleted one and the last day.
    expect(await t.list('2027-01-01', '2027-02-04')).toEqual(['2027-01-05T23:00 Natação', '2027-01-13T22:00 Judô', '2027-01-27T22:00 Judô', '2027-02-03T22:00 Judô']);
    const next = t.get(newEventId as string);
    expect(next.recurrence).toMatchObject({ weekdays: ['WE'], until: '2027-07-01' });
    expect(next.exceptions).toEqual({ '2027-01-20': { deleted: true }, '2027-01-27': { location: 'Clube' } });
    expect(next.createdBy).toBe('guilherme');
    expect(t.events('CalendarEventCreated').at(-1)?.data).toEqual({ eventId: newEventId, memberIds: ['maya'] });
    // From the first one on it is the same as all of them.
    expect((await t.change(id, 'thisAndFollowing', { title: 'Nado' }, '2026-12-29')).body.result.newEventId).toBeNull();
  });

  it('all of them, from the day that was opened', async () => {
    const t = await setup();
    const id = await t.id(swimming);
    await t.change(id, 'all', { when: timed('2027-01-14T21:00:00Z', '2027-01-14T22:00:00Z') }, '2027-01-12');
    expect(await t.list('2026-12-20', '2027-01-15')).toEqual(['2026-12-31T21:00 Natação', '2027-01-07T21:00 Natação', '2027-01-14T21:00 Natação']);
    // To the whole day: the zone leaves the rule, and the reminder is the one of an all-day event.
    await t.change(id, 'all', { when: allDay('2026-12-31') });
    expect(t.get(id)).toMatchObject({ reminders: ['dayBeforeAt9'], timeZone: NY, recurrence: { weekdays: ['TH'] } });
    expect(t.get(id).recurrence).not.toHaveProperty('timeZone');
    // And back, with the zone that was kept.
    await t.change(id, 'all', { when: timed('2027-01-07T21:00:00Z') }, '2027-01-07');
    expect(t.get(id)).toMatchObject({ reminders: ['30min'], recurrence: { timeZone: NY }, when: { start: '2026-12-31T21:00:00Z', end: null } });
    // Without repeating, it stays on the day that was opened.
    await t.change(id, 'all', { recurrence: null }, '2027-01-14');
    expect(t.get(id)).toMatchObject({ recurrence: null, exceptions: {}, when: { start: '2027-01-14T21:00:00Z' } });
  });

  it('an event that does not repeat, and one that starts to', async () => {
    const t = await setup();
    const id = await t.id({ title: 'Consulta', when: timed('2027-01-05T15:00:00Z', '2027-01-05T16:00:00Z'), location: 'Clínica', notes: 'Exames' });
    await t.change(id, 'all', { location: null, notes: '', when: timed('2027-01-06T15:00:00Z') });
    expect(t.get(id)).toMatchObject({ location: null, notes: null, when: { start: '2027-01-06T15:00:00Z', end: null } });
    expect((await t.change(id, 'all', { recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, monthDay: 6, timeZone: NY } })).status).toBe(200);
    expect(await t.list('2027-02-01', '2027-02-28')).toEqual(['2027-02-06T15:00 Consulta']);
    await t.change(id, 'all', { when: timed('2027-02-08T15:00:00Z') }, '2027-02-06');
    expect(await t.list('2027-01-01', '2027-03-31')).toEqual(['2027-01-08T15:00 Consulta', '2027-02-08T15:00 Consulta', '2027-03-08T15:00 Consulta']);
  });

  it('a monthly event that goes to another day: the first one and the deleted ones go along, in short months too', async () => {
    const t = await setup();
    const monthly = (day: string) => ({ title: 'Mesada', when: allDay(day), reminders: [], recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, monthDay: Number(day.slice(8)) } });
    const starts = async () => (await t.list('2027-01-01', '2027-05-31')).map((line) => line.slice(0, 10));
    const id = await t.id(monthly('2027-01-28'));
    await t.remove(id, 'this', '2027-02-28');
    await t.change(id, 'all', { when: allDay('2027-01-31') }, '2027-01-28');
    expect(await starts()).toEqual(['2027-01-31', '2027-03-31', '2027-04-30', '2027-05-31']);
    // Opened on the 30th of April, which is the "31st" of that month: January stays.
    await t.change(id, 'all', { when: allDay('2027-04-29') }, '2027-04-30');
    expect(await starts()).toEqual(['2027-01-29', '2027-03-29', '2027-04-29', '2027-05-29']);
    // To the month before.
    const other = await setup();
    const first = await other.id(monthly('2027-02-01'));
    await other.change(first, 'all', { when: allDay('2027-02-28') }, '2027-03-01');
    expect((await other.list('2027-01-01', '2027-03-31')).map((line) => line.slice(0, 10))).toEqual(['2027-01-28', '2027-02-28', '2027-03-28']);
  });

  it('[RF-TAR-CALENDARIO-002] C06 a monthly event on the last Tuesday that goes to another day is said by the week of that day', async () => {
    const t = await setup();
    const starts = async () => (await t.list('2027-01-01', '2027-05-31')).map((line) => line.slice(0, 10));
    const recurrence = { mode: 'scheduled', frequency: 'monthly', interval: 1, week: 'last', weekday: 'TU' };
    const id = await t.id({ title: 'Reunião', when: allDay('2027-01-26'), reminders: [], recurrence });
    expect(await starts()).toEqual(['2027-01-26', '2027-02-23', '2027-03-30', '2027-04-27', '2027-05-25']);
    await t.remove(id, 'this', '2027-04-27');
    // From the last Tuesday of March to its second Wednesday: every month goes along, and April stays deleted.
    await t.change(id, 'all', { when: allDay('2027-03-10') }, '2027-03-30');
    expect(t.get(id).recurrence).toMatchObject({ week: 'second', weekday: 'WE' });
    expect(await starts()).toEqual(['2027-01-13', '2027-02-10', '2027-03-10', '2027-05-12']);
  });

  it('refuses an old version and too many changes to one day only', async () => {
    const t = await setup();
    const id = await t.id({ ...swimming, recurrence: { mode: 'scheduled', frequency: 'daily', interval: 1, timeZone: NY } });
    await t.change(id, 'all', { title: 'A' });
    expect((await t.change(id, 'all', { title: 'B' }, undefined, { expectedVersion: 1 })).body).toMatchObject({ status: 409, code: 'version-conflict' });
    const full = Object.fromEntries(Array.from({ length: 300 }, (_, i) => [`x${i}`, { deleted: true as const }]));
    t.repo.docs.set(`${FAMILY}|CALEVENT|${id}`, { ...t.get(id), exceptions: full });
    expect((await t.remove(id, 'this', '2027-01-05')).body).toMatchObject({ status: 422, code: 'too-many-exceptions' });
  });

  it('[RF-TAR-CALENDARIO-007] C02 Só leitura: a dependent does not create, edit or delete', async () => {
    const t = await setup();
    const id = await t.id({ ...swimming, memberIds: ['theo'] });
    const refused = { status: 403, code: 'adult-required' };
    expect((await t.create(swimming, 'theo')).body).toMatchObject(refused);
    expect((await t.send('theo', 'UpdateEvent', { eventId: id, scope: 'all', changes: { title: 'X' }, expectedVersion: 1 })).body).toMatchObject(refused);
    expect((await t.send('theo', 'DeleteEvent', { eventId: id, scope: 'all' })).body).toMatchObject(refused);
    expect(t.get(id).version).toBe(1);
  });

  it('in DynamoDB, the copy of the event moves with it', async () => {
    const t = await setup();
    const db = new FakeDynamo();
    const repo = new DynamoTaskRepository(db, 'write');
    const commit = async (before: CalendarEvent | undefined, doc: CalendarEvent, key: string) =>
      repo.commit({ familyId: FAMILY, change: { puts: [{ doc, before }], unchanged: [], events: [] }, meta: { correlationId: 'c', traceparent: 't', causationId: 'k', actorType: 'user' }, idempotency: { userId: 'U', key, route: 'r', requestHash: 'h', status: 200, body: {}, expiresAt: 9_999_999_999 } as never });
    const first = t.get(await t.id({ title: 'X', when: timed('2026-12-29T15:00:00Z') }));
    await commit(undefined, first, 'a');
    const next: CalendarEvent = { ...first, version: 2, when: { allDay: true, startDate: '2027-01-01', endDate: '2027-01-31' } };
    await commit(first, next, 'b');
    expect(db.sortKeys('write').filter((sk) => !sk.startsWith('IDEMP'))).toEqual([`CALEVENT#${first.id}`, `LASTS#2027-01-31#${first.id}`]);
    expect(await repo.events(FAMILY, '2027-01-15', '2027-01-15')).toEqual([next]);
  });
});
