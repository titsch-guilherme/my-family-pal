// QRY-GetHomeHealthSummary: the health part of the Home panel (module 07, RN-INI-PAINEL-005 to -011, RN-INI-PASSOS-005).
// "Today" is Tuesday, 8 December 2026.
import { describe, expect, it, vi } from 'vitest';
import type { Plan, PlanPeriod, Session } from '../src/domain/model.ts';
import { PEOPLE, assessment, cloudEvent, entry, goal, makeHarness, plan, planLog, session, workout, type Harness } from './helpers.ts';

const G = PEOPLE.guilherme;
interface Day { date: string; sessions: number; workoutRequired: boolean; workoutComplete: boolean }
interface Member {
  memberId: string;
  today: { state: string; workoutId: string | null; workoutName: string | null; time: string | null; sessionId: string | null };
  days: Day[];
  topGoal: { goalId: string; title: string; percentComplete: number } | null;
  activeGoals: number;
}
interface Summary { members: Member[]; setup: { workouts: number; hasPlan: boolean; everHadGoal: boolean; hasProgress: boolean } }

const summary = (h: Harness, from = '2026-12-08', date = '2026-12-08', who = G as { userId: string }) => h.ok<Summary>(who, 'GetHomeHealthSummary', { date, from });
const me = async (h: Harness, from?: string, date?: string) => (await summary(h, from, date)).members[0] as Member;
/** `R` required, `.` not; upper `C` complete, `-` not. */
const marks = (days: Day[]) => days.map((d) => `${d.workoutRequired ? 'R' : '.'}${d.workoutComplete ? 'C' : '-'}`).join(' ');
const on = (date: string, time = '15:00') => `${date}T${time}:00.000Z`;
const inCycle = (id: string, date: string, workoutId: string, planPosition: number, extra: Partial<Session> = {}) =>
  session(id, 'guilherme', on(date), [], { workoutId, workoutName: workoutId, planId: 'P1', planPosition, ...extra });

const WA = workout('WA', 'guilherme', 'Treino A', [{ exerciseId: 'push-up' }]);
const WB = workout('WB', 'guilherme', 'Treino B', [{ exerciseId: 'push-up' }]);
const weekly = (extra: Partial<Plan> = {}) =>
  plan('P1', 'guilherme', { model: 'weekly', days: [{ weekday: 'mon', workoutId: 'WA' }, { weekday: 'tue', workoutId: 'WB', time: '18:30' }, { weekday: 'wed', workoutId: null }], ...extra });
/** A, two rest days, B. */
const structured = (extra: Partial<Plan> = {}) =>
  plan('P1', 'guilherme', { cycle: [{ workoutId: 'WA' }, { workoutId: null }, { workoutId: null }, { workoutId: 'WB' }], ...extra });

