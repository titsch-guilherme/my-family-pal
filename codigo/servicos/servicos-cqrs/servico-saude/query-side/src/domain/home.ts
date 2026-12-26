// The health part of the Home (RN-INI-PAINEL-005, -006, -008, -009): what the plan asked on each day and whether it was
// done. Pure functions over the read model; every date is a local date of whoever is using the app.
import { compareInstants, daysBetween, localDateOf, weekdayOf } from './local-date.ts';
import type { Plan, PlanLog, PlanPeriod, SessionHeader } from './model.ts';
import { WEEKDAYS } from './model.ts';
import { nextInCycle } from './views.ts';

/** What the Home needs to know of one member's workouts. */
export interface MemberTraining {
  readonly active: Plan | undefined;
  readonly log: PlanLog | undefined;
  /** Every session of the member, in progress and completed. */
  readonly sessions: ReadonlyArray<SessionHeader>;
  /** Local date of each session by its id (`datesOf`). Every day of the period looks at every session: worked out once. */
  readonly dates: ReadonlyMap<string, string>;
  readonly timeZone: string;
  /** Today's local date: the only day the plan itself, and not its log, answers for. */
  readonly today: string;
}

/** What the plan asked on a day. `null`: no plan in force. */
export interface TrainingDay {
  /** The plan asked for a workout, or its next workout was done ahead of the rest days. */
  readonly required: boolean;
  /** The workout of the day; on a rest day, the next one of a cycle (it may be started ahead). */
  readonly workoutId: string | null;
  readonly time: string | null;
  /** The completed session that fulfilled the day. */
  readonly done: SessionHeader | undefined;
}

export const datesOf = (sessions: ReadonlyArray<SessionHeader>, timeZone: string): ReadonlyMap<string, string> =>
  new Map(sessions.map((s) => [s.id, localDateOf(s.performedAt, timeZone)]));

const dateOf = (t: MemberTraining, session: SessionHeader): string => t.dates.get(session.id) as string;

const completedOn = (t: MemberTraining, date: string): SessionHeader[] =>
  t.sessions.filter((s) => s.status === 'completed' && dateOf(t, s) === date);

export const sessionsOn = (t: MemberTraining, date: string): number => completedOn(t, date).length;

const startsBy = (p: PlanPeriod, date: string, timeZone: string): boolean => p.since === null || localDateOf(p.since, timeZone) <= date;

/**
 * The plan in force at the end of a day. Today it is the active plan. Before the log existed, the plan active when it
 * started (or the active one, while there is no log) stands for every earlier day (INI-P-19).
 */
const inForce = (t: MemberTraining, date: string): PlanPeriod => {
  const active: PlanPeriod = {
    since: null,
    plan: t.active ? { planId: t.active.id, model: t.active.model, days: t.active.days, cycle: t.active.cycle, lastPosition: null } : null,
  };
  const periods = t.log?.periods ?? [];
  if (date >= t.today || periods.length === 0) return active;
  return periods.findLast((p) => startsBy(p, date, t.timeZone)) ?? (periods[0] as PlanPeriod);
};

const latest = (sessions: ReadonlyArray<SessionHeader>): SessionHeader | undefined =>
  [...sessions].sort((a, b) => compareInstants(a.performedAt, b.performedAt) || a.createdAt.localeCompare(b.createdAt)).at(-1);

/** The contract takes `performedAt` with any offset, so instants are compared, not their text. */
const startedBy = (since: string | null, session: SessionHeader): boolean => since === null || Date.parse(since) <= Date.parse(session.performedAt);

type PeriodPlan = NonNullable<PlanPeriod['plan']>;

const weekdayPlan = (plan: PeriodPlan, date: string) => plan.days?.find((d) => d.weekday === WEEKDAYS[weekdayOf(date)]);

