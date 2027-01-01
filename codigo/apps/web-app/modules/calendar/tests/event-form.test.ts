import { describe, expect, it } from 'vitest';
import { daysIn, moved } from '../src/domain/calendar.ts';
import { addDays, instantOf } from '../src/domain/dates.ts';
import { changesOf, changesRepetition, emptyForm, endsAfter, formOf, recurrenceOf, validate, withAllDay, withDate, withStart, type EventForm } from '../src/domain/event-form.ts';
import type { EventDetail } from '../src/domain/event.ts';
import { workoutItems } from '../src/domain/layers.ts';
import { isMonthDay, monthWeekOf } from '../src/domain/month-day.ts';

const ZONE = 'America/New_York';
const now = new Date(instantOf('2026-12-08', '09:40'));
const form = (changes: Partial<EventForm> = {}): EventForm => ({ ...emptyForm('2026-12-08', now), title: 'Ioga', ...changes });

describe('form of an event', () => {
  it('starts on the next full hour, even when it is of the next day', () => {
    expect(form()).toMatchObject({ startDate: '2026-12-08', startTime: '10:00', endDate: '2026-12-08', endTime: '11:00' });
    expect(emptyForm('2026-12-08', new Date(instantOf('2026-12-08', '22:10')))).toMatchObject({ startTime: '23:00', endDate: '2026-12-09', endTime: '00:00' });
  });

  it('late at night, only today moves on to the next day', () => {
    const late = new Date(instantOf('2026-12-08', '23:10'));
    expect(emptyForm('2026-12-08', late)).toMatchObject({ startDate: '2026-12-09', startTime: '00:00', endDate: '2026-12-09', weekdays: ['WE'] });
    expect(emptyForm('2026-12-20', late)).toMatchObject({ startDate: '2026-12-20', startTime: '22:00', endDate: '2026-12-20', endTime: '23:00', weekdays: ['SU'] });
  });

  it('[RF-TAR-CALENDARIO-003] an event opened late at night keeps its day', () => {
    const late = new Date(instantOf('2026-12-08', '23:10'));
    const event = { title: 'Ioga', memberIds: [], location: null, notes: null, recurrence: null, reminders: [] } as unknown as EventDetail;
    const timed = formOf({ ...event, when: { allDay: false, start: instantOf('2026-12-08', '14:00'), end: instantOf('2026-12-08', '15:00') } }, late);
    expect(timed).toMatchObject({ startDate: '2026-12-08', startTime: '14:00', endDate: '2026-12-08', endTime: '15:00', weekdays: ['TU'] });
    expect(validate(timed, timed)).toEqual([]);
    expect(formOf({ ...event, when: { allDay: true, startDate: '2026-12-08', endDate: '2026-12-08' } }, late)).toMatchObject({ startDate: '2026-12-08', endDate: '2026-12-08', weekdays: ['TU'] });
  });

  it('until midnight is one day, and the hours come back as they were', () => {
    const before = emptyForm('2026-12-08', new Date(instantOf('2026-12-08', '22:10')));
    const day = { ...before, ...withAllDay(before, true) };
    expect(day).toMatchObject({ allDay: true, startDate: '2026-12-08', endDate: '2026-12-08' });
    expect({ ...day, ...withAllDay(day, false) }).toEqual(before);
  });

  it('[RF-TAR-CALENDARIO-003] the last time of a repetition can be changed; a repetition needs at least one date', () => {
    const last = form({ repeats: true, weekdays: ['TU'], until: '2026-12-08' });
    expect(validate({ ...last, title: 'Natação' }, last)).toEqual([]);
    expect(validate(last)).toEqual(['until']);
    // Fridays, from Tuesday to Thursday.
    const none = form({ repeats: true, weekdays: ['FR'], until: '2026-12-10' });
    expect([validate(none), endsAfter(none, false)]).toEqual([['until'], '2026-12-10']);
    expect(validate({ ...none, until: '2026-12-11' })).toEqual([]);
    expect(validate({ ...last, weekdays: ['FR'] }, last)).toEqual(['until']);
    // Every two weeks on Mondays, from a Tuesday: the first one is in the week after the next.
    expect(endsAfter(form({ repeats: true, weekdays: ['MO'], interval: 2 }), false)).toBe('2026-12-20');
  });

  it('moving the start keeps how long it takes', () => {
    expect(withStart(form(), { startTime: '23:30' })).toEqual({ startTime: '23:30', endDate: '2026-12-09', endTime: '00:30' });
    expect(withStart(form({ allDay: true, endDate: '2026-12-10' }), { startDate: '2026-12-18' })).toEqual({ startDate: '2026-12-18', endDate: '2026-12-20' });
  });

  it('the weekday follows the date only in a new event, while nobody chose others', () => {
    expect(withDate(form(), '2026-12-10', false).weekdays).toEqual(['TH']);
    expect(withDate(form(), '2026-12-10', true).weekdays).toBeUndefined();
    expect(withDate(form({ weekdays: ['TU', 'FR'] }), '2026-12-10', false).weekdays).toBeUndefined();
  });

  it('changing to the whole day changes the reminder, unless there is none', () => {
    expect(withAllDay(form(), true)).toEqual({ allDay: true, reminders: ['dayBeforeAt9'] });
    expect(withAllDay(form({ reminders: [] }), true)).toEqual({ allDay: true, reminders: [] });
  });

  it('points out what is missing, in the order of the screen', () => {
    expect(validate(form({ title: ' ', startTime: '', repeats: true, weekdays: [], until: '2026-12-08' }))).toEqual(['title', 'start', 'weekdays', 'until']);
    expect(validate(form({ endTime: '10:00' }))).toEqual([]);
  });

  it('sends only what changed', () => {
    const before = form({ repeats: true });
    expect(changesOf(before, before, ZONE)).toEqual({});
    expect(changesOf(before, { ...before, location: 'Praça' }, ZONE)).toEqual({ location: 'Praça' });
    expect(changesOf({ ...before, location: 'Praça' }, before, ZONE)).toEqual({ location: null });
    expect(changesOf(before, { ...before, repeats: false }, ZONE)).toMatchObject({ recurrence: null });
  });

  it('a monthly event moved to another day keeps its repetition; the 31st stays the 31st', () => {
    const before = form({ repeats: true, unit: 'month', monthBy: 'day', monthDay: 31, startDate: '2027-02-28' });
    expect(recurrenceOf(before, ZONE)).toMatchObject({ monthDay: 31, timeZone: ZONE });
    expect(changesRepetition(before, { ...before, ...withDate(before, '2027-02-10', true) })).toBe(false);
    const tenth = { ...before, monthDay: 10 };
    expect(changesRepetition(before, tenth)).toBe(true);
    expect(withDate(tenth, '2027-02-20', true)).not.toHaveProperty('monthDay');
    expect(changesRepetition(before, { ...before, interval: 2 })).toBe(true);
    // One moved only that time goes back to its day: the repetition is still the same.
    const early = { ...tenth, startDate: '2027-02-09' };
    expect(changesRepetition(early, { ...early, ...withDate(early, '2027-02-10', true) })).toBe(false);
    // Another date and, after it, the 1st: the repetition that was chosen is sent.
    const first = { ...before, ...withDate(before, '2027-02-10', true), monthDay: 1 };
    expect(changesOf(before, first, ZONE)).toMatchObject({ recurrence: { monthDay: 1 } });
  });

  it('the end of a monthly one comes after its first time, which can be in a later month', () => {
    const monday = form({ repeats: true, unit: 'month', startDate: '2026-12-22', endDate: '2026-12-22', monthWeek: { week: 'first', weekday: 'MO' } });
    expect(validate({ ...monday, until: '2026-12-30' })).toEqual(['until']);
    expect(validate({ ...monday, until: '2027-01-04' })).toEqual([]);
    expect(validate({ ...monday, interval: 2, until: '2027-01-04' })).toEqual(['until']);
    expect(validate({ ...monday, interval: 2, until: '2027-02-01' })).toEqual([]);
  });
});

