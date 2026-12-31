import type { EventWhen } from '@mfp/servico-tarefas-e-calendario-shared';
import { describe, expect, it } from 'vitest';
import { FakeDynamo } from '../../shared/tests/fake-dynamo.ts';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { calendarEvent, chore, done, event, FAMILY, routine, setup, WED } from './helpers.ts';

const timed = (start: string, end: string | null = null): EventWhen => ({ allDay: false, start, end });
const allDay = (startDate: string, endDate = startDate): EventWhen => ({ allDay: true, startDate, endDate });
const tuesdays = { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['TU'], timeZone: 'America/New_York' } as const;
const swimming = calendarEvent('natacao', { title: 'Natação', when: timed('2026-12-01T23:00:00Z', '2026-12-02T00:00:00Z'), recurrence: tuesdays, memberIds: ['maya'] });

describe('RF-TAR-CALENDARIO-001 Ver o calendário da família', () => {
  it('[RF-TAR-CALENDARIO-001] C01 Mês: the whole month in one answer, in order', async () => {
    const t = await setup(
      swimming,
      calendarEvent('ceia', { title: 'Ceia', when: timed('2026-12-24T23:00:00Z') }),
      calendarEvent('natal', { title: 'Natal', when: allDay('2026-12-25') }),
      calendarEvent('almoco', { title: 'Almoço', when: timed('2026-12-25T17:00:00Z') }),
      calendarEvent('fevereiro', { when: allDay('2027-02-01') }),
    );
    const { body } = await t.calendar('guilherme', '2026-11-30', '2027-01-03');
    expect(body.entries.map((e) => [e.title, e.occurrenceDate])).toEqual([
      ['Natação', '2026-12-01'],
      ['Natação', '2026-12-08'],
      ['Natação', '2026-12-15'],
      ['Natação', '2026-12-22'],
      ['Ceia', null],
      ['Natal', null],
      ['Almoço', null],
      ['Natação', '2026-12-29'],
    ]);
    expect(body.problems).toEqual([]);
    expect((await t.calendar('guilherme', '2026-12-01', '2027-01-12')).body).toMatchObject({ status: 422, code: 'period-out-of-range' });
    expect((await t.calendar('guilherme', '2026-12-02', '2026-12-01')).status).toBe(422);
  });

  it('[RF-TAR-CALENDARIO-001] C02 Semana: start, end and who takes part', async () => {
    const t = await setup(swimming);
    const [entry] = (await t.calendar('jessica', '2026-12-21', '2026-12-27')).body.entries;
    expect(entry).toEqual({
      kind: 'event', eventId: 'natacao', occurrenceDate: '2026-12-22', occurrenceKey: null, title: 'Natação', when: timed('2026-12-22T23:00:00Z', '2026-12-23T00:00:00Z'),
      memberIds: ['maya'], location: null, recurring: true, calendarId: null, state: null,
    });
  });

  it('[RF-TAR-CALENDARIO-001] C03 Agenda: the next ones, and the details of one', async () => {
    const t = await setup(swimming, calendarEvent('E1', { title: 'Consulta', notes: 'Levar exames', reminders: ['1hour'], when: timed('2026-12-29T15:00:00Z') }));
    expect((await t.calendar('guilherme', WED, '2027-01-06')).body.entries.map((e) => e.eventId)).toEqual(['natacao', 'E1', 'natacao', 'natacao']);
    expect((await t.calendarEvent('guilherme', 'E1')).body).toMatchObject({ title: 'Consulta', notes: 'Levar exames', reminders: ['1hour'], occurrenceDate: null, canEdit: true, version: 1, calendar: null });
    expect((await t.calendarEvent('guilherme', 'natacao', { occurrenceDate: '2026-12-29' })).body).toMatchObject({ occurrenceDate: '2026-12-29', when: { start: '2026-12-29T23:00:00Z' }, recurrence: tuesdays });
    expect((await t.calendarEvent('guilherme', 'natacao', { occurrenceDate: '2026-12-30' })).body).toMatchObject({ status: 404, code: 'event-not-found' });
    expect((await t.calendarEvent('guilherme', 'outro')).status).toBe(404);
  });

  it('[RF-TAR-CALENDARIO-001] C05 Vários dias: it is in the answer of each one', async () => {
    const t = await setup(calendarEvent('viagem', { when: allDay('2026-12-24', '2026-12-26') }));
    const on = async (day: string) => (await t.calendar('guilherme', day, day)).body.entries.length;
    expect([await on('2026-12-23'), await on('2026-12-24'), await on('2026-12-25'), await on('2026-12-26'), await on('2026-12-27')]).toEqual([0, 1, 1, 1, 0]);
  });
});

