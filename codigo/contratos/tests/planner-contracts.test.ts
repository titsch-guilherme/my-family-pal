// Contracts of module 08 (planner and notifications): the rules the schema itself has to impose, on real-looking bodies.
import { readdirSync, readFileSync } from 'node:fs';
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { describe, expect, it } from 'vitest';

type Contract = { title: string; properties: Record<string, object>; 'x-contract': { id: string }; 'x-assistant'?: { exposed: boolean; tool: string | null } };
const load = (path: string) => JSON.parse(readFileSync(new URL(`../${path}.v1.json`, import.meta.url), 'utf8')) as Contract;
const compile = (schema: object) => {
  const ajv = new Ajv2020({ strict: false });
  (addFormats as unknown as (a: Ajv2020) => void)(ajv);
  return ajv.compile(schema);
};
const command = (name: string) => compile(load(`planner/commands/${name}`));
const result = (name: string) => compile(load(`planner/queries/${name}`).properties.result!);

const familyId = 'f1';
const today = '2026-12-08';
const weekly = { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['MO'] };

describe('tasks', () => {
  it('(RF-TAR-ROTINA-001) a routine needs members, a repetition and a part of the day, and has no time or reminder', () => {
    const valid = command('CreateRoutine');
    const body = { familyId, title: 'Fio dental', memberIds: ['m1', 'm2'], recurrence: { mode: 'scheduled', frequency: 'daily', interval: 1 }, dayParts: ['evening'], startDate: today };
    expect(valid(body)).toBe(true);
    for (const missing of ['memberIds', 'recurrence', 'dayParts'] as const) expect(valid({ ...body, [missing]: undefined })).toBe(false);
    expect(valid({ ...body, time: '2026-12-08T21:00:00Z' })).toBe(false);
    expect(valid({ ...body, reminder: true })).toBe(false);
    expect(valid({ ...body, recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, monthDay: 1 } })).toBe(false);
  });

  it('(RF-TAR-CHORE-001) a monthly repetition has a weekday of a week or a day of the month, never both', () => {
    const monthly = (fields: object) => command('CreateChore')({ familyId, title: 'T', assignment: { kind: 'open' }, date: '2026-12-29', recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, ...fields } });
    expect(monthly({ monthDay: 10 })).toBe(true);
    for (const week of ['first', 'second', 'third', 'secondToLast', 'last']) expect(monthly({ week, weekday: 'TU' })).toBe(true);
    for (const wrong of [{}, { week: 'last' }, { weekday: 'TU' }, { week: 'fourth', weekday: 'TU' }, { week: 'last', weekday: 'TU', monthDay: 10 }]) expect(monthly(wrong)).toBe(false);
  });

  it('(RF-TAR-CHORE-001) a chore can have no date, but a time or a repetition needs one', () => {
    const valid = command('CreateChore');
    const body = { familyId, title: 'Levar o lixo', assignment: { kind: 'open' } };
    expect(valid(body)).toBe(true);
    expect(valid({ ...body, time: '2026-12-08T21:30:00Z' })).toBe(false);
    expect(valid({ ...body, recurrence: weekly })).toBe(false);
    expect(valid({ ...body, date: today, time: '2026-12-08T21:30:00Z', reminder: true, recurrence: { ...weekly, timeZone: 'America/Sao_Paulo' } })).toBe(true);
  });

  it('(RF-TAR-CHORE-004) repeats from completion, right away or after a while', () => {
    const valid = command('CreateChore');
    const body = { familyId, title: 'Trocar o filtro', assignment: { kind: 'members', memberIds: ['m1'] }, date: today };
    expect(valid({ ...body, recurrence: { mode: 'afterCompletion', delay: { unit: 'month', interval: 3 } } })).toBe(true);
    expect(valid({ ...body, recurrence: { mode: 'afterCompletion', delay: null } })).toBe(true);
  });

  it('(RF-TAR-CHORE-007) a rotation needs at least two members', () => {
    const valid = command('CreateChore');
    const body = { familyId, title: 'Lavar a louça' };
    expect(valid({ ...body, assignment: { kind: 'rotation', memberIds: ['m1'] } })).toBe(false);
    expect(valid({ ...body, assignment: { kind: 'rotation', memberIds: ['m1', 'm2'] } })).toBe(true);
  });

  it('(RF-TAR-QUADRO-007) "only this one" names the occurrence and never changes the repetition', () => {
    const valid = command('UpdateTask');
    const body = { familyId, seriesId: 's1', scope: 'this', changes: { date: '2026-12-29' }, today, expectedVersion: 1 };
    expect(valid(body)).toBe(false);
    expect(valid({ ...body, occurrenceKey: 'k1' })).toBe(true);
    expect(valid({ ...body, occurrenceKey: 'k1', changes: { recurrence: weekly } })).toBe(false);
    expect(valid({ ...body, occurrenceKey: 'k1', scope: 'thisAndFollowing', changes: { recurrence: weekly } })).toBe(true);
    expect(valid({ ...body, occurrenceKey: 'k1', changes: {} })).toBe(false);
  });

  it('(RF-TAR-QUADRO-008) deleting everything needs no occurrence; the other scopes do', () => {
    const valid = command('DeleteTask');
    expect(valid({ familyId, seriesId: 's1', scope: 'all', today })).toBe(true);
    expect(valid({ familyId, seriesId: 's1', scope: 'this', today })).toBe(false);
  });

  it('(RF-TAR-MODELO-001) a template comes from a task or from the form, never both', () => {
    const valid = command('SaveTaskTemplate');
    const template = { type: 'chore', title: 'Preparar a mala da escola' };
    expect(valid({ familyId, seriesId: 's1' })).toBe(true);
    expect(valid({ familyId, template })).toBe(true);
    expect(valid({ familyId })).toBe(false);
    expect(valid({ familyId, seriesId: 's1', template })).toBe(false);
  });

  it('(RF-TAR-QUADRO-001) the board brings the occurrences ready to show', () => {
    const occurrence = {
      occurrenceKey: 'k1', seriesId: 's1', type: 'chore', title: 'Levar o carro à revisão', icon: null, state: 'pending', date: '2026-12-07', originalDate: '2026-12-07',
      time: null, dayPart: null, memberId: 'm1', open: false, recurring: false, stars: 0, durationMinutes: null, completion: null, canChange: true,
    };
    const day = { date: today, open: [], members: [{ memberId: 'm1', progress: { done: 0, total: 1 }, occurrences: [occurrence] }] };
    const valid = result('GetTaskBoard');
    expect(valid({ days: [day], openRewardRequests: null })).toBe(true);
    expect(valid({ days: [{ ...day, members: [{ ...day.members[0], occurrences: [{ ...occurrence, state: 'late' }] }] }], openRewardRequests: 0 })).toBe(false);
  });
});