describe('every month, by the week', () => {
  it('every date of two years is found again from what it says', () => {
    for (let i = 0; i < 731; i++) {
      const day = addDays('2027-01-01', i);
      expect(isMonthDay(monthWeekOf(day), day)).toBe(true);
    }
    expect(['2026-12-22', '2026-12-29', '2027-02-23'].map((day) => monthWeekOf(day).week)).toEqual(['secondToLast', 'last', 'last']);
    expect(isMonthDay({ week: 'last', weekday: 'TU' }, '2026-12-22')).toBe(false);
  });
});

describe('periods and layers', () => {
  it('the month shows whole weeks, and moving it lands on the first day or on today', () => {
    const days = daysIn('month', '2026-12-08');
    expect([days[0], days.at(-1), days.length]).toEqual(['2026-11-29', '2027-01-02', 35]);
    expect(moved('month', '2026-12-08', 1, '2026-12-08')).toBe('2027-01-01');
    expect(moved('month', '2027-01-15', -1, '2026-12-08')).toBe('2026-12-08');
  });

  it('a weekly plan shows from today on; the next of a cycle, only today', () => {
    const days = daysIn('week', '2026-12-08');
    const weekly = { model: 'weekly', days: [1, 4].map((weekday) => ({ workoutId: `w${weekday}`, name: 'Pernas', weekday, time: null })) } as const;
    expect(workoutItems('m1', weekly, days, '2026-12-08').map((i) => i.id)).toEqual(['m1 w4']);
    expect(workoutItems('m1', { model: 'cycle', next: { workoutId: 'w1', name: 'Pernas' } }, days, '2026-12-08').map((i) => i.occurrenceDate)).toEqual(['2026-12-08']);
  });
});
