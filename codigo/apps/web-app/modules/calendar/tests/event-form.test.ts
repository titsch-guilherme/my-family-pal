import { describe, expect, it } from 'vitest';
import { daysIn, moved } from '../src/domain/calendar.ts';
import { addDays, instantOf } from '../src/domain/dates.ts';
import { changesOf, changesRepetition, emptyForm, recurrenceOf, validate, withAllDay, withDate, withStart, type EventForm } from '../src/domain/event-form.ts';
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
