import { describe, expect, it, vi } from 'vitest';
import { changesOf, changesRepetition, choreOf, dateChange, emptyForm, firstDates, formOf, nextAfterDone, validate, withDate, withRepetition, type TaskForm } from '../src/domain/task-form.ts';
import type { TaskDetail } from '../src/domain/task.ts';

const chore = (changes: Partial<TaskForm> = {}): TaskForm => ({ ...emptyForm('chore', '2026-12-08', 'g'), title: 'X', repeats: true, ...changes });

describe('RF-TAR-CHORE-001 the first dates of a repetition, which only explain the form', () => {
  it.each([
    ['every 2 weeks, from the week of the start', chore({ interval: 2, weekdays: ['MO', 'WE'] }), ['2026-12-09', '2026-12-21', '2026-12-23']],
    ['a week starts on Monday: its Sunday is the last day', chore({ interval: 2, weekdays: ['SU'] }), ['2026-12-13', '2026-12-27', '2027-01-10']],
    ['every 3 days, up to the end', chore({ unit: 'day', interval: 3, until: '2026-12-12' }), ['2026-12-08', '2026-12-11']],
    ['[RF-TAR-CHORE-001] C08 a short month uses its last day, and the next one goes back to the 31st', chore({ unit: 'month', monthBy: 'day', date: '2027-01-31' }), ['2027-01-31', '2027-02-28', '2027-03-31']],
    ['[RF-TAR-CHORE-001] C07 the last Tuesday, as the date says', chore({ unit: 'month', date: '2026-12-29' }), ['2026-12-29', '2027-01-26', '2027-02-23']],
    ['the second to last Tuesday, in months of five and of four', chore({ unit: 'month', date: '2026-12-22' }), ['2026-12-22', '2027-01-19', '2027-02-16']],
    ['another day as the start: the next one that fits', chore({ unit: 'month', date: '2026-12-22', monthWeek: { week: 'first', weekday: 'MO' } }), ['2027-01-04', '2027-02-01', '2027-03-01']],
    ['29 February', chore({ unit: 'year', date: '2028-02-29' }), ['2028-02-29', '2029-02-28', '2030-02-28']],
  ])('%s', (_, form, dates) => expect(firstDates(form, 3)).toEqual(dates));

  it('an end before the first one is pointed out, and no weekday finds no date', () => {
    expect(validate(chore({ weekdays: ['MO'], until: '2026-12-13' }))).toEqual(['until']);
    expect(firstDates(chore({ weekdays: [] }), 2)).toEqual([]);
  });

  it('after it is done, the next one counts from the day it was done', () => {
    expect(nextAfterDone(chore({ afterDone: true, unit: 'month', interval: 3 }), '2026-11-30')).toBe('2027-02-28');
    expect(nextAfterDone(chore({ afterDone: true, rightAway: true }), '2026-12-08')).toBeNull();
  });

  it('[RF-TAR-CHORE-001] C06 one that repeats has a date: today, or the one already chosen', () => {
    const undated = chore({ repeats: false, date: '' });
    expect(withRepetition(undated, true, '2026-12-08', false)).toMatchObject({ repeats: true, date: '2026-12-08' });
    expect(withRepetition({ ...undated, date: '2026-12-10' }, true, '2026-12-08', false)).toEqual({ repeats: true });
    expect(withRepetition(chore({ rotates: true }), false, '2026-12-08', false)).toEqual({ repeats: false, rotates: false });
  });
});

