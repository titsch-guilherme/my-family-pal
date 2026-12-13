import { describe, expect, it } from 'vitest';
import { ageOn, localNow, timeZoneOf } from '../src/domain/local-date.ts';
import type { Plan, PlanDay, ProgressEntry, Session } from '../src/domain/model.ts';
import { nextWorkoutId } from '../src/domain/summary.ts';
import { EX, PEOPLE, makeHarness, minutes, type Harness } from './helpers.ts';

// The client's local calendar (DEC-081): "today", the weekday and the clock of PlanDay.time come from `X-Time-Zone`
// (default America/Sao_Paulo), never from UTC. Regression tests of B3 and B4 (code review of PR 68) and of B9.

/** 22:00 on Tuesday 8 December in Sao Paulo (UTC-3) = 01:00 UTC on Wednesday 9 December. */
const BRT_22H = new Date('2026-12-09T01:00:00.000Z');
/** 01:00 on Wednesday 9 December in Tokyo (UTC+9) = 16:00 UTC on Tuesday 8 December. */
const TOKYO_01H = new Date('2026-12-08T16:00:00.000Z');

describe('local-date', () => {
  it('local date, weekday and clock in the client time zone', () => {
    expect(localNow(BRT_22H, 'America/Sao_Paulo')).toEqual({ date: '2026-12-08', weekday: 1, time: '22:00' });
    expect(localNow(TOKYO_01H, 'Asia/Tokyo')).toEqual({ date: '2026-12-09', weekday: 2, time: '01:00' });
    expect(localNow(BRT_22H, 'UTC')).toEqual({ date: '2026-12-09', weekday: 2, time: '01:00' });
  });

  it('X-Time-Zone: default America/Sao_Paulo, IANA names accepted, anything else is 400 invalid-time-zone', () => {
    expect(timeZoneOf(undefined)).toBe('America/Sao_Paulo');
    expect(timeZoneOf('  ')).toBe('America/Sao_Paulo');
    expect(timeZoneOf('Asia/Tokyo')).toBe('Asia/Tokyo');
    expect(() => timeZoneOf('Mars/Olympus')).toThrow(expect.objectContaining({ code: 'invalid-time-zone', status: 400 }));
  });

  it('age on a date counts whole years (the day before the birthday is still the younger age)', () => {
    expect(ageOn('1996-03-14', '2026-12-08')).toBe(30);
    expect(ageOn('2008-12-09', '2026-12-08')).toBe(17);
    expect(ageOn('2008-12-08', '2026-12-08')).toBe(18);
  });
});

const weightGoal = (h: Harness, extra: object = {}) =>
  h.send<{ goalId: string; initialEntryId: string }>(PEOPLE.guilherme, 'CreateGoal', { memberId: 'guilherme', type: 'body_weight', unit: 'kg', initialValue: 90, targetValue: 80, ...extra });

describe('B3 "today" is the client local date', () => {
  it('B3a local date after 21h in Sao Paulo: the initial entry is today local, so a later entry of today counts', async () => {
    const h = await makeHarness();
    h.clock.current = BRT_22H;
    const created = await weightGoal(h);
    expect(created.status).toBe(200);
    expect(h.doc<ProgressEntry>('ENTRY', created.body.result.initialEntryId)?.date).toBe('2026-12-08');
    const reached = await h.ok<{ reachedGoalIds: string[] }>(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 79, date: '2026-12-08' });
    expect(reached.reachedGoalIds).toEqual([created.body.result.goalId]);
    // The same with the header sent explicitly.
    h.headers['x-time-zone'] = 'America/Sao_Paulo';
    const recorded = await h.ok<{ entryId: string }>(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 79.5 });
    expect(h.doc<ProgressEntry>('ENTRY', recorded.entryId)?.date).toBe('2026-12-08');
  });

  it('B3b local date after 21h in Sao Paulo: a deadline for tomorrow (local) is in the future', async () => {
    const h = await makeHarness();
    h.clock.current = BRT_22H;
    expect((await weightGoal(h, { deadline: '2026-12-09' })).status).toBe(200);
    expect((await weightGoal(h, { deadline: '2026-12-08' })).body.code).toBe('deadline-not-future');
  });

  it('B3c local date at 01h in UTC+9: today local is not a future date', async () => {
    const h = await makeHarness();
    h.clock.current = TOKYO_01H;
    h.headers['x-time-zone'] = 'Asia/Tokyo';
    await h.ok(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 80, date: '2026-12-09' });
    expect(await h.refused(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 80, date: '2026-12-10' })).toBe('future-date');
  });

  it('an invalid X-Time-Zone is refused with 400 invalid-time-zone and nothing is saved', async () => {
    const h = await makeHarness();
    h.headers['x-time-zone'] = 'Not/AZone';
    expect(await h.refused(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 80 }, 400)).toBe('invalid-time-zone');
    expect(h.repo.docs.size).toBe(0);
  });
});

const WEEK = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const weeklyPlan = (byDay: Partial<Record<(typeof WEEK)[number], [string, string | null]>>): Plan => ({
  kind: 'PLAN', id: 'P1', familyId: 'F', memberId: 'm', version: 1, name: 'Semana', model: 'weekly', cycle: null, active: true, lastPosition: null,
  createdBy: 'm', createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z', copiedFrom: null,
  days: WEEK.map((weekday): PlanDay => ({ weekday, workoutId: byDay[weekday]?.[0] ?? null, time: byDay[weekday]?.[1] ?? null })),
});
const none = new Set<string>();