describe('[RF-INI-PAINEL-004] treino de hoje', () => {
  it('[RF-INI-PAINEL-004] weekly plan: the workout of the weekday with its time, then done; no plan for who has none', async () => {
    const h = await makeHarness();
    await h.save(WA, WB, weekly());
    const before = await summary(h);
    expect(before.members[0]?.today).toEqual({ state: 'scheduled', workoutId: 'WB', workoutName: 'Treino B', time: '18:30', sessionId: null });
    expect(before.members[1]?.today).toEqual({ state: 'no_plan', workoutId: null, workoutName: null, time: null, sessionId: null });
    // Another workout does not fulfill the plan of the day, though it counts as a session.
    await h.save(session('S0', 'guilherme', on('2026-12-08', '10:00'), [], { workoutId: 'WA' }));
    expect((await me(h)).today.state).toBe('scheduled');
    await h.save(session('S1', 'guilherme', on('2026-12-08', '11:00'), [], { workoutId: 'WB' }));
    const after = await me(h);
    expect(after.today).toMatchObject({ state: 'done', workoutId: 'WB', sessionId: 'S1' });
    expect(after.days).toEqual([{ date: '2026-12-08', sessions: 2, workoutRequired: true, workoutComplete: true }]);
  });

  it('[RF-INI-PAINEL-004] weekly plan: a day without a workout is a rest day', async () => {
    const h = await makeHarness();
    await h.save(WA, weekly({ days: [{ weekday: 'mon', workoutId: 'WA' }] }));
    expect((await me(h)).today).toMatchObject({ state: 'rest', workoutId: null });
  });

  it('[RF-INI-PAINEL-004] plan by structure: without a session, the first workout is today (INI-P-18)', async () => {
    const h = await makeHarness();
    await h.save(WA, WB, structured({ cycle: [{ workoutId: null }, { workoutId: 'WA' }] }));
    expect((await me(h)).today).toMatchObject({ state: 'scheduled', workoutId: 'WA', time: null });
  });

  it('[RF-INI-PAINEL-004] plan by structure: rest while the rest days last, then the workout stays the one of the day until done (INI-P-18)', async () => {
    const h = await makeHarness();
    await h.save(WA, WB, structured({ lastPosition: 0 }), inCycle('S1', '2026-12-06', 'WA', 0));
    // The next workout goes along, for the phone where it is started ahead of time (RN-INI-PAINEL-005).
    expect((await me(h)).today).toEqual({ state: 'rest', workoutId: 'WB', workoutName: 'Treino B', time: null, sessionId: null });
    h.clock.current = new Date('2026-12-09T12:00:00Z');
    expect((await me(h, '2026-12-09', '2026-12-09')).today).toMatchObject({ state: 'scheduled', workoutId: 'WB' });
    h.clock.current = new Date('2026-12-12T12:00:00Z');
    expect((await me(h, '2026-12-12', '2026-12-12')).today).toMatchObject({ state: 'scheduled', workoutId: 'WB' });
  });

  it('[RF-INI-PAINEL-004] plan by structure: the last session is the last in time, also when it came with another offset', async () => {
    const h = await makeHarness();
    // B at 11:30Z, said in Sao Paulo time, after the A of 10:00Z: the workout of the day is B.
    await h.save(structured(), WA, WB, inCycle('S-B', '2026-12-08', 'WB', 3, { performedAt: '2026-12-08T08:30:00-03:00' }), inCycle('S-A', '2026-12-08', 'WA', 0, { performedAt: '2026-12-08T10:00:00Z' }));
    expect((await me(h)).today).toMatchObject({ state: 'done', workoutId: 'WB', sessionId: 'S-B' });
  });

  it('[RF-INI-PAINEL-004] an open session of the workout of the plan is in progress; one of another workout is not (INI-P-22)', async () => {
    const h = await makeHarness();
    const open = { status: 'in_progress' as const, finishedAt: null };
    await h.save(WA, WB, weekly(), session('S1', 'guilherme', on('2026-12-08', '11:00'), [], { ...open, workoutId: 'WA' }));
    expect((await me(h)).today.state).toBe('scheduled');
    await h.save(session('S1', 'guilherme', on('2026-12-08', '11:00'), [], { ...open, workoutId: 'WB' }));
    const now = await me(h);
    expect(now.today).toMatchObject({ state: 'in_progress', workoutId: 'WB', sessionId: 'S1' });
    expect(now.days[0]).toMatchObject({ sessions: 0, workoutComplete: false });
  });
});

