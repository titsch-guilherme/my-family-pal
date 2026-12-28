// Answer of CMD-FinishWorkoutSession (`x-result` of FinishWorkoutSession.v1.json): the summary of the saved session
// (RF-SAU-EXECUCAO-007) and the next workout of the plan (RN-SAU-EXECUCAO-008). Same rules as the query side's
// GetWorkoutSessionSummary and GetWorkoutPlan, computed on the documents the command already holds.
import { baseExercise, type Locale, type MuscleGroup } from './catalogs.ts';
import { compareInstants, localDateOf, type LocalNow } from './local-date.ts';
import { WEEKDAYS, type Plan, type Session, type SessionExercise, type SessionSet, type Weekday } from './model.ts';
import { doneSets, volumeKg } from './sessions.ts';
import type { Work } from './work.ts';

const done = (set: SessionSet): boolean => set.completedAt !== undefined;

/** Epley 1RM of a set (RN-SAU-EXERCICIO-006): load > 0 and 1 to 12 reps, rounded to 0.5 kg; per dumbbell for a pair. */
const oneRepMax = (set: SessionSet): number | null => {
  if (!set.loadKg || set.loadKg <= 0 || !set.reps || set.reps < 1 || set.reps > 12) return null;
  const value = set.reps === 1 ? set.loadKg : set.loadKg * (1 + set.reps / 30);
  return Math.round(value * 2) / 2;
};

const exerciseVolume = (e: SessionExercise): number =>
  Math.round(e.sets.filter(done).reduce((sum, s) => sum + (s.loadKg ?? 0) * (s.reps ?? 0), 0) * (e.equipment === 'dumbbell_pair' ? 2 : 1) * 10) / 10;

type RecordKind = 'max_load' | 'max_estimated_1rm' | 'max_reps' | 'max_session_volume';

export interface SessionRecord {
  readonly exerciseId: string;
  readonly exerciseName: string;
  readonly kind: RecordKind;
  readonly value: number;
  readonly unit: 'kg' | 'reps';
  readonly sessionId: string;
  readonly achievedAt: string;
}

const bestOf = (e: SessionExercise): Partial<Record<RecordKind, number>> => {
  const sets = e.sets.filter(done);
  const loads = e.logType === 'weight_reps' ? sets.map((s) => s.loadKg ?? 0).filter((v) => v > 0) : [];
  const reps = sets.map((s) => s.reps ?? 0).filter((v) => v > 0);
  const orms = e.logType === 'weight_reps' ? sets.map(oneRepMax).filter((v): v is number => v !== null) : [];
  const volume = e.logType === 'weight_reps' ? exerciseVolume(e) : 0;
  return {
    ...(loads.length > 0 ? { max_load: Math.max(...loads) } : {}),
    ...(orms.length > 0 ? { max_estimated_1rm: Math.max(...orms) } : {}),
    ...(reps.length > 0 ? { max_reps: Math.max(...reps) } : {}),
    ...(volume > 0 ? { max_session_volume: volume } : {}),
  };
};

/**
 * Records the session set (RN-SAU-EXERCICIO-007): from the second session of an exercise on, a value that beats every
 * previous session of the member.
 */
