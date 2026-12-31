import { baseExercise, BASE_EXERCISES, timerModeOf, type Equipment, type Locale, type LogType, type MuscleGroup, type TimerMode } from './catalogs.ts';
import type { BodyAssessment, CustomExercise, Goal, Plan, ProgressEntry, Session, SessionExercise, SessionSet, Weekday, Workout } from './model.ts';
import { WEEKDAYS } from './model.ts';
import { compareInstants, localDateOf, type LocalNow } from './local-date.ts';

// Values derived on reading (never stored): estimated duration, estimated 1RM, volume, records, goal progress and the
// next workout of the plan. Pure functions over the read model.

/** An exercise of the library as the reader sees it (base from the catalog in the reader's language, or the family's). */
export interface LibraryExercise {
  readonly exerciseId: string;
  readonly origin: 'base' | 'family';
  readonly name: string;
  readonly synonyms: ReadonlyArray<string>;
  readonly primaryMuscles: ReadonlyArray<MuscleGroup>;
  readonly secondaryMuscles: ReadonlyArray<MuscleGroup>;
  readonly equipment: Equipment;
  readonly logType: LogType;
  /** How its time is counted; absent when it is not done by time (RN-SAU-EXERCICIO-002). */
  readonly timerMode?: TimerMode;
  readonly status: 'active' | 'inactive';
  readonly steps: ReadonlyArray<string>;
  readonly illustration: string | null;
  readonly createdBy: string | null;
  /** One of the curated exercises of the catalog (ADR-0076). */
  readonly curated: boolean;
}

const timerModeIn = (e: Pick<LibraryExercise, 'logType' | 'timerMode'>): Pick<LibraryExercise, 'timerMode'> => {
  const timerMode = timerModeOf(e.logType, e.timerMode);
  return timerMode ? { timerMode } : {};
};

export const fromBase = (id: string, locale: Locale): LibraryExercise | undefined => {
  const base = baseExercise(id);
  if (!base) return undefined;
  return {
    exerciseId: base.id,
    origin: 'base',
    name: base.name[locale],
    synonyms: base.synonyms[locale],
    primaryMuscles: base.primaryMuscles,
    secondaryMuscles: base.secondaryMuscles,
    equipment: base.equipment,
    logType: base.logType,
    ...timerModeIn(base),
    status: base.status,
    steps: base.steps[locale],
    illustration: base.illustration,
    createdBy: null,
    curated: base.source === undefined,
  };
};

export const fromCustom = (c: CustomExercise): LibraryExercise => ({
  exerciseId: c.id,
  origin: 'family',
  name: c.name,
  synonyms: [],
  primaryMuscles: c.primaryMuscles,
  secondaryMuscles: c.secondaryMuscles,
  equipment: c.equipment,
  logType: c.logType,
  ...timerModeIn(c),
  status: 'active',
  steps: [],
  illustration: null,
  createdBy: c.createdBy,
  curated: false,
});

/** The whole library: active base exercises and the family's own (RN-SAU-EXERCICIO-001, -003). */
export const library = (customs: ReadonlyArray<CustomExercise>, locale: Locale): LibraryExercise[] => [
  ...BASE_EXERCISES.filter((b) => b.status === 'active').map((b) => fromBase(b.id, locale) as LibraryExercise),
  ...customs.map(fromCustom),
];

/** Name of an exercise in a session or workout: the name of the time for custom ones, else the library's. */
export const exerciseName = (
  exerciseId: string,
  locale: Locale,
  customs: ReadonlyArray<CustomExercise>,
  snapshot?: string,
): string => snapshot ?? fromBase(exerciseId, locale)?.name ?? customs.find((c) => c.id === exerciseId)?.name ?? exerciseId;

/** Case- and accent-insensitive comparison (RN-SAU-EXERCICIO-004). */
export const normalize = (text: string): string =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

export interface SearchInput {
  readonly text?: string;
  readonly muscle?: MuscleGroup;
  readonly equipment?: Equipment;
  /** Only the essential exercises of the base catalog (ADR-0076). */
  readonly curated?: boolean;
  readonly similarTo?: LibraryExercise;
  /** When the member last used each exercise (sessions), for the order. */
  readonly lastUsed: ReadonlyMap<string, string>;
}

/**
 * Search (RN-SAU-EXERCICIO-004, RN-SAU-TREINO-014, ADR-0076): name and synonyms by relevance (`rankByText`: the shared
 * algorithm of `@mfp/contracts/health/exercise-search`, the same the apps run, given by the application layer); muscle as primary or secondary; equipment. Without
 * text: used by the member (most recent first), then alphabetical. `similarTo` (swap) without text follows the order
 * of RN-SAU-TREINO-014 (`rankSwaps`, also shared with the apps); with text, the similarity (same primary muscle, then
 * same equipment) still comes before the relevance.
 */