describe('[RF-INI-PAINEL-008] dias passados pelo plano em vigor em cada um', () => {
  it('[RF-INI-PAINEL-008] weekly plan: each day by its weekday; a late record counts for the day it was done', async () => {
    const h = await makeHarness();
    await h.save(WA, WB, weekly(), session('S1', 'guilherme', on('2026-12-07'), [], { workoutId: 'WA', createdAt: on('2026-12-08') }));
    // Sunday 6 (free), Monday 7 (done), Tuesday 8 (pending).
    expect(marks((await me(h, '2026-12-06')).days)).toBe('.C RC R-');
  });

  it('[RF-INI-PAINEL-008] plan by structure: rest days complete, pending days not, and training ahead makes the day', async () => {
    const h = await makeHarness();
    await h.save(WA, WB, structured({ lastPosition: 3 }), inCycle('S1', '2026-12-01', 'WA', 0), inCycle('S2', '2026-12-05', 'WB', 3));
    // 1 A · 2 and 3 rest · 4 pending · 5 B · 6 to 8: A comes right after B, pending.
    expect(marks((await me(h, '2026-12-01')).days)).toBe('RC .C .C R- RC R- R- R-');
    await h.save(inCycle('S2', '2026-12-02', 'WB', 3));
    expect(marks((await me(h, '2026-12-01')).days).slice(0, 5)).toBe('RC RC');
  });

  it('[RF-INI-PAINEL-008] a plan changed or archived does not rewrite the days before', async () => {
    const h = await makeHarness();
    const inForce = (cycle: Array<string | null>): PlanPeriod['plan'] => ({ planId: 'P1', model: 'cycle', days: null, cycle: cycle.map((workoutId) => ({ workoutId })), lastPosition: null });
    h.source.put(planLog('guilherme', [
      { since: null, plan: null },
      { since: on('2026-12-05'), plan: inForce(['WA']) },
      { since: on('2026-12-07'), plan: null },
    ]));
    await h.container.project(cloudEvent('mfp.health.WorkoutPlanArchived.v1', { planId: 'P1', memberId: 'guilherme' }));
    const now = await me(h, '2026-12-04');
    // 4 no plan · 5 and 6 with the plan, not done · 7 archived during the day · 8 no plan.
    expect(marks(now.days)).toBe('.C R- R- .C .C');
    expect(now.today.state).toBe('no_plan');
  });

  it('[RF-INI-PAINEL-008] a plan changed later in the day does not undo the workout done by the plan of the moment', async () => {
    const h = await makeHarness();
    const tuesday = (workoutId: string): PlanPeriod['plan'] => ({ planId: 'P1', model: 'weekly', days: [{ weekday: 'tue', workoutId }], cycle: null, lastPosition: null });
    const cycleOfB: PlanPeriod['plan'] = { planId: 'P2', model: 'cycle', days: null, cycle: [{ workoutId: 'WB' }], lastPosition: null };
    const changedAt = (since: string, to: PlanPeriod['plan']) => planLog('guilherme', [{ since: null, plan: tuesday('WA') }, { since, plan: to }]);
    const doneAt = (time: string) => session('S1', 'guilherme', on('2026-12-08', time), [], { workoutId: 'WA' });
    // Today: A in the morning, then Tuesday becomes the day of B.
    await h.save(WA, WB, weekly({ days: [{ weekday: 'tue', workoutId: 'WB' }] }), changedAt(on('2026-12-08', '11:30'), tuesday('WB')), doneAt('10:00'));
    const today = await me(h);
    expect(marks(today.days)).toBe('RC');
    expect(today.today).toMatchObject({ state: 'done', workoutId: 'WA', sessionId: 'S1' });
    // The same day seen from the next one, and with another plan, by structure, in place of the first.
    h.clock.current = new Date('2026-12-09T12:00:00Z');
    expect(marks((await me(h, '2026-12-08', '2026-12-08')).days)).toBe('RC');
    await h.save({ ...changedAt(on('2026-12-08', '11:30'), cycleOfB), version: 2 });
    expect(marks((await me(h, '2026-12-08', '2026-12-08')).days)).toBe('RC');
    // Logged with the offset of the client, it is the same instant: 09:00 in São Paulo is 12:00Z, after the change.
    await h.save({ ...changedAt(on('2026-12-08', '11:30'), tuesday('WB')), version: 3 }, { ...doneAt('10:00'), performedAt: '2026-12-08T09:00:00-03:00', version: 2 });
    expect(marks((await me(h, '2026-12-08', '2026-12-08')).days)).toBe('R-');
    await h.save({ ...doneAt('10:00'), version: 3 });
    // Done after the change, A was no longer the workout of the day.
    await h.save({ ...changedAt(on('2026-12-08', '09:00'), tuesday('WB')), version: 4 });
    expect(marks((await me(h, '2026-12-08', '2026-12-08')).days)).toBe('R-');
  });

  it('[RF-INI-PAINEL-008] a member without a log yet: the event leaves nothing in the way of the log that comes later', async () => {
    const h = await makeHarness();
    await h.save(WA, WB, weekly());
    await h.save(planLog('guilherme', [{ since: null, plan: null }]));
    expect(marks((await me(h, '2026-12-07')).days)).toBe('.C R-');
  });

  it('[RF-INI-PAINEL-008] days follow the time zone of who asks; an earlier period is read by its own dates', async () => {
    const h = await makeHarness();
    await h.save(WA, WB, weekly(), session('S1', 'guilherme', '2026-12-08T01:30:00.000Z', [], { workoutId: 'WA' }));
    expect(marks((await me(h, '2026-12-07', '2026-12-07')).days)).toBe('RC'); // 22:30 of Monday in São Paulo
    const utc = await h.ok<Summary>(G, 'GetHomeHealthSummary', { date: '2026-12-07', from: '2026-12-07' }, { 'x-time-zone': 'UTC' });
    expect(marks(utc.members[0]?.days as Day[])).toBe('R-');
  });
});