const recordsOf = (sessions: ReadonlyArray<Session>, sessionId: string): Array<Omit<SessionRecord, 'exerciseName'>> => {
  const best = new Map<string, Partial<Record<RecordKind, number>>>();
  const seen = new Map<string, number>();
  const records: Array<Omit<SessionRecord, 'exerciseName'>> = [];
  const ordered = sessions
    .filter((s) => s.status === 'completed')
    .sort((a, b) => compareInstants(a.performedAt, b.performedAt) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  for (const session of ordered) {
    for (const e of session.exercises) {
      if (!e.sets.some(done)) continue;
      const count = (seen.get(e.exerciseId) ?? 0) + 1;
      seen.set(e.exerciseId, count);
      const previous = best.get(e.exerciseId) ?? {};
      const current = bestOf(e);
      const next = { ...previous };
      for (const kind of Object.keys(current) as RecordKind[]) {
        const value = current[kind] as number;
        const before = previous[kind];
        if (count > 1 && (before === undefined || value > before) && session.id === sessionId) {
          records.push({ exerciseId: e.exerciseId, kind, value, unit: kind === 'max_reps' ? 'reps' : 'kg', sessionId: session.id, achievedAt: session.performedAt });
        }
        if (before === undefined || value > before) next[kind] = value;
      }
      best.set(e.exerciseId, next);
    }
  }
  return records;
};

/**
 * Next workout of the active plan (RN-SAU-TREINO-005, -010): cycle, the first workout after the last one done;
 * weekly, the next day with a workout from now on, on the client's local calendar (B4, DEC-120). Today's slot is
 * already done when the member completed that workout today, so the workout just finished is never the next (B9).
 */
export const nextWorkoutId = (plan: Plan | undefined, local: LocalNow, doneToday: ReadonlySet<string>): string | null => {
  if (!plan) return null;
  if (plan.model === 'cycle') {
    const cycle = plan.cycle ?? [];
    const start = plan.lastPosition === null ? 0 : plan.lastPosition + 1;
    for (let step = 0; step < cycle.length; step += 1) {
      const workoutId = cycle[(start + step) % cycle.length]?.workoutId;
      if (workoutId) return workoutId;
    }
    return null;
  }
  const days = plan.days ?? [];
  // Steps 0 (today) to 7 (the same weekday next week, for a plan whose only workout is today's).
  for (let step = 0; step <= 7; step += 1) {
    const weekday = WEEKDAYS[(local.weekday + step) % 7] as Weekday;
    const day = days.find((d) => d.weekday === weekday);
    if (!day?.workoutId) continue;
    if (step === 0 && ((day.time && day.time < local.time) || doneToday.has(day.workoutId))) continue;
    return day.workoutId;
  }
  return null;
};

/** Workouts the member completed today (local date of `performedAt`). */
export const workoutsDoneToday = (sessions: ReadonlyArray<Session>, local: LocalNow, timeZone: string): Set<string> =>
  new Set(
    sessions
      .filter((s) => s.status === 'completed' && s.workoutId !== null && localDateOf(s.performedAt, timeZone) === local.date)
      .map((s) => s.workoutId as string),
  );

export interface FinishSummary {
  readonly durationMinutes: number;
  readonly setCount: number;
  readonly volumeKg: number;
  readonly musclesPrimary: ReadonlyArray<MuscleGroup>;
  readonly musclesSecondary: ReadonlyArray<MuscleGroup>;
  readonly records: ReadonlyArray<SessionRecord>;
  readonly nextWorkoutId: string | null;
  readonly workoutUpdated: boolean;
  readonly createdWorkoutId: string | null;
}

/** Summary of a saved session with the member's sessions and plan as the command holds them after saving. */
export const finishSummary = (work: Work, session: Session, locale: Locale, taken: Pick<FinishSummary, 'workoutUpdated' | 'createdWorkoutId'>): FinishSummary => {
  const worked = session.exercises.filter((e) => e.sets.some(done));
  const primary = [...new Set(worked.flatMap((e) => e.primaryMuscles))];
  const secondary = [...new Set(worked.flatMap((e) => e.secondaryMuscles))].filter((m) => !primary.includes(m));
  const nameOf = (exerciseId: string): string => {
    const e = session.exercises.find((x) => x.exerciseId === exerciseId);
    return e?.exerciseName ?? baseExercise(exerciseId)?.name[locale] ?? work.get('EXERCISE', exerciseId)?.name ?? exerciseId;
  };
  const records = recordsOf(work.all('SESSION', session.memberId), session.id).map((r) => ({ ...r, exerciseName: nameOf(r.exerciseId) }));
  const plan = work.all('PLAN', session.memberId).find((p) => p.active);
  const local = work.local;
  const doneToday = workoutsDoneToday(work.all('SESSION', session.memberId), local, work.ctx.timeZone);
  return {
    durationMinutes: session.durationMinutes ?? 0,
    setCount: doneSets(session),
    volumeKg: volumeKg(session),
    musclesPrimary: primary,
    musclesSecondary: secondary,
    records,
    nextWorkoutId: nextWorkoutId(plan, local, doneToday),
    workoutUpdated: taken.workoutUpdated,
    createdWorkoutId: taken.createdWorkoutId,
  };
};