export type RankByText = (items: ReadonlyArray<LibraryExercise>, text: string, used: ReadonlySet<string>, locale: Locale) => LibraryExercise[];
export type RankSwaps = (items: ReadonlyArray<LibraryExercise>, source: LibraryExercise, locale: Locale) => LibraryExercise[];

export const search = (all: ReadonlyArray<LibraryExercise>, input: SearchInput, locale: Locale, rankByText: RankByText, rankSwaps: RankSwaps): LibraryExercise[] => {
  const filtered = all.filter(
    (e) =>
      (!input.muscle || e.primaryMuscles.includes(input.muscle) || e.secondaryMuscles.includes(input.muscle)) &&
      (!input.equipment || e.equipment === input.equipment) &&
      (!input.curated || e.curated) &&
      e.exerciseId !== input.similarTo?.exerciseId,
  );
  const similarity = (e: LibraryExercise): number => {
    const s = input.similarTo;
    if (!s) return 0;
    const samePrimary = e.primaryMuscles.some((m) => s.primaryMuscles.includes(m));
    return samePrimary ? (e.equipment === s.equipment ? 0 : 1) : e.equipment === s.equipment ? 2 : 3;
  };
  const byUse = (a: LibraryExercise, b: LibraryExercise): number => {
    const ua = input.lastUsed.get(a.exerciseId);
    const ub = input.lastUsed.get(b.exerciseId);
    const order = ua && ub ? compareInstants(ub, ua) : 0;
    if (order !== 0) return order;
    if (ua && !ub) return -1;
    if (!ua && ub) return 1;
    return a.name.localeCompare(b.name, locale);
  };
  const text = input.text?.trim() ?? '';
  if (input.similarTo && !text) return rankSwaps(filtered, input.similarTo, locale);
  const ranked = text
    ? rankByText(filtered, text, new Set(input.lastUsed.keys()), locale)
    : [...filtered].sort(byUse);
  // Relevance (or use) order inside each similarity band: a stable sort keeps it.
  return input.similarTo ? ranked.sort((a, b) => similarity(a) - similarity(b)) : ranked;
};

/**
 * Estimated duration (RN-SAU-TREINO-015): per set 3 s per repetition (or the set's duration) + the rest, + 60 s per
 * exercise; in a superset the summed rest counts once per round. Rounded to minutes (at least 1).
 */
export const estimatedMinutes = (workout: Pick<Workout, 'exercises'>): number => {
  let seconds = 0;
  const groups = new Map<number, Workout['exercises'][number][]>();
  for (const e of workout.exercises) {
    seconds += 60;
    for (const set of e.sets) seconds += set.durationSeconds ?? (set.reps ?? 0) * 3;
    if (e.supersetGroup === null) seconds += e.sets.length * e.restSeconds;
    else groups.set(e.supersetGroup, [...(groups.get(e.supersetGroup) ?? []), e]);
  }
  for (const group of groups.values()) {
    const rounds = Math.max(...group.map((e) => e.sets.length));
    seconds += rounds * group.reduce((sum, e) => sum + e.restSeconds, 0);
  }
  return Math.max(1, Math.round(seconds / 60));
};

const done = (set: SessionSet): boolean => set.completedAt !== undefined;

/** Epley 1RM of a set (RN-SAU-EXERCICIO-006): load > 0 and 1 to 12 reps, rounded to 0.5 kg; per dumbbell for a pair. */
export const oneRepMax = (set: SessionSet): number | null => {
  if (!set.loadKg || set.loadKg <= 0 || !set.reps || set.reps < 1 || set.reps > 12) return null;
  const value = set.reps === 1 ? set.loadKg : set.loadKg * (1 + set.reps / 30);
  return Math.round(value * 2) / 2;
};

/** Volume of an exercise in a session: load × reps of the sets done, × 2 for a pair of dumbbells. */
export const exerciseVolume = (e: Pick<SessionExercise, 'sets' | 'equipment'>): number =>
  Math.round(e.sets.filter(done).reduce((sum, s) => sum + (s.loadKg ?? 0) * (s.reps ?? 0), 0) * (e.equipment === 'dumbbell_pair' ? 2 : 1) * 10) / 10;