describe('RF-TAR-CALENDARIO-005 Buscar no calendário', () => {
  it('[RF-TAR-CALENDARIO-005] C01 Achar: the next ones first, then the past ones, without accents', async () => {
    const t = await setup(
      calendarEvent('p1', { title: 'Consulta antiga', when: allDay('2026-03-01') }),
      calendarEvent('p2', { title: 'Consulta recente', when: allDay('2026-12-20') }),
      calendarEvent('n2', { title: 'CONSULTA da Maya', when: allDay('2027-02-01') }),
      calendarEvent('n1', { title: 'Dentista', notes: 'consúlta de rotina', when: timed('2026-12-23T20:00:00Z') }),
      calendarEvent('longe', { title: 'Consulta', when: allDay('2028-02-01') }),
      swimming,
    );
    expect((await t.searchCalendar('guilherme', 'consulta')).body.entries.map((e) => e.eventId)).toEqual(['n1', 'n2', 'p2', 'p1']);
  });

  it('an event that repeats comes once: its next day, the last one, or the day that has the text', async () => {
    const t = await setup(
      swimming,
      calendarEvent('fim', { title: 'Natação antiga', when: swimming.when, recurrence: { ...tuesdays, until: '2026-12-10' } }),
      calendarEvent('festa', { title: 'Aula', when: allDay('2026-12-01'), recurrence: { mode: 'scheduled', frequency: 'daily', interval: 1 }, exceptions: { '2027-01-10': { title: 'Aula de natação' } } }),
    );
    expect((await t.searchCalendar('guilherme', 'natacao')).body.entries.map((e) => [e.eventId, e.occurrenceDate])).toEqual([['natacao', '2026-12-29'], ['festa', '2027-01-10'], ['fim', '2026-12-08']]);
  });

  it('page by page, across the next and the past ones', async () => {
    const day = (n: number) => `2026-${n > 30 ? '11' : '12'}-${String((n % 30) + 1).padStart(2, '0')}`;
    const t = await setup(...Array.from({ length: 60 }, (_, i) => calendarEvent(`E${String(i).padStart(2, '0')}`, { title: 'Consulta', when: allDay(day(i)) })));
    const first = (await t.searchCalendar('guilherme', 'consulta')).body;
    const second = (await t.searchCalendar('guilherme', 'consulta', { nextToken: first.nextToken as string })).body;
    expect([first.entries.length, second.entries.length, second.nextToken]).toEqual([50, 10, null]);
    expect(new Set([...first.entries, ...second.entries].map((e) => e.eventId)).size).toBe(60);
    expect((await t.searchCalendar('guilherme', 'consulta', { nextToken: 'x' })).status).toBe(400);
  });

  it('[RF-TAR-CALENDARIO-005] C02 Nada encontrado', async () => {
    const t = await setup(swimming);
    expect((await t.searchCalendar('guilherme', 'pescaria')).body).toEqual({ entries: [], nextToken: null });
    expect((await t.searchCalendar('guilherme', ' a ')).status).toBe(400);
  });
});

describe('RF-TAR-CALENDARIO-006 Ver no calendário o que vem de outros módulos', () => {
  const docs = [
    calendarEvent('E1', { title: 'Consulta', when: allDay(WED) }),
    chore('lixo', { title: 'Lixo' }),
    chore('hora', { title: 'Buscar o bolo', time: `${WED}T20:00:00Z`, assignment: { kind: 'members' as const, memberIds: ['theo'] } }),
    chore('livre', { title: 'Regar', assignment: { kind: 'open' as const }, date: '2026-12-25' }),
    chore('sem-data', { date: null }),
    routine('ler', ['guilherme'], ['morning']),
  ];

  it('[RF-TAR-CALENDARIO-006] C01 Camadas desligadas no começo: only the events', async () => {
    const t = await setup(...docs);
    expect((await t.calendar('guilherme', '2026-12-21', '2026-12-27')).body.entries.map((e) => e.kind)).toEqual(['event']);
  });

  it('[RF-TAR-CALENDARIO-006] C02 Ligar tarefas domésticas: the ones with a date, never a routine', async () => {
    const t = await setup(...docs);
    const { entries } = (await t.calendar('guilherme', '2026-12-21', '2026-12-27', { includeChores: 'true' })).body;
    expect(entries.map((e) => [e.kind, e.eventId, e.state, e.memberIds])).toEqual([
      ['event', 'E1', null, []],
      ['chore', 'lixo', 'todo', ['guilherme']],
      ['chore', 'hora', 'todo', ['theo']],
      ['chore', 'livre', 'todo', []],
    ]);
    expect(entries.map((e) => e.when)).toEqual([allDay(WED), allDay(WED), timed(`${WED}T20:00:00Z`), allDay('2026-12-25')]);
    expect(entries[1]?.occurrenceKey).toBe(`lixo~${WED}~guilherme`);
  });

  it('a chore done on another day is on its own date, as done', async () => {
    const key = 'atrasada~2026-12-15~guilherme';
    const t = await setup(chore('atrasada', { date: '2026-12-15', finished: true }), done(key, 'guilherme', '2026-12-18'), chore('pendente', { date: '2026-12-16' }));
    const { entries } = (await t.calendar('guilherme', '2026-12-14', '2026-12-20', { includeChores: 'true' })).body;
    expect(entries.map((e) => [e.eventId, e.state])).toEqual([['atrasada', 'done'], ['pendente', 'pending']]);
  });

  it('[RF-TAR-CALENDARIO-006] C03 Só o que a pessoa já pode ver', async () => {
    const t = await setup(...docs);
    const { entries } = (await t.calendar('theo', '2026-12-21', '2026-12-27', { includeChores: 'true' })).body;
    expect(entries.map((e) => e.eventId)).toEqual(['E1', 'hora', 'livre']);
  });
});