/** The completed session of the day that did what the plan in force when it was performed asked for (DEC-318, item 2). */
const doneByThePlanOfTheMoment = (t: MemberTraining, date: string): SessionHeader | undefined => {
  const periods = t.log?.periods ?? [];
  return latest(completedOn(t, date).filter((s) => {
    const plan = periods.findLast((p) => startedBy(p.since, s))?.plan;
    if (!plan) return false;
    return plan.model === 'weekly' ? s.workoutId !== null && weekdayPlan(plan, date)?.workoutId === s.workoutId : s.planId === plan.planId && s.planPosition !== null;
  }));
};

/**
 * What the plan at the end of the day asked for. A plan changed during the day does not undo the workout already done:
 * it still counts when it was the one of the plan in force at that moment.
 */
export const trainingDay = (t: MemberTraining, date: string): TrainingDay | null => {
  const day = dayByThePlanAtItsEnd(t, date);
  if (!day || day.done) return day;
  const done = doneByThePlanOfTheMoment(t, date);
  return done ? { required: true, workoutId: done.workoutId, time: null, done } : day;
};

const dayByThePlanAtItsEnd = (t: MemberTraining, date: string): TrainingDay | null => {
  const { since, plan } = inForce(t, date);
  if (!plan) return null;
  const done = completedOn(t, date);

  if (plan.model === 'weekly') {
    const day = weekdayPlan(plan, date);
    const workoutId = day?.workoutId ?? null;
    return {
      required: workoutId !== null,
      workoutId,
      time: workoutId ? (day?.time ?? null) : null,
      done: workoutId ? done.find((s) => s.workoutId === workoutId) : undefined,
    };
  }

  // Cycle: the days are free (RN-SAU-TREINO-010). Doing the next workout makes the day a workout day, also ahead of time.
  const ofPlan = (s: SessionHeader) => s.planId === plan.planId && s.planPosition !== null;
  const fulfilled = latest(done.filter(ofPlan));
  if (fulfilled) return { required: true, workoutId: fulfilled.workoutId, time: null, done: fulfilled };

  const earlier = t.sessions.filter((s) => s.status === 'completed' && ofPlan(s) && dateOf(t, s) < date);
  const inPeriod = latest(earlier.filter((s) => startedBy(since, s)));
  const lastPosition = date >= t.today && t.active ? t.active.lastPosition : (inPeriod?.planPosition ?? plan.lastPosition);
  const next = nextInCycle(plan.cycle ?? [], lastPosition);
  if (!next) return { required: false, workoutId: null, time: null, done: undefined };
  const last = latest(earlier);
  const due = !last || daysBetween(dateOf(t, last), date) > next.restSuggestedBefore;
  return { required: due, workoutId: next.workoutId, time: null, done: undefined };
};

export type TodayState = 'no_plan' | 'rest' | 'scheduled' | 'in_progress' | 'done';

export interface TodayWorkout {
  readonly state: TodayState;
  readonly workoutId: string | null;
  readonly time: string | null;
  readonly session: SessionHeader | undefined;
}

/** Today's workout (RN-INI-PAINEL-005). An open session only counts today, and only of the workout of the plan. */
export const todayWorkout = (t: MemberTraining, date: string): TodayWorkout => {
  const day = trainingDay(t, date);
  if (!day) return { state: 'no_plan', workoutId: null, time: null, session: undefined };
  if (day.done) return { state: 'done', workoutId: day.workoutId, time: day.time, session: day.done };
  const open = date === t.today && day.workoutId !== null ? t.sessions.find((s) => s.status === 'in_progress' && s.workoutId === day.workoutId) : undefined;
  if (open) return { state: 'in_progress', workoutId: day.workoutId, time: day.time, session: open };
  // A rest day of a cycle names the next workout: only the phone knows that it was started there, ahead of time (ADR-0038).
  if (!day.required) return { state: 'rest', workoutId: day.workoutId, time: null, session: undefined };
  return { state: 'scheduled', workoutId: day.workoutId, time: day.time, session: undefined };
};
