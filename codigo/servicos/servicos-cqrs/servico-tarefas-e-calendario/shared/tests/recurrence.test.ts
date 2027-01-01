import { describe, expect, it } from 'vitest';
import { addDays, addMonths, afterDelay, assertToday, Cycles, localDateOf, mondayOf, monthWeekOf, shiftTime, weekdayInMonth, type ScheduledRecurrence } from '../src/index.ts';

const dates = (rule: ScheduledRecurrence, start: string, from: string, to: string, endsBefore: string | null = null) =>
  new Cycles(rule, start, endsBefore).between(from, to).map((c) => c.date);
const base = { mode: 'scheduled' } as const;

describe('dates of a repetition', () => {
  it('daily, every N days', () => {
    expect(dates({ ...base, frequency: 'daily', interval: 3 }, '2026-12-01', '2026-12-03', '2026-12-11')).toEqual(['2026-12-04', '2026-12-07', '2026-12-10']);
  });

  it('weekly on some weekdays starts at the first one on or after the start and keeps the week interval', () => {
    const rule = { ...base, frequency: 'weekly', interval: 2, weekdays: ['TH', 'MO'] } as const;
    // 2026-12-02 is a Wednesday: the Monday of that week is before the start.
    expect(dates(rule, '2026-12-02', '2026-12-01', '2026-12-31')).toEqual(['2026-12-03', '2026-12-14', '2026-12-17', '2026-12-28', '2026-12-31']);
  });

  it('a yearly one that started long ago is still found', () => {
    const cycles = new Cycles({ ...base, frequency: 'yearly', interval: 1 }, '1950-05-05');
    expect(cycles.from('2026-12-24')).toEqual({ index: 77, date: '2027-05-05' });
    expect(cycles.upTo('2026-12-24')).toEqual({ index: 76, date: '2026-05-05' });
    expect(new Cycles({ ...base, frequency: 'yearly', interval: 5 }, '2016-01-01').from('2028-01-01')?.date).toBe('2031-01-01');
  });

  it('monthly on day 31 uses the last day of a shorter month', () => {
    const rule = { ...base, frequency: 'monthly', interval: 1, monthDay: 31 } as const;
    expect(dates(rule, '2027-01-31', '2027-01-01', '2027-04-30')).toEqual(['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']);
    expect(dates({ ...rule, monthDay: 10 }, '2027-01-15', '2027-01-01', '2027-03-31')).toEqual(['2027-02-10', '2027-03-10']);
  });

  it('[RF-TAR-CHORE-001] C07 monthly on a weekday of a week, counted from the start or from the end of the month', () => {
    const last = { ...base, frequency: 'monthly', interval: 1, week: 'last', weekday: 'TU' } as const;
    expect(dates(last, '2026-12-29', '2026-12-01', '2027-03-31')).toEqual(['2026-12-29', '2027-01-26', '2027-02-23', '2027-03-30']);
    // March 2027 has five Tuesdays, February four.
    expect(dates({ ...last, week: 'secondToLast' }, '2027-02-01', '2027-02-01', '2027-03-31')).toEqual(['2027-02-16', '2027-03-23']);
    expect(dates({ ...last, week: 'third' }, '2027-02-01', '2027-02-01', '2027-03-31')).toEqual(['2027-02-16', '2027-03-16']);
    expect(dates({ ...last, week: 'first', weekday: 'MO' }, '2027-01-04', '2027-01-01', '2027-02-28')).toEqual(['2027-01-04', '2027-02-01']);
    // Another day as the start: the first time is the next one that fits.
    expect(dates({ ...last, week: 'second', weekday: 'SU' }, '2027-01-20', '2027-01-01', '2027-02-28')).toEqual(['2027-02-14']);
  });

  it('says every date of ten years by the week, and finds it again from there', () => {
    for (let i = 0; i < 3653; i++) {
      const date = addDays('2024-01-01', i);
      const { week, weekday } = monthWeekOf(date);
      expect(weekdayInMonth(date, 0, week, weekday)).toBe(date);
    }
    expect([1, 8, 15, 22, 29].map((d) => monthWeekOf(`2026-12-${String(d).padStart(2, '0')}`).week)).toEqual(['first', 'second', 'third', 'secondToLast', 'last']);
    expect(monthWeekOf('2027-02-23')).toEqual({ week: 'last', weekday: 'TU' });
  });

  it('yearly from 29 February uses the 28th in a common year', () => {
    expect(dates({ ...base, frequency: 'yearly', interval: 1 }, '2028-02-29', '2028-01-01', '2032-12-31')).toEqual([
      '2028-02-29',
      '2029-02-28',
      '2030-02-28',
      '2031-02-28',
      '2032-02-29',
    ]);
  });

  it('until is included and a cut series stops the day before', () => {
    const rule = { ...base, frequency: 'daily', interval: 1, until: '2026-12-04' } as const;
    expect(dates(rule, '2026-12-01', '2026-12-01', '2026-12-31')).toHaveLength(4);
    expect(dates(rule, '2026-12-01', '2026-12-01', '2026-12-31', '2026-12-03')).toEqual(['2026-12-01', '2026-12-02']);
    expect(new Cycles(rule, '2026-12-01').upTo('2027-06-01')?.date).toBe('2026-12-04');
    expect(new Cycles(rule, '2026-12-01').from('2026-12-05')).toBeUndefined();
    expect(new Cycles(rule, '2026-12-01').upTo('2026-11-30')).toBeUndefined();
  });

  it('from, upTo and at agree with a walk through the dates, for every kind of rule', () => {
    const rules: ScheduledRecurrence[] = [
      { ...base, frequency: 'daily', interval: 1 },
      { ...base, frequency: 'daily', interval: 30 },
      { ...base, frequency: 'weekly', interval: 1, weekdays: ['SU', 'WE', 'FR'] },
      { ...base, frequency: 'weekly', interval: 5, weekdays: ['TU'] },
      { ...base, frequency: 'monthly', interval: 1, monthDay: 30 },
      { ...base, frequency: 'monthly', interval: 7, monthDay: 1 },
      { ...base, frequency: 'monthly', interval: 1, week: 'last', weekday: 'SU' },
      { ...base, frequency: 'monthly', interval: 5, week: 'secondToLast', weekday: 'MO' },
      { ...base, frequency: 'yearly', interval: 2 },
    ];
    for (const rule of rules) {
      for (const start of ['2026-02-27', '2026-12-31']) {
        const cycles = new Cycles(rule, start);
        const all = Array.from({ length: 410 }, (_, i) => cycles.at(i)?.date as string);
        expect([...all].sort()).toEqual(all);
        expect(new Set(all).size).toBe(all.length);
        for (let i = 0; i < 400; i += 7) {
          const day = addDays(start, i);
          expect(cycles.from(day)?.date).toBe(all.find((d) => d >= day));
          expect(cycles.upTo(day)?.date).toBe(all.findLast((d) => d <= day));
        }
      }
    }
  });
});