describe('RF-TAR-CALENDARIO-007 O calendário do dependente com conta', () => {
  const docs = [
    calendarEvent('familia', { when: allDay(WED) }),
    calendarEvent('theo', { when: allDay(WED), memberIds: ['theo', 'jessica'] }),
    calendarEvent('adultos', { title: 'Presente do Theo', when: allDay(WED), memberIds: ['guilherme', 'jessica'] }),
  ];

  it('[RF-TAR-CALENDARIO-007] C01 O que ele vê: their own events and the ones of the whole family', async () => {
    const t = await setup(...docs);
    expect((await t.calendar('theo', WED, WED)).body.entries.map((e) => e.eventId)).toEqual(['familia', 'theo']);
  });

  it('[RF-TAR-CALENDARIO-007] C01 the others are not shown, not even in the search', async () => {
    const t = await setup(...docs);
    expect((await t.calendarEvent('theo', 'adultos')).body).toMatchObject({ status: 403, code: 'dependent-own-events-only' });
    expect((await t.searchCalendar('theo', 'presente')).body.entries).toEqual([]);
    expect((await t.calendar('outsider', WED, WED)).status).toBe(403);
  });
});

describe('RF-TAR-CALENDARIO-007 Só leitura', () => {
  it('[RF-TAR-CALENDARIO-007] C02 the details say that they cannot edit', async () => {
    const t = await setup(calendarEvent('E1', { memberIds: ['theo'] }));
    expect([(await t.calendarEvent('theo', 'E1')).body.canEdit, (await t.calendarEvent('jessica', 'E1')).body.canEdit]).toEqual([false, true]);
  });
});

describe('projection of the calendar', () => {
  it('copies the event as it is now, takes a deleted one out, and waits for the version asked', async () => {
    const t = await setup();
    const changed = event('mfp.planner.CalendarEventUpdated.v1', { eventId: 'E1', scope: 'all' });
    t.source.put(calendarEvent('E1', { when: allDay(WED) }));
    expect((await t.calendar('guilherme', WED, WED, { versions: 'calevent/E1:1' })).status).toBe(409);
    expect(await t.container.project(changed)).toBe('applied');
    expect((await t.calendar('guilherme', WED, WED, { versions: 'calevent/E1:1' })).body.entries).toHaveLength(1);
    t.source.put(calendarEvent('E1', { version: 2, deleted: true }));
    expect((await t.calendarEvent('guilherme', 'E1', { minVersion: 2 })).status).toBe(409);
    await t.container.project(changed);
    expect((await t.calendar('guilherme', WED, WED)).body.entries).toEqual([]);
    expect((await t.calendarEvent('guilherme', 'E1', { minVersion: 2 })).status).toBe(404);
  });

  it('in DynamoDB, a period reads only the events that may be in it', async () => {
    const db = new FakeDynamo();
    const read = new DynamoReadModel(db, 'mfp-test-read');
    const put = (id: string, when: EventWhen, patch = {}) => read.putIfNewer(calendarEvent(id, { when, ...patch }));
    await put('velho', allDay('2026-01-10'));
    await put('hoje', allDay(WED));
    await put('mes', allDay('2026-12-01', '2026-12-31'));
    await put('toda-terca', swimming.when, { recurrence: tuesdays });
    await put('acabou', swimming.when, { recurrence: { ...tuesdays, until: '2026-12-08' } });
    expect((await read.events(FAMILY, WED, WED)).map((e) => e.id).sort()).toEqual(['hoje', 'mes', 'toda-terca']);
    await put('hoje', allDay('2027-03-01'), { version: 2 });
    expect((await read.events(FAMILY, WED, WED)).map((e) => e.id).sort()).toEqual(['mes', 'toda-terca']);
  });
});
