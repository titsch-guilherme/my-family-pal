// Shared shapes of the workouts module (module 03: capacidades exercicios, treinos e execucao-de-treino). They follow
// codigo/contratos/health (QRY-SearchExercises, QRY-GetExercise, QRY-GetWorkout, QRY-GetWorkoutPlan,
// QRY-GetExerciseHistory, QRY-ListPersonalRecords, QRY-GetActiveWorkoutSession…). Pure (R2): no React, HTTP or browser.

export type Muscle =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'forearms' | 'abs' | 'lower_back' | 'glutes' | 'quadriceps' | 'hamstrings' | 'calves' | 'full_body' | 'cardio';
export type Equipment = 'barbell' | 'dumbbell_pair' | 'dumbbell_single' | 'machine' | 'cable' | 'kettlebell' | 'band' | 'bodyweight' | 'other';
export type LogType = 'weight_reps' | 'reps' | 'duration' | 'distance_duration';
/** How the time of an exercise done by time is counted (RN-SAU-EXERCICIO-010). */
export type TimerMode = 'countdown' | 'stopwatch';

/**
 * The timer mode of an exercise: none when it is not done by time, always the stopwatch for distance and time, and the
 * countdown for the ones by duration saved before the mode existed (RN-SAU-EXERCICIO-010).
 */
export const timerModeOf = (e: { readonly logType: LogType; readonly timerMode?: TimerMode }): TimerMode | null =>
  e.logType === 'distance_duration' ? 'stopwatch' : e.logType === 'duration' ? (e.timerMode ?? 'countdown') : null;
export type ExerciseOrigin = 'base' | 'family';
export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type RecordKind = 'max_load' | 'max_estimated_1rm' | 'max_reps' | 'max_session_volume';

export const MUSCLES: ReadonlyArray<Muscle> = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms', 'abs', 'lower_back', 'glutes', 'quadriceps', 'hamstrings', 'calves', 'full_body', 'cardio'];
export const EQUIPMENT: ReadonlyArray<Equipment> = ['barbell', 'dumbbell_pair', 'dumbbell_single', 'machine', 'cable', 'kettlebell', 'band', 'bodyweight', 'other'];

/* ------------------------------------------------------------------------------------------ household */

export type MemberKind = 'adult' | 'dependent';

export interface Member {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: MemberKind;
  readonly hasLinkedAccount: boolean;
  /** The viewer is this dependent's guardian. */
  readonly isGuardianOf: boolean;
}

/** Who is looking and whose workouts they may open (GetMyContext + ListFamilyMembers of the family service). */
export interface Household {
  readonly familyId: string;
  readonly viewerMemberId: string;
  readonly viewerKind: MemberKind;
  readonly members: ReadonlyArray<Member>;
  /** The service could not answer now, and this is an earlier read: who has just joined the family may be missing. */
  readonly stale?: true;
}

/** Members whose workouts the viewer may see and manage: self, other adults (read), dependents under guard (RF-SAU-TREINO-008). */
export const memberById = (h: Household, memberId: string | null | undefined): Member | undefined => h.members.find((m) => m.memberId === memberId);

/* ------------------------------------------------------------------------------------------ exercises */

export interface ExerciseSummary {
  readonly exerciseId: string;
  readonly origin: ExerciseOrigin;
  readonly name: string;
  readonly primaryMuscles: ReadonlyArray<Muscle>;
  /** In QRY-SearchExercises v1 items since ADR-0076 (optional): the muscle filter looks at it too. */
  readonly secondaryMuscles?: ReadonlyArray<Muscle>;
  readonly equipment: Equipment;
  readonly logType: LogType;
  /** Only in the ones done by time; read it with `timerModeOf`. */
  readonly timerMode?: TimerMode;
  readonly lastUsedAt?: string | null;
  /** Synonyms in the app's language and the curated flag (ADR-0076): the text search ranks with them. */
  readonly synonyms?: ReadonlyArray<string>;
  readonly curated?: boolean;
}

/** The muscles an exercise works, to sum up a workout. */
export type ExerciseMuscles = Pick<ExerciseSummary, 'primaryMuscles' | 'secondaryMuscles'>;

export interface Exercise extends ExerciseSummary {
  readonly secondaryMuscles: ReadonlyArray<Muscle>;
  readonly steps?: ReadonlyArray<string>;
  readonly illustration?: string | null;
  readonly status: 'active' | 'inactive';
  readonly createdBy?: string | null;
  /** The family's video of the exercise; null or absent without one (RF-SAU-EXERCICIO-007). */
  readonly video?: ExerciseVideo | null;
}

/** A YouTube link the family keeps in an exercise, the library's or its own (RN-SAU-EXERCICIO-009). */
export interface ExerciseVideo {
  readonly url: string;
  /** Member who added or changed it. */
  readonly addedBy: string;
  readonly addedAt: string;
}

export interface ExerciseSearch {
  readonly memberId?: string;
  readonly text?: string;
  readonly muscle?: Muscle;
  readonly equipment?: Equipment;
  /** Swap: exercises that work the same muscles first (RF-SAU-TREINO-014). */
  readonly similarTo?: string;
  readonly locale?: 'pt-BR' | 'en-US';
}

export interface NewCustomExercise {
  readonly name: string;
  readonly primaryMuscles: ReadonlyArray<Muscle>;
  readonly secondaryMuscles: ReadonlyArray<Muscle>;
  readonly equipment: Equipment;
  readonly logType: LogType;
  readonly timerMode?: TimerMode;
  readonly duplicatedFrom?: string;
}

/* ------------------------------------------------------------------------------------------- sets */