describe('dates and clocks', () => {
  it('counts months to the last day and the week from Monday', () => {
    expect(addMonths('2026-10-31', 4)).toBe('2027-02-28');
    expect(mondayOf('2026-12-27')).toBe('2026-12-21');
    expect(afterDelay('2026-12-23', { unit: 'month', interval: 3 })).toBe('2027-03-23');
    expect(afterDelay('2026-12-23', { unit: 'week', interval: 2 })).toBe('2027-01-06');
    expect(afterDelay('2026-12-23', { unit: 'year', interval: 1 })).toBe('2027-12-23');
    expect(afterDelay('2026-12-23', null)).toBe('2026-12-23');
  });

  it('keeps the wall clock across daylight saving time when the repetition has a zone (TAR-P-19)', () => {
    // New York, 18:30: UTC-4 in October, UTC-5 in November and back to UTC-4 in March.
    expect(shiftTime('2026-10-31T22:30:00Z', 1, 'America/New_York')).toBe('2026-11-01T23:30:00Z');
    expect(shiftTime('2027-03-13T23:30:00Z', 1, 'America/New_York')).toBe('2027-03-14T22:30:00Z');
    expect(shiftTime('2026-10-31T22:30:00Z', 1, undefined)).toBe('2026-11-01T22:30:00Z');
    expect(localDateOf('2026-12-24T01:30:00Z', 'America/Sao_Paulo')).toBe('2026-12-23');
  });

  it("accepts the client's today up to one day away from the UTC date", () => {
    const now = new Date('2026-12-23T23:30:00Z');
    for (const today of ['2026-12-22', '2026-12-23', '2026-12-24']) expect(() => assertToday(today, now)).not.toThrow();
    for (const today of ['2026-12-21', '2026-12-25', '2026-02-30']) expect(() => assertToday(today, now)).toThrow();
  });
});