describe('RF-TAR-QUADRO-007 only what changed is sent', () => {
  const task: TaskDetail = {
    seriesId: 's', type: 'chore', title: 'Aluguel', icon: null, description: 'Pix', assignment: { kind: 'members', memberIds: ['g', 'm'] }, date: '2026-01-31', time: null, dayParts: [],
    recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, monthDay: 31 }, reminder: false, stars: 0, durationMinutes: null,
    occurrence: { state: 'todo', date: '2027-02-28', time: null, memberId: 'g' }, updatedBy: 'm', version: 2,
  };
  const before = formOf(task, '2027-02-20');

  it('opening and saving changes nothing, also on the last day of a short month', () => {
    expect(changesOf(before, { ...before, memberIds: ['m', 'g'], title: ' Aluguel ' }, 'thisAndFollowing', 'UTC')).toEqual({});
  });
  it('the last time falls on the end of the repetition and can still be changed', () => {
    const last = formOf({ ...task, recurrence: { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['SU'], until: '2027-02-28' } }, '2027-02-28');
    expect(validate({ ...last, title: 'Aluguel da casa' }, last)).toEqual([]);
    expect(validate({ ...last, until: '2027-02-27' }, last)).toEqual(['until']);
    expect(validate(last)).toEqual(['until']);
  });
  it('an emptied field is cleared', () => {
    expect(changesOf(before, { ...before, description: '' }, 'this', 'UTC')).toEqual({ description: null });
  });
  it('another day: only this one, or the repetition follows it', () => {
    const after = { ...before, date: '2027-02-25', monthDay: null };
    expect(changesRepetition(before, after)).toBe(false);
    expect(changesOf(before, after, 'this', 'UTC')).toEqual({ date: '2027-02-25' });
    expect(changesOf(before, after, 'thisAndFollowing', 'UTC')).toEqual({ date: '2027-02-25', recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, monthDay: 25 } });
  });
  it('the way of every month goes with the date only while it says the same', () => {
    expect(before.monthBy).toBe('day');
    expect(withDate(before, '2027-02-25', true)).toMatchObject({ monthDay: null, monthWeek: null });
    const tenth = { ...before, monthDay: 10 };
    expect(withDate(tenth, '2027-02-25', true)).not.toHaveProperty('monthDay');
    expect(changesRepetition(before, tenth)).toBe(true);
    const lastTuesday = formOf({ ...task, recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, week: 'last', weekday: 'TU' }, occurrence: { state: 'todo', date: '2027-02-23', time: null, memberId: 'g' } }, '2027-02-20');
    expect(changesOf(lastTuesday, lastTuesday, 'thisAndFollowing', 'UTC')).toEqual({});
    const moved = { ...lastTuesday, ...withDate(lastTuesday, '2027-02-10', true) };
    expect(changesRepetition(lastTuesday, moved)).toBe(false);
    expect(changesOf(lastTuesday, moved, 'thisAndFollowing', 'UTC')).toEqual({ date: '2027-02-10', recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, week: 'second', weekday: 'WE' } });
    expect(changesRepetition(lastTuesday, { ...lastTuesday, monthBy: 'day' })).toBe(true);
    // One moved only that time goes back to its day: the repetition is still the same.
    const early = { ...lastTuesday, date: '2027-02-22' };
    expect(changesRepetition(early, { ...early, ...withDate(early, '2027-02-23', true) })).toBe(false);
    // Another date and another day of the month, chosen after it: a new repetition, whatever it is.
    expect(changesRepetition(lastTuesday, { ...moved, monthWeek: { week: 'first', weekday: 'SU' } })).toBe(true);
    expect(changesRepetition(before, { ...before, ...withDate(before, '2027-02-25', true), monthDay: 1 })).toBe(true);
  });
  it('a task that does not repeat keeps the hour of the clock across daylight saving time', () => {
    vi.stubEnv('TZ', 'America/New_York');
    try {
      const single: TaskDetail = { ...task, recurrence: null, date: '2027-03-12', time: '2027-03-12T14:00:00Z', occurrence: { state: 'todo', date: '2027-03-12', time: '2027-03-12T14:00:00Z', memberId: 'g' } };
      const moved = { date: '2027-03-15', time: '2027-03-15T13:00:00.000Z' };
      expect(dateChange(single, '2027-03-15')).toEqual(moved);
      expect(dateChange(single, '')).toEqual({ date: null });
      const form = formOf(single, '2027-03-12');
      expect(changesOf(form, { ...form, date: '2027-03-15' }, 'this', 'America/New_York')).toEqual(moved);
    } finally {
      vi.unstubAllEnvs();
    }
  });
  it('the zone goes with the hour of a repetition', () => {
    expect(changesOf(before, { ...before, time: '09:00' }, 'thisAndFollowing', 'America/Sao_Paulo')).toEqual({
      time: new Date(2027, 1, 28, 9).toISOString(),
      recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, monthDay: 31, timeZone: 'America/Sao_Paulo' },
    });
  });
  it('without a date there is no hour, and one that does not repeat has no rule', () => {
    expect(choreOf(chore({ repeats: false, date: '', time: '09:00' }), 'UTC')).toEqual({ title: 'X', assignment: { kind: 'members', memberIds: ['g'] } });
  });
});