export const sessionVolume = (session: Pick<Session, 'exercises'>): number =>
  Math.round(session.exercises.reduce((sum, e) => sum + exerciseVolume(e), 0) * 10) / 10;

export const doneSets = (session: Pick<Session, 'exercises'>): number =>
  session.exercises.reduce((sum, e) => sum + e.sets.filter(done).length, 0);

export const sessionOneRepMax = (e: Pick<SessionExercise, 'sets' | 'logType'>): number | null => {
  if (e.logType !== 'weight_reps') return null;
  const values = e.sets.filter(done).map(oneRepMax).filter((v): v is number => v !== null);
  return values.length > 0 ? Math.max(...values) : null;
};

export type RecordKind = 'max_load' | 'max_estimated_1rm' | 'max_reps' | 'max_session_volume';

export interface PersonalRecord {
  readonly exerciseId: string;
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
  const orm = sessionOneRepMax(e);
  const volume = e.logType === 'weight_reps' ? exerciseVolume(e) : 0;
  return {
    ...(loads.length > 0 ? { max_load: Math.max(...loads) } : {}),
    ...(orm !== null ? { max_estimated_1rm: orm } : {}),
    ...(reps.length > 0 ? { max_reps: Math.max(...reps) } : {}),
    ...(volume > 0 ? { max_session_volume: volume } : {}),
  };
};

const chronological = (sessions: ReadonlyArray<Session>): Session[] =>
  sessions
    .filter((s) => s.status === 'completed')
    .sort((a, b) => compareInstants(a.performedAt, b.performedAt) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));

/**
 * Records of a member (RN-SAU-EXERCICIO-007): from the second session of an exercise on, a value that beats every
 * previous session is a record of that session. Recalculated from the sessions, so editing or deleting a session
 * changes them. Returns every record event in order (the last of each kind is the current one).
 */
export const recordEvents = (sessions: ReadonlyArray<Session>): PersonalRecord[] => {
  const best = new Map<string, Partial<Record<RecordKind, number>>>();
  const seen = new Map<string, number>();
  const events: PersonalRecord[] = [];
  for (const session of chronological(sessions)) {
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
        if (count > 1 && (before === undefined || value > before)) {
          events.push({ exerciseId: e.exerciseId, kind, value, unit: kind === 'max_reps' ? 'reps' : 'kg', sessionId: session.id, achievedAt: session.performedAt });
        }
        if (before === undefined || value > before) next[kind] = value;
      }
      best.set(e.exerciseId, next);
    }
  }
  return events;
};

/**
 * Current records: the best mark of each exercise and kind, with the session where it was first reached, from the second
 * session of the exercise on (RN-SAU-EXERCICIO-007). A mark of the first session that no other beat is the record too,
 * although it was no record event (DIV-220).
 */
export const currentRecords = (sessions: ReadonlyArray<Session>): PersonalRecord[] => {
  const current = new Map<string, PersonalRecord>();
  const seen = new Map<string, number>();
  for (const session of chronological(sessions)) {
    for (const e of session.exercises) {
      if (!e.sets.some(done)) continue;
      seen.set(e.exerciseId, (seen.get(e.exerciseId) ?? 0) + 1);
      for (const [kind, value] of Object.entries(bestOf(e)) as [RecordKind, number][]) {
        const key = `${e.exerciseId}|${kind}`;
        if (value > (current.get(key)?.value ?? 0)) {
          current.set(key, { exerciseId: e.exerciseId, kind, value, unit: kind === 'max_reps' ? 'reps' : 'kg', sessionId: session.id, achievedAt: session.performedAt });
        }
      }
    }
  }
  return [...current.values()].filter((r) => (seen.get(r.exerciseId) ?? 0) > 1);
};

export interface GoalProgress {
  readonly currentValue: number;
  readonly direction: 'decrease' | 'increase';
  readonly percentComplete: number;
  readonly remaining: number;
  readonly targetReached: boolean;
  /**
   * How many entries deleting the goal deletes (`deleteGoal` in the command-side, DEC-121): the ones of a body assessment
   * or that count for another goal stay, so the clients neither announce them nor ask for the reinforced confirmation.
   */
  readonly entryCount: number;
}

const byDate = (a: ProgressEntry, b: ProgressEntry) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);