/** Target of one set in a workout (RF-SAU-TREINO-011): reps or duration by the log type, optional load. */
export interface SetTarget {
  readonly reps?: number;
  readonly durationSeconds?: number;
  readonly loadKg?: number;
}

/** A set done in a session (RN-SAU-EXECUCAO-003). */
export interface DoneSet {
  readonly setIndex: number;
  readonly reps?: number;
  readonly durationSeconds?: number;
  readonly distanceMeters?: number;
  readonly loadKg?: number;
  readonly completedAt?: string;
}

/** Epley estimate of the one-repetition maximum, shown always as "estimated" (RN-SAU-EXERCICIO-005). */
export const estimatedOneRepMax = (loadKg: number, reps: number): number => (reps <= 1 ? loadKg : Math.round(loadKg * (1 + reps / 30) * 10) / 10);

/** Orders two ISO instants. They may come with different offsets, so their text does not tell which one is first. */
export const compareInstants = (a: string, b: string): number => Date.parse(a) - Date.parse(b);

/* ------------------------------------------------------------------------------------------ workouts */

export interface WorkoutExercise {
  readonly exerciseId: string;
  readonly exerciseName: string;
  readonly logType: LogType;
  readonly timerMode?: TimerMode;
  readonly equipment: Equipment;
  readonly sets: ReadonlyArray<SetTarget>;
  readonly restSeconds: number;
  /** Consecutive exercises with the same group form a superset (RF-SAU-TREINO-013). */
  readonly supersetGroup?: number | null;
  readonly note?: string;
}

export interface Workout {
  readonly workoutId: string;
  readonly memberId: string;
  readonly name: string;
  readonly estimatedMinutes: number;
  readonly estimatedMinutesSource: 'manual' | 'calculated';
  readonly exercises: ReadonlyArray<WorkoutExercise>;
  readonly copiedFrom?: string | null;
  readonly updatedAt: string;
  /** Grows with each edit; absent in answers of an older service. */
  readonly version?: number;
}

export interface WorkoutSummary {
  readonly workoutId: string;
  readonly name: string;
  readonly exerciseCount: number;
  readonly estimatedMinutes: number;
  readonly lastSessionAt: string | null;
  readonly inActivePlan: boolean;
}

export interface PlanDay {
  readonly weekday: Weekday;
  /** null = rest day. */
  readonly workoutId: string | null;
  readonly time?: string | null;
}

export interface Plan {
  readonly planId: string;
  readonly name: string;
  readonly model: 'weekly' | 'cycle';
  readonly days?: ReadonlyArray<PlanDay>;
  /** Structure model (RF-SAU-TREINO-010): positions in order, null = rest. */
  readonly cycle?: ReadonlyArray<{ readonly workoutId: string | null }>;
  /** Who built the plan ("montado por Guilherme" for a dependent's plan): a member id, or `TEAM_AUTHOR`. */
  readonly createdBy?: string | null;
}

/** The author the service gives, by name instead of a member id, for a plan the team built (RN-BKO-API-004). */
export const TEAM_AUTHOR = 'Equipe My Family Pal';

export interface PlanView {
  readonly active: Plan | null;
  readonly next: { readonly position?: number | null; readonly weekday?: string | null; readonly workoutId: string; readonly workoutName: string; readonly restSuggestedBefore?: number } | null;
  readonly inactivePlans: ReadonlyArray<{ readonly planId: string; readonly name: string; readonly model: 'weekly' | 'cycle' }>;
}

/** A plan as the plans screen shows it (QRY-ListWorkoutPlans, RF-SAU-TREINO-018). */
export interface PlanSummary {
  readonly planId: string;
  readonly memberId: string;
  readonly name: string;
  readonly model: 'weekly' | 'cycle';
  /** Days of the cycle (7 in a weekly plan), with how many have a workout and how many are rest. */
  readonly days: number;
  readonly workouts: number;
  readonly rests: number;
  readonly updatedAt: string;
  /** Cycle positions in order, or the 7 days of a weekly plan; `workoutId` null = rest. */
  readonly positions: ReadonlyArray<{ readonly weekday?: Weekday; readonly workoutId: string | null; readonly workoutName?: string; readonly exerciseCount?: number }>;
}

export interface FreeWorkout {
  readonly workoutId: string;
  readonly name: string;
  readonly exerciseCount: number;
  readonly estimatedMinutes: number;
  readonly lastSessionAt: string | null;
}

/** The plans screen: the member's active plan, the family's saved plans the viewer may see and the free workouts. */
export interface PlansView {
  readonly active: PlanSummary | null;
  readonly saved: ReadonlyArray<PlanSummary>;
  readonly freeWorkouts: ReadonlyArray<FreeWorkout>;
}

/* ------------------------------------------------------------------------------------ history, records */

export interface ExerciseHistoryItem {
  readonly sessionId: string;
  readonly performedAt: string;
  /** Workout name of the session (shown in the list: "9 de dezembro · Puxar 1"); not in QRY-GetExerciseHistory v1. */
  readonly workoutName?: string | null;
  readonly sets: ReadonlyArray<DoneSet>;
  readonly estimatedOneRepMaxKg: number | null;
  readonly volumeKg: number;
  readonly note?: string;
}

export interface PersonalRecord {
  readonly exerciseId: string;
  readonly exerciseName: string;
  readonly kind: RecordKind;
  readonly value: number;
  readonly unit: 'kg' | 'reps';
  readonly sessionId: string;
  readonly achievedAt: string;
  /** Detail shown under the value ("14 kg × 12"); derived by the service from the session. */
  readonly detail?: { readonly loadKg?: number; readonly reps?: number } | null;
}
