import { describe, expect, it } from 'vitest';
import { addDays, copySks, Cycles, eventOn, eventRanges, eventsIn, lastDayOf, walk, type EventWhen } from '../src/index.ts';
import { calendarEvent } from './helpers.ts';

const timed = (start: string, end: string | null = null): EventWhen => ({ allDay: false, start, end });
const allDay = (startDate: string, endDate = startDate): EventWhen => ({ allDay: true, startDate, endDate });
const NY = 'America/New_York';
const daily = { mode: 'scheduled', frequency: 'daily', interval: 1 } as const;

describe('occurrences of an event', () => {
  it('an event with a time comes with a day to spare; an all-day one does not', () => {
    const at = (when: EventWhen, from: string, to: string) => eventsIn(calendarEvent({ when }), from, to).length;
    const night = timed('2026-12-24T01:00:00Z', '2026-12-24T03:00:00Z');
    expect([at(night, '2026-12-23', '2026-12-23'), at(night, '2026-12-25', '2026-12-25'), at(night, '2026-12-26', '2026-12-26')]).toEqual([1, 1, 0]);
    expect([at(allDay('2026-12-24'), '2026-12-24', '2026-12-24'), at(allDay('2026-12-24'), '2026-12-25', '2026-12-25')]).toEqual([1, 0]);
  });

  it('keeps the wall clock across daylight saving, start and end', () => {
    const event = calendarEvent({ when: timed('2026-10-27T22:00:00Z', '2026-10-27T23:00:00Z'), recurrence: { ...daily, frequency: 'weekly', weekdays: ['TU'], timeZone: NY } });
    // 18h in New York is 22h UTC in October and 23h UTC from November on.
    expect(eventOn(event, '2026-11-03')?.when).toEqual(timed('2026-11-03T23:00:00Z', '2026-11-04T00:00:00Z'));
    expect(eventOn(event, '2026-11-04')).toBeUndefined();
  });

  it('never ends before it starts, on the night that skips an hour', () => {
    const event = calendarEvent({ when: timed('2027-03-07T06:50:00Z', '2027-03-07T07:10:00Z'), recurrence: { ...daily, timeZone: NY } });
    expect(eventOn(event, '2027-03-14')?.when).toEqual(timed('2027-03-14T06:50:00Z', '2027-03-14T07:10:00Z'));
    expect(eventOn(event, '2027-03-15')?.when).toEqual(timed('2027-03-15T05:50:00Z', '2027-03-15T06:10:00Z'));
  });

  it('a repetition at the end of the calendar does not lock the period of today', () => {
    const event = calendarEvent({ when: allDay('9999-12-30'), recurrence: { ...daily, interval: 30 } });
    expect(eventsIn(event, '2026-12-01', '2026-12-31')).toEqual([]);
    expect(eventOn(event, '9999-12-30')).toBeDefined();
  });

  it('one that started before the period is still there, also when it repeats', () => {
    const trip = calendarEvent({ when: allDay('2026-12-01', '2026-12-05'), recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, monthDay: 1 } });
    expect(eventsIn(trip, '2027-01-04', '2027-01-10').map((o) => o.date)).toEqual(['2027-01-01']);
    expect(eventsIn(trip, '2027-01-06', '2027-01-10')).toEqual([]);
  });

  it('a day moved into the period from another one comes along, and a deleted one does not', () => {
    const event = calendarEvent({
      when: allDay('2026-12-01'),
      recurrence: { ...daily, interval: 10 },
      exceptions: { '2026-12-01': { deleted: true }, '2026-12-11': { when: allDay('2027-02-05') }, '2026-12-12': { when: allDay('2027-02-06') } },
    });
    expect(eventsIn(event, '2026-12-01', '2026-12-31').map((o) => o.date)).toEqual(['2026-12-21', '2026-12-31']);
    expect(eventsIn(event, '2027-02-04', '2027-02-08').map((o) => o.date)).toEqual(['2026-12-11']);
    expect([...walk(event, '2026-12-25', -1)].map((o) => o.date)).toEqual(['2026-12-21', '2026-12-11']);
  });

  it('every occurrence is inside the ranges that the tables are read with', () => {
    const events = [
      calendarEvent({ when: timed('2026-12-10T10:00:00Z', '2026-12-11T10:00:00Z') }),
      calendarEvent({ when: allDay('2026-12-01', '2026-12-07') }),
      calendarEvent({ when: allDay('2026-12-01', '2027-01-20') }),
      calendarEvent({ when: allDay('2026-12-01'), recurrence: daily }),
      calendarEvent({ when: allDay('2026-12-01', '2026-12-03'), recurrence: { ...daily, until: '2026-12-20' }, exceptions: { '2026-12-05': { when: allDay('2027-02-01') } } }),
    ];
    for (const event of events) {
      const [sk = ''] = copySks(event);
      for (let day = '2026-11-20'; day < '2027-02-10'; day = addDays(day, 1)) {
        if (eventsIn(event, day, day).length > 0) expect(eventRanges(day, day).some(([low, high]) => sk >= low && sk <= high), `${sk} on ${day}`).toBe(true);
      }
    }
    expect(copySks(calendarEvent({ deleted: true }))).toEqual([]);
    expect(lastDayOf(calendarEvent({ when: allDay('2026-12-01'), recurrence: daily }))).toBe('9999-12-31');
  });

  it('a birthday that repeats since 1950 is still found', () => {
    const cycles = new Cycles({ mode: 'scheduled', frequency: 'yearly', interval: 1 }, '1950-05-05');
    expect(cycles.from('2026-12-24')).toEqual({ index: 77, date: '2027-05-05' });
    expect(cycles.upTo('2026-12-24')).toEqual({ index: 76, date: '2026-05-05' });
    expect(new Cycles({ mode: 'scheduled', frequency: 'yearly', interval: 5 }, '2016-01-01').from('2028-01-01')?.date).toBe('2031-01-01');
  });
});