/** Goal progress (RN-SAU-OBJETIVO-003, -004): current = most recent entry by date; percent clamped and rounded. */
export const goalProgress = (goal: Goal, entries: ReadonlyArray<ProgressEntry>): GoalProgress => {
  const own = entries.filter((e) => e.goalIds.includes(goal.id)).sort(byDate);
  const currentValue = own.at(-1)?.value ?? goal.initialValue;
  const direction = goal.targetValue < goal.initialValue ? 'decrease' : 'increase';
  const ratio = (goal.initialValue - currentValue) / (goal.initialValue - goal.targetValue);
  const targetReached = direction === 'decrease' ? currentValue <= goal.targetValue : currentValue >= goal.targetValue;
  return {
    currentValue,
    direction,
    percentComplete: Math.min(100, Math.max(0, Math.round(ratio * 100))),
    remaining: targetReached ? 0 : Math.round(Math.abs(currentValue - goal.targetValue) * 100) / 100,
    targetReached,
    entryCount: Math.max(1, own.filter((e) => e.assessmentId === null && e.goalIds.length === 1).length),
  };
};

/** Title of a goal without one: target and unit (or the performance name), never a sentence in a fixed language. */
export const goalTitle = (goal: Goal): string => goal.title ?? (goal.performanceName ? `${goal.performanceName}: ${goal.targetValue} ${goal.unit}` : `${goal.targetValue} ${goal.unit}`);

export interface AssessmentSummary {
  readonly assessmentId: string;
  readonly date: string;
  readonly protocolId: string | null;
  readonly measureCount: number;
  readonly estimatedBodyFatPercent: number | null;
}

/**
 * Line of the Medidas screen (RF-SAU-PROGRESSO-007, -008; DEC-050): the measures of the assessment that still exist
 * (an entry can be deleted alone) and the estimated body fat, when the assessment recorded one and it was not deleted.
 */
export const assessmentSummary = (assessment: BodyAssessment, entries: ReadonlyArray<ProgressEntry>): AssessmentSummary => {
  const own = entries.filter((e) => e.assessmentId === assessment.id && assessment.entryIds.includes(e.id));
  return {
    assessmentId: assessment.id,
    date: assessment.date,
    protocolId: assessment.protocolId,
    measureCount: own.filter((e) => e.source === 'assessment').length,
    estimatedBodyFatPercent: own.find((e) => e.source === 'estimated_from_skinfolds')?.value ?? null,
  };
};

/** Newest assessment first: by date, then the last recorded on the same day. */
export const byAssessmentRecency = (a: BodyAssessment, b: BodyAssessment): number =>
  b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);

export interface NextWorkout {
  readonly position?: number | null;
  readonly weekday?: Weekday | null;
  readonly workoutId: string;
  readonly restSuggestedBefore?: number;
}

/** First cycle position with a workout after the last one done, wrapping, and the rest days in between. */
export const nextInCycle = (
  cycle: ReadonlyArray<{ readonly workoutId: string | null }>,
  lastPosition: number | null,
): { readonly position: number; readonly workoutId: string; readonly restSuggestedBefore: number } | null => {
  const start = lastPosition === null ? 0 : lastPosition + 1;
  for (let step = 0; step < cycle.length; step += 1) {
    const position = (start + step) % cycle.length;
    const workoutId = cycle[position]?.workoutId;
    if (workoutId) return { position, workoutId, restSuggestedBefore: step };
  }
  return null;
};

/**
 * Next workout of the active plan (RN-SAU-TREINO-005, -010). Cycle: the first workout position after the last one
 * done, wrapping; the rest days in between are suggested before it. Weekly: the next day with a workout from today on,
 * on the client's local calendar (B4, DEC-120): today included while its time, if any, has not passed and the member
 * has not completed that workout today (B9).
 */
export const nextWorkout = (plan: Plan, local: LocalNow, doneToday: ReadonlySet<string> = new Set()): NextWorkout | null => {
  if (plan.model === 'cycle') {
    return nextInCycle(plan.cycle ?? [], plan.lastPosition);
  }
  const days = plan.days ?? [];
  // Steps 0 (today) to 7 (the same weekday next week, for a plan whose only workout is today's).
  for (let step = 0; step <= 7; step += 1) {
    const weekday = WEEKDAYS[(local.weekday + step) % 7] as Weekday;
    const day = days.find((d) => d.weekday === weekday);
    if (!day?.workoutId) continue;
    if (step === 0 && ((day.time && day.time < local.time) || doneToday.has(day.workoutId))) continue;
    return { weekday, workoutId: day.workoutId };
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

/** Active session left without activity for 6 hours (RF-SAU-EXECUCAO-009): the app asks to finish or discard. */
export const STALE_AFTER_MS = 6 * 60 * 60 * 1000;
export const isStale = (session: Session, now: Date): boolean => now.getTime() - new Date(session.lastActivityAt).getTime() >= STALE_AFTER_MS;