describe('[RF-INI-PAINEL-006] objetivos', () => {
  it('[RF-INI-PAINEL-006] the active goal with the most progress, and how many are active', async () => {
    const h = await makeHarness();
    await h.save(
      goal('G1', 'guilherme', { title: 'Perder peso' }), entry('E1', 'guilherme', 82, '2026-12-01', { goalIds: ['G1'] }),
      goal('G2', 'guilherme', { title: 'Cintura' }),
      goal('G3', 'guilherme', { title: 'Feito', status: 'completed' }), entry('E3', 'guilherme', 78, '2026-12-01', { goalIds: ['G3'] }),
    );
    const mine = await me(h);
    expect(mine.topGoal).toEqual({ goalId: 'G1', title: 'Perder peso', percentComplete: 50 });
    expect(mine.activeGoals).toBe(2);
  });
});

describe('[RF-INI-PAINEL-010] membros e acesso', () => {
  it('[RF-INI-PAINEL-010] who asks comes first, then the active members, dependents included', async () => {
    const h = await makeHarness();
    const ids = async (who: { userId: string }) => (await summary(h, undefined, undefined, who)).members.map((m) => m.memberId);
    expect(await ids(G)).toEqual(['guilherme', 'marina', 'lia', 'theo']);
    expect(await ids(PEOPLE.marina)).toEqual(['marina', 'guilherme', 'lia', 'theo']);
    await h.container.project(cloudEvent('mfp.family.MemberRemoved.v1', { memberId: 'theo' }));
    expect(await ids(G)).not.toContain('theo');
  });

  it('[RF-INI-PAINEL-010] a dependent and whoever is not of the family get 403', async () => {
    const h = await makeHarness();
    const params = { date: '2026-12-08', from: '2026-12-08' };
    expect(await h.refused(PEOPLE.lia, 'GetHomeHealthSummary', params)).toBe('adult-required');
    expect(await h.refused(PEOPLE.outsider, 'GetHomeHealthSummary', params)).toBe('not-a-family-member');
  });

  it('[RF-INI-PAINEL-008] the local date of a session is worked out once, not once per day of the period', async () => {
    const h = await makeHarness();
    await h.save(WA, WB, structured(), ...Array.from({ length: 20 }, (_, i) => inCycle(`S${i}`, `2026-11-${10 + i}`, 'WA', 0)));
    const format = vi.spyOn(Intl.DateTimeFormat.prototype, 'formatToParts');
    try {
      await me(h, '2026-09-08');
      // 20 sessions and a few instants of the request itself; once per day it would be over 1,800.
      expect(format.mock.calls.length).toBeLessThan(40);
    } finally {
      format.mockRestore();
    }
  });

  it('[RF-INI-PAINEL-008] at most 92 days, and never from after the date', async () => {
    const h = await makeHarness();
    expect((await me(h, '2026-09-08')).days).toHaveLength(92);
    await h.refused(G, 'GetHomeHealthSummary', { date: '2026-12-08', from: '2026-09-07' }, 400);
    await h.refused(G, 'GetHomeHealthSummary', { date: '2026-12-08', from: '2026-12-09' }, 400);
  });
});

describe('[RF-INI-PASSOS-004] passos de Saúde do guia', () => {
  it('[RF-INI-PASSOS-004] only what whoever asks did; the entry a goal starts with is not a progress', async () => {
    const h = await makeHarness();
    await h.save(workout('WM', 'marina', 'Da Marina', [{ exerciseId: 'push-up' }]), assessment('A1', 'marina', '2026-12-01', []));
    expect((await summary(h)).setup).toEqual({ workouts: 0, hasPlan: false, everHadGoal: false, hasProgress: false });
    await h.save(WA, WB, structured(), goal('G1', 'guilherme', { status: 'archived' }), entry('E0', 'guilherme', 86, '2026-12-01', { source: 'goal_initial' }));
    expect((await summary(h)).setup).toEqual({ workouts: 2, hasPlan: true, everHadGoal: true, hasProgress: false });
    await h.save(entry('E1', 'guilherme', 85, '2026-12-02'));
    expect((await summary(h)).setup.hasProgress).toBe(true);
  });
});