describe('B4 next workout on the local weekday and clock', () => {
  it('B4 local date at 16h on Monday in Sao Paulo: the 18:00 workout of today is still the next', () => {
    const plan = weeklyPlan({ mon: ['WA', '18:00'], wed: ['WB', null] });
    // 19:00 UTC is 16:00 in Sao Paulo: before 18:00 local.
    expect(nextWorkoutId(plan, localNow(new Date('2026-12-14T19:00:00.000Z'), 'America/Sao_Paulo'), none)).toBe('WA');
    // 21:30 UTC is 18:30 local: today's has passed.
    expect(nextWorkoutId(plan, localNow(new Date('2026-12-14T21:30:00.000Z'), 'America/Sao_Paulo'), none)).toBe('WB');
  });

  it('B4 local date after 21h in Sao Paulo: still Sunday locally while it is Monday in UTC', () => {
    const plan = weeklyPlan({ sun: ['WS', '23:00'], mon: ['WA', null] });
    // Sunday 13 Dec, 22:30 in Sao Paulo = Monday 01:30 UTC.
    expect(nextWorkoutId(plan, localNow(new Date('2026-12-14T01:30:00.000Z'), 'America/Sao_Paulo'), none)).toBe('WS');
  });

  it('B4 local date at 01h in UTC+9: already Monday in Tokyo while it is Sunday in UTC', () => {
    const plan = weeklyPlan({ sun: ['WS', null], mon: ['WA', '07:00'] });
    // Monday 14 Dec, 01:00 in Tokyo = Sunday 16:00 UTC.
    expect(nextWorkoutId(plan, localNow(new Date('2026-12-13T16:00:00.000Z'), 'Asia/Tokyo'), none)).toBe('WA');
  });

  it('B9 the workout finished today is never the next one: today slot done, the next occurrence is later', () => {
    const local = localNow(new Date('2026-12-14T10:00:00.000Z'), 'America/Sao_Paulo'); // Monday 07:00
    expect(nextWorkoutId(weeklyPlan({ mon: ['WA', '18:00'], wed: ['WB', null] }), local, new Set(['WA']))).toBe('WB');
    expect(nextWorkoutId(weeklyPlan({ mon: ['WA', null], wed: ['WB', null] }), local, new Set(['WA']))).toBe('WB');
    // A plan whose only workout is Monday's: the next one is next Monday's session.
    expect(nextWorkoutId(weeklyPlan({ mon: ['WA', null] }), local, new Set(['WA']))).toBe('WA');
    // Another workout done today does not consume today's slot.
    expect(nextWorkoutId(weeklyPlan({ mon: ['WA', null], wed: ['WB', null] }), local, new Set(['WX']))).toBe('WA');
  });
});

describe('B9 FinishWorkoutSession.nextWorkoutId', () => {
  const finishPlanned = async (h: Harness, workoutId: string) => {
    await h.ok(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-1', workoutId });
    await h.ok(PEOPLE.guilherme, 'LogWorkoutSet', { sessionId: 'S-1', exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 40 });
    const session = h.doc<Session>('SESSION', 'S-1') as Session;
    h.clock.current = new Date(h.clock.current.getTime() + minutes(40));
    return h.ok<{ nextWorkoutId: string | null }>(PEOPLE.guilherme, 'FinishWorkoutSession', {
      memberId: 'guilherme',
      sessionId: 'S-1',
      workoutId,
      startedAt: session.startedAt,
      finishedAt: h.clock.current.toISOString(),
      exercises: session.exercises.map((e) => ({ exerciseId: e.exerciseId, sets: e.sets, restSeconds: e.restSeconds, supersetGroup: e.supersetGroup })),
    });
  };

  it('B9 finishing at 7h the Monday workout planned for 18h answers the next day, not the same workout', async () => {
    const h = await makeHarness();
    const a = await h.simpleWorkout('guilherme', 'Treino A', EX.bench);
    const b = await h.simpleWorkout('guilherme', 'Treino B', EX.squat);
    const days = WEEK.map((weekday) => ({ weekday, workoutId: weekday === 'mon' ? a : weekday === 'wed' ? b : null, time: weekday === 'mon' ? '18:00' : null }));
    await h.ok(PEOPLE.guilherme, 'SetWorkoutPlan', { memberId: 'guilherme', plan: { name: 'Semana', model: 'weekly', days } });
    h.clock.current = new Date('2026-12-14T10:00:00.000Z'); // Monday 07:00 in Sao Paulo
    expect((await finishPlanned(h, a)).nextWorkoutId).toBe(b);
  });

  it('B4 FinishWorkoutSession at 22h30 on Sunday in Sao Paulo answers the Sunday 23:00 workout of the plan', async () => {
    const h = await makeHarness();
    const s = await h.simpleWorkout('guilherme', 'Domingo', EX.bench);
    const a = await h.simpleWorkout('guilherme', 'Segunda', EX.squat);
    const other = await h.simpleWorkout('guilherme', 'Extra', EX.curl);
    const days = WEEK.map((weekday) => ({ weekday, workoutId: weekday === 'sun' ? s : weekday === 'mon' ? a : null, time: weekday === 'sun' ? '23:00' : null }));
    await h.ok(PEOPLE.guilherme, 'SetWorkoutPlan', { memberId: 'guilherme', plan: { name: 'Semana', model: 'weekly', days } });
    h.clock.current = new Date('2026-12-14T00:50:00.000Z'); // Sunday 21:50 in Sao Paulo; finishes at 22:30
    expect((await finishPlanned(h, other)).nextWorkoutId).toBe(s);
  });
});
