import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { afterEach, describe, expect, it } from 'vitest';
import { createHttpCalendarGateway } from '../src/adapters/outbound/http-calendar-gateway.ts';
import { daysOf, isOver, type CalendarItem } from '../src/domain/calendar.ts';
import { instantOf, timeOf } from '../src/domain/dates.ts';
import { EVERYTHING, filtered } from '../src/domain/filter.ts';

const zone = process.env.TZ;
afterEach(() => {
  if (zone === undefined) delete process.env.TZ;
  else process.env.TZ = zone;
});

const item = (id: string, changes: Partial<CalendarItem> = {}): CalendarItem => ({
  kind: 'event',
  id,
  occurrenceDate: null,
  title: id,
  when: { allDay: true, startDate: '2026-12-08', endDate: '2026-12-08' },
  memberIds: [],
  location: null,
  ...changes,
});
const ids = (items: ReadonlyArray<CalendarItem>) => items.map(({ id }) => id);

describe('rules of the calendar', () => {
  it('[RF-TAR-CALENDARIO-001] C04 what ended is over; what has no end is over when it starts; the whole day, only on the next one', () => {
    const at = (time: string, day = '2026-12-08') => new Date(instantOf(day, time));
    const ended = item('a', { when: { allDay: false, start: instantOf('2026-12-08', '09:30'), end: instantOf('2026-12-08', '10:30') } });
    expect([isOver(ended, at('10:29')), isOver(ended, at('11:00'))]).toEqual([false, true]);
    const open = item('b', { when: { allDay: false, start: instantOf('2026-12-08', '10:30'), end: null } });
    expect([isOver(open, at('10:29')), isOver(open, at('10:30'))]).toEqual([false, true]);
    expect([isOver(item('c'), at('23:59')), isOver(item('c'), at('00:00', '2026-12-09'))]).toEqual([false, true]);
  });

  it('[RF-TAR-CALENDARIO-001] C06 the same instant has the hour and the day of each device; the whole day never moves', () => {
    // 10:00 and 23:00 in New York.
    const [morning, night] = ['2026-12-08T15:00:00.000Z', '2026-12-09T04:00:00.000Z'] as const;
    const seenIn = (tz: string) => {
      process.env.TZ = tz;
      return [timeOf(morning), daysOf({ allDay: false, start: night, end: null })[0], daysOf(item('a').when)[0]];
    };
    expect(seenIn('America/New_York')).toEqual(['10:00', '2026-12-08', '2026-12-08']);
    expect(seenIn('America/Sao_Paulo')).toEqual(['12:00', '2026-12-09', '2026-12-08']);
  });

  it('[RF-TAR-CALENDARIO-004] C01 only Maya on: what she takes part in and what is of the whole family', () => {
    const all = [item('maya', { memberIds: ['maya'] }), item('both', { memberIds: ['lia', 'maya'] }), item('lia', { memberIds: ['lia'] }), item('family')];
    const members = ['lia', 'maya'];
    expect(ids(filtered(all, { ...EVERYTHING, hiddenMemberIds: ['lia'] }, members))).toEqual(['maya', 'both', 'family']);
    expect(filtered(all, { ...EVERYTHING, hiddenMemberIds: members }, members)).toEqual([]);
    expect(filtered(all, EVERYTHING, members)).toEqual(all);
  });

  it('[RF-TAR-CALENDARIO-004] C02 a connected calendar that is off hides only what is of it', () => {
    const all = [item('natal', { kind: 'external', calendarId: 'feriados' }), item('jogo', { kind: 'external', calendarId: 'escola' }), item('ioga')];
    expect(ids(filtered(all, { ...EVERYTHING, hiddenCalendarIds: ['feriados'] }, ['lia']))).toEqual(['jogo', 'ioga']);
  });

  it('[RF-TAR-CALENDARIO-006] C04 the menu that does not answer fails alone: the events are still read', async () => {
    const http: HttpClient = {
      request: async <T>({ path }: HttpRequest) => {
        if (path.includes('GetWeeklyMenu')) throw new Error('no answer');
        return { data: { entries: [{ kind: 'event', eventId: 'e1', occurrenceDate: null, occurrenceKey: null, title: 'Ioga', when: item('a').when, memberIds: [], location: null, calendarId: null }] } } as T;
      },
    };
    const gateway = createHttpCalendarGateway(http);
    const [events, meals] = await Promise.allSettled([
      gateway.listEvents({ familyId: 'f1', from: '2026-12-01', to: '2026-12-31', today: '2026-12-08' }),
      gateway.listMeals({ familyId: 'f1', weekStart: '2026-12-07' }),
    ]);
    expect(events).toMatchObject({ status: 'fulfilled', value: [{ id: 'e1', title: 'Ioga' }] });
    expect(meals.status).toBe('rejected');
  });
});
