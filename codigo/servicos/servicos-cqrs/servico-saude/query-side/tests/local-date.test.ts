import { describe, expect, it } from 'vitest';
import { localNow } from '../src/domain/local-date.ts';
import type { Plan, PlanDay } from '../src/domain/model.ts';
import { nextWorkout } from '../src/domain/views.ts';
import { PEOPLE, entry, goal, makeHarness, plan, session, sessionExercise, sets, workout, type Harness } from './helpers.ts';

// The client's local calendar on the query side (DEC-081): the weekday and the clock of PlanDay.time come from
// `X-Time-Zone` (default America/Sao_Paulo). Regression tests of B4 (code review of PR 68) and of B9.

const WEEK = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const days = (byDay: Partial<Record<(typeof WEEK)[number], [string, string | null]>>): PlanDay[] =>
  WEEK.map((weekday) => ({ weekday, workoutId: byDay[weekday]?.[0] ?? null, time: byDay[weekday]?.[1] ?? null }));
const weekly = (byDay: Partial<Record<(typeof WEEK)[number], [string, string | null]>>): Plan => plan('P1', 'guilherme', { model: 'weekly', days: days(byDay) });

const nextOf = async (h: Harness) => (await h.ok<{ next: { weekday: string; workoutId: string } | null }>(PEOPLE.guilherme, 'GetWorkoutPlan', { memberId: 'guilherme' })).next;

const workouts = (h: Harness, ...ids: string[]) => h.save(...ids.map((id) => workout(id, 'guilherme', `Treino ${id}`, [{ exerciseId: 'push-up' }])));

describe('B4 GetWorkoutPlan.next on the local weekday and clock', () => {
  it('B4 local date at 16h on Monday in Sao Paulo: the 18:00 workout of today is still the next', async () => {
    const h = await makeHarness();
    await workouts(h, 'WA', 'WB');
    await h.save(weekly({ mon: ['WA', '18:00'], wed: ['WB', null] }));
    h.clock.current = new Date('2026-12-14T19:00:00.000Z'); // 16:00 in Sao Paulo, 19:00 UTC
    expect(await nextOf(h)).toMatchObject({ weekday: 'mon', workoutId: 'WA' });
    h.clock.current = new Date('2026-12-14T21:30:00.000Z'); // 18:30 in Sao Paulo
    expect(await nextOf(h)).toMatchObject({ weekday: 'wed', workoutId: 'WB' });
  });

  it('B4 local date after 21h in Sao Paulo: still Sunday locally while it is Monday in UTC', async () => {
    const h = await makeHarness();
    await workouts(h, 'WS', 'WA');
    await h.save(weekly({ sun: ['WS', '23:00'], mon: ['WA', null] }));
    h.clock.current = new Date('2026-12-14T01:30:00.000Z'); // Sunday 22:30 in Sao Paulo
    expect(await nextOf(h)).toMatchObject({ weekday: 'sun', workoutId: 'WS' });
  });

  it('B4 local date at 01h in UTC+9: already Monday in Tokyo while it is Sunday in UTC', async () => {
    const h = await makeHarness();
    await workouts(h, 'WS', 'WA');
    await h.save(weekly({ sun: ['WS', null], mon: ['WA', '07:00'] }));
    h.clock.current = new Date('2026-12-13T16:00:00.000Z'); // Monday 01:00 in Tokyo
    h.headers['x-time-zone'] = 'Asia/Tokyo';
    expect(await nextOf(h)).toMatchObject({ weekday: 'mon', workoutId: 'WA' });
    // Without the header the default zone (Sao Paulo) says Sunday 13:00.
    delete h.headers['x-time-zone'];
    expect(await nextOf(h)).toMatchObject({ weekday: 'sun', workoutId: 'WS' });
  });

  it('an invalid X-Time-Zone is refused with 400 invalid-time-zone', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.guilherme, 'GetWorkoutPlan', { memberId: 'guilherme' }, { 'x-time-zone': 'Nowhere/City' })).body.code).toBe('invalid-time-zone');
  });

  it('B9 the workout completed today is not shown again as the next one', async () => {
    const h = await makeHarness();
    await workouts(h, 'WA', 'WB');
    await h.save(weekly({ mon: ['WA', '18:00'], wed: ['WB', null] }));
    h.clock.current = new Date('2026-12-14T11:00:00.000Z'); // Monday 08:00 in Sao Paulo
    expect(await nextOf(h)).toMatchObject({ workoutId: 'WA' });
    const at = '2026-12-14T10:30:00.000Z';
    await h.save(session('S1', 'guilherme', at, [sessionExercise('push-up', sets(at, [null, 10]))], { workoutId: 'WA', workoutName: 'Treino WA' }));
    expect(await nextOf(h)).toMatchObject({ weekday: 'wed', workoutId: 'WB' });
  });

  it('B9 a plan whose only workout is today: after doing it, the next is next week', () => {
    const local = localNow(new Date('2026-12-14T11:00:00.000Z'), 'America/Sao_Paulo');
    expect(nextWorkout(weekly({ mon: ['WA', null] }), local, new Set(['WA']))).toEqual({ weekday: 'mon', workoutId: 'WA' });
  });
});

describe('B3 goal history starts on the local date of the initial entry', () => {
  it('B3 a goal created at 22h in Sao Paulo (next day in UTC) does not take an entry of the same local day as earlier history', async () => {
    const h = await makeHarness();
    // Created 2026-12-09T01:00Z = 22:00 on 8 December in Sao Paulo; the initial entry has the local date 2026-12-08.
    await h.save(
      goal('G1', 'guilherme', { createdAt: '2026-12-09T01:00:00.000Z', updatedAt: '2026-12-09T01:00:00.000Z', initialEntryId: 'G1-E0' }),
      entry('G1-E0', 'guilherme', 86, '2026-12-08', { source: 'goal_initial', goalIds: ['G1'] }),
      entry('OLD', 'guilherme', 87, '2026-12-01'),
      entry('SAME-DAY', 'guilherme', 86.5, '2026-12-08'),
    );
    const history = await h.ok<{ items: Array<{ entryId: string }> }>(PEOPLE.guilherme, 'GetProgressHistory', { memberId: 'guilherme', goalId: 'G1' });
    expect(history.items.map((e) => e.entryId)).toEqual(['OLD', 'G1-E0']);
  });
});