describe('stars and rewards', () => {
  it('(RF-TAR-ESTRELA-006) an adjustment has a reason and is never zero', () => {
    const valid = command('AdjustStars');
    const body = { familyId, memberId: 'm1', amount: -5, reason: 'Correção' };
    expect(valid(body)).toBe(true);
    expect(valid({ ...body, amount: 0 })).toBe(false);
    expect(valid({ ...body, amount: 101 })).toBe(false);
    expect(valid({ ...body, reason: ' ' })).toBe(false);
  });

  it('(RF-TAR-ESTRELA-003) the answer has no field for a position in a ranking', () => {
    const valid = result('GetStars');
    const member = { memberId: 'm1', balance: -2, reserved: 0 };
    expect(valid({ members: [member], history: null, nextToken: null })).toBe(true);
    expect(valid({ members: [{ ...member, position: 1 }], history: null, nextToken: null })).toBe(false);
  });
});

describe('calendar', () => {
  it('(RF-TAR-CALENDARIO-002) an event has a time or is a whole day, not both', () => {
    const valid = command('CreateEvent');
    const timed = { allDay: false, start: '2026-12-29T13:00:00Z', end: '2026-12-29T14:00:00Z' };
    expect(valid({ familyId, title: 'Consulta da Lia', when: timed, memberIds: ['m1'], reminders: ['1hour'] })).toBe(true);
    expect(valid({ familyId, title: 'Viagem à praia', when: { allDay: true, startDate: '2026-12-18', endDate: '2026-12-20' } })).toBe(true);
    expect(valid({ familyId, title: 'Viagem à praia', when: { ...timed, allDay: true } })).toBe(false);
    expect(valid({ familyId, title: 'Consulta da Lia', when: timed, reminders: ['atStart', '10min', '1day'] })).toBe(false);
  });

  it('(RF-TAR-AGENDA-002) only HTTPS or webcal links', () => {
    const valid = command('SubscribeCalendarLink');
    const body = { familyId, name: 'Escola', ownerMemberId: null, detail: 'full' };
    expect(valid({ ...body, url: 'webcal://escola.example/agenda.ics' })).toBe(true);
    expect(valid({ ...body, url: 'https://escola.example/agenda.ics' })).toBe(true);
    expect(valid({ ...body, url: 'http://escola.example/agenda.ics' })).toBe(false);
  });
});

describe('connections and devices', () => {
  it('(RF-TAR-AGENDA-005) a broken connection says which account or link it is', () => {
    const valid = compile(load('planner/events/CalendarConnectionBroken'));
    expect(valid({ calendarId: 'c1', reason: 'notUpdating' })).toBe(true);
    expect(valid({ connectionId: 'c1', reason: 'reauthRequired' })).toBe(true);
    expect(valid({ reason: 'notUpdating' })).toBe(false);
  });

  it('(RF-TAR-LEMBRETE-001) a device sends the same language tags as the member preferences', () => {
    const valid = compile(load('notifications/commands/RegisterDevice'));
    const body = { familyId, deviceId: 'install-1', platform: 'android', pushToken: 't' };
    for (const locale of ['en-US', 'pt-BR']) expect(valid({ ...body, locale })).toBe(true);
    expect(valid({ ...body, locale: 'en' })).toBe(false);
  });
});

describe('privacy', () => {
  const eventsOf = (service: string) => readdirSync(new URL(`../${service}/events/`, import.meta.url)).map((file) => load(`${service}/events/${file.replace('.v1.json', '')}`));

  it('(RNF-PRIV-019) no event carries a title, text, place, link or token in clear', () => {
    for (const event of [...eventsOf('planner'), ...eventsOf('notifications')]) {
      const names = Object.keys(event.properties);
      expect(names.filter((name) => ['title', 'description', 'location', 'notes', 'url', 'reasonText', 'pushToken', 'label', 'name'].includes(name)), event['x-contract'].id).toEqual([]);
    }
  });

  it('(RNF-SEG-021) the connections never bring the link or a token back', () => {
    const text = JSON.stringify(load('planner/queries/ListCalendarConnections').properties.result);
    expect(text).not.toMatch(/"(url|token|accessToken|refreshToken)"/);
  });
});
