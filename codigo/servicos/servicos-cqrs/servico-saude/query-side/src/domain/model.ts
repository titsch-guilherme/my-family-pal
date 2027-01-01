import type { Equipment, LogType, MuscleGroup, TimerMode } from './catalogs.ts';

// Write model of servico-saude (03-arquitetura/01-sistema/04-dados). Each document is its own consistency unit
// (optimistic `version`); a command commits all the documents it changed, the outbox and the idempotency record in
// one transaction. Values are stored in SI (kg, cm, mm, %, m, s; PQ-147). Health data: never in events or logs.

/** Whether an operator blocked an account or a family (RN-BKO-ACAO-003), with a delivery guard of its own. */
export interface AccessState {
  readonly blocked: boolean;
  readonly updatedAt: string;
}

/** Member of the family as this service knows it: projection of the identity events (servico-identidade-familia). */
export interface DirectoryMember {
  readonly memberId: string;
  readonly kind: 'adult' | 'dependent';
  /** `null` for dependents. Every active adult is guardian of every dependent (RN-IDF-MEMBRO-004, DIV-015). */
  readonly role: 'admin' | 'member' | null;
  /** Google account linked to the member (adults; dependents with a linked account). */
  readonly userId: string | null;
  readonly status: 'active' | 'pending' | 'removed';
  /** Time of the last identity event applied to this member (out of order delivery guard). */
  readonly updatedAt: string;
  /** The parts of the member that changed before `updatedAt`. */
  readonly partsAt?: Readonly<Partial<Record<'account' | 'role' | 'status', string>>> | undefined;
  /** State of the linked account. */
  readonly access?: AccessState | undefined;
}

export interface FamilyDirectory {
  readonly familyId: string;
  readonly members: ReadonlyArray<DirectoryMember>;
  readonly access?: AccessState | undefined;
}

export type DocKind = 'EXERCISE' | 'WORKOUT' | 'PLAN' | 'SESSION' | 'GOAL' | 'ENTRY' | 'ASSESSMENT' | 'PROFILE' | 'TRAININGDEFAULTS' | 'PLANLOG' | 'VIDEO';

interface DocBase<K extends DocKind> {
  readonly kind: K;
  readonly id: string;
  readonly familyId: string;
  /** Owner member; `null` for documents of the whole family (custom exercises, RN-SAU-EXERCICIO-003). */
  readonly memberId: string | null;
  readonly version: number;
}

/** Custom exercise of the family (RN-SAU-EXERCICIO-002, -003). */
export interface CustomExercise extends DocBase<'EXERCISE'> {
  readonly name: string;
  readonly primaryMuscles: ReadonlyArray<MuscleGroup>;
  readonly secondaryMuscles: ReadonlyArray<MuscleGroup>;
  readonly equipment: Equipment;
  readonly logType: LogType;
  /** How its time is counted; absent in the ones not done by time and in the ones saved before the mode existed. */
  readonly timerMode?: TimerMode;
  readonly duplicatedFrom: string | null;
  /** Member who created it (a dependent edits and deletes only his own). */
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/**
 * The family's execution video of an exercise, base or custom (RN-SAU-EXERCICIO-009); `id` is the exercise's. Taking the
 * video out keeps the document with `video: null`: a removed one leaves a tombstone in the projection, and the family
 * could not add a video to that exercise again.
 */
export interface ExerciseVideo extends DocBase<'VIDEO'> {
  readonly video: { readonly url: string; readonly addedBy: string; readonly addedAt: string } | null;
  readonly updatedBy: string;
  readonly updatedAt: string;
}

/** Target of one set (RN-SAU-TREINO-003, -011). */
export interface TargetSet {
  readonly reps?: number;
  readonly durationSeconds?: number;
  readonly loadKg?: number;
}

export interface WorkoutExercise {
  readonly exerciseId: string;
  readonly sets: ReadonlyArray<TargetSet>;
  /** 0 to 600 s; default 90 s (RN-SAU-TREINO-015). */
  readonly restSeconds: number;
  /** Consecutive exercises with the same group form a superset (RN-SAU-TREINO-013). */
  readonly supersetGroup: number | null;
  readonly note?: string;
}

export interface Workout extends DocBase<'WORKOUT'> {
  readonly memberId: string;
  readonly name: string;
  /** Informed by hand; prevails over the calculated duration (RN-SAU-TREINO-015). */
  readonly estimatedMinutes: number | null;
  readonly exercises: ReadonlyArray<WorkoutExercise>;
  /** Author of the creation and of the last change, member ids (RN-SAU-TREINO-008: no delegation, author recorded). */
  readonly createdBy: string;
  readonly updatedBy: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  /** Copy origin (RN-SAU-TREINO-016). */
  readonly copiedFrom: string | null;
  readonly copiedFromMemberId: string | null;
}

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export const WEEKDAYS: ReadonlyArray<Weekday> = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export interface PlanDay {
  readonly weekday: Weekday;
  readonly workoutId: string | null;
  readonly time?: string | null;
}

export interface PlanPosition {
  readonly workoutId: string | null;
}

/** Workout plan of a member (RN-SAU-TREINO-005, -010): at most one active. */
export interface Plan extends DocBase<'PLAN'> {
  readonly memberId: string;
  readonly name: string;
  readonly model: 'weekly' | 'cycle';
  readonly days: ReadonlyArray<PlanDay> | null;
  readonly cycle: ReadonlyArray<PlanPosition> | null;
  readonly active: boolean;
  /** Last cycle position done (0-based); `null` before the first session (RN-SAU-TREINO-010). */
  readonly lastPosition: number | null;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly copiedFrom: string | null;
}

/** The plan a member followed from `since` on, until the next period (RN-INI-PAINEL-009). */
export interface PlanPeriod {
  /** `null`: since the beginning (the plan in force when the log started). */
  readonly since: string | null;
  /** `null`: no active plan. */
  readonly plan: {
    readonly planId: string;
    readonly model: Plan['model'];
    readonly days: Plan['days'];
    readonly cycle: Plan['cycle'];
    /** Last cycle position done when the period started; `null` in the first period (unknown or none). */
    readonly lastPosition: number | null;
  } | null;
}

/**
 * Plans in force over time (id = memberId): the Home counts each past day by the plan in force on it, also after the
 * plan was changed, archived or deleted (RN-INI-PAINEL-009, DEC-318). Oldest period first. Absent until the first
 * change after the log exists: until then the active plan is the one of every past day.
 */
export interface PlanLog extends DocBase<'PLANLOG'> {
  readonly memberId: string;
  readonly periods: ReadonlyArray<PlanPeriod>;
}

export interface SessionSet {
  readonly setIndex: number;
  readonly reps?: number;
  readonly durationSeconds?: number;
  readonly distanceMeters?: number;
  readonly loadKg?: number;
  /** Present when the set was done (guided session); every set of a quick log is done. */
  readonly completedAt?: string;
}

/** Exercise of a session: copy of the workout's at the start (RN-SAU-EXECUCAO-002) plus the attributes of the time. */
export interface SessionExercise {
  readonly exerciseId: string;
  /** Name of the custom exercise at the time (RN-SAU-TREINO-006); base exercises are named from the catalog. */
  readonly exerciseName?: string;
  readonly logType: LogType;
  readonly equipment: Equipment;
  readonly primaryMuscles: ReadonlyArray<MuscleGroup>;
  readonly secondaryMuscles: ReadonlyArray<MuscleGroup>;
  readonly sets: ReadonlyArray<SessionSet>;
  readonly targets: ReadonlyArray<TargetSet>;
  readonly restSeconds: number;
  readonly supersetGroup: number | null;
  readonly note?: string;
  readonly skipped?: boolean;
  /** Exercise of the workout this one was done in place of today; null when it was added today; absent when the client did not say (DIV-166). */
  readonly replacesExerciseId?: string | null;
  /** Swapped after some of its sets: it stays with those, and the exercise that took its place comes later (RN-SAU-EXECUCAO-006). */
  readonly replaced?: boolean;
}

export interface Session extends DocBase<'SESSION'> {
  readonly memberId: string;
  /** `in_progress` (guided, kept in the service for the web-app and the assistant, ADR-0038) or `completed`. */
  readonly status: 'in_progress' | 'completed';
  readonly mode: 'quick' | 'guided';
  /** `null`: free workout (RN-SAU-EXECUCAO-002). */
  readonly workoutId: string | null;
  /** Name of the workout at the time (RN-SAU-TREINO-006). */
  readonly workoutName: string | null;
  /**
   * Version of the workout the session copied: an edit after it is a newer version (DIV-2349). Absent in sessions of
   * before it and in a free workout.
   */
  readonly workoutVersion?: number;
  readonly startedAt: string;
  readonly finishedAt: string | null;
  readonly performedAt: string;
  readonly durationMinutes: number | null;
  readonly exercises: ReadonlyArray<SessionExercise>;
  readonly note?: string;
  /** Member who registered (RN-SAU-EXECUCAO-011). */
  readonly recordedBy: string;
  readonly lastActivityAt: string;
  /** Paused time already over, in seconds: out of the duration (RN-SAU-EXECUCAO-014). */
  readonly pausedSeconds?: number;
  /** Start of the pause now running; null or absent while the workout runs. */
  readonly pausedAt?: string | null;
  /** Draft revision (web-app sends the whole draft, RN-SAU-EXECUCAO-010). */
  readonly revision: number;
  /** Active plan when the session was saved and the cycle position it fulfilled (RN-SAU-TREINO-010). */
  readonly planId: string | null;
  readonly planPosition: number | null;
  /** Last time this session was taken to its workout from the saved summary (RN-SAU-EXECUCAO-018). */
  readonly takenToWorkoutAt?: string;
  /** Workout created from this free session: it is created once (RN-SAU-EXECUCAO-018). */
  readonly savedAsWorkoutId?: string;
  readonly createdAt: string;
}

/** What the Home counts a session by (`GetHomeHealthSummary`): everything but the exercises and sets, most of its size. */
export const SESSION_HEADER = ['id', 'memberId', 'status', 'workoutId', 'workoutName', 'performedAt', 'createdAt', 'planId', 'planPosition'] as const;
export type SessionHeader = Pick<Session, (typeof SESSION_HEADER)[number]>;

export type GoalType = 'body_weight' | 'body_measure' | 'performance';
export type GoalStatus = 'active' | 'completed' | 'archived';

export interface Goal extends DocBase<'GOAL'> {
  readonly memberId: string;
  readonly type: GoalType;
  readonly measureId: string | null;
  readonly performanceName: string | null;
  readonly unit: string;
  /** `null`: the client did not send a title; the query side shows the generated one. */
  readonly title: string | null;
  readonly initialValue: number;
  readonly targetValue: number;
  readonly deadline: string | null;
  readonly status: GoalStatus;
  readonly initialEntryId: string;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  /**
   * Last change of state (complete, archive, reactivate); the creation instant while the state never changed. Absent in
   * goals written before DEC-050: read as `createdAt` (`statusChangedAtOf`).
   */
  readonly statusChangedAt?: string;
}

/** Instant of the goal's last change of state (DEC-050): `createdAt` for goals written before the field existed. */
export const statusChangedAtOf = (goal: Goal): string => goal.statusChangedAt ?? goal.createdAt;

export type EntrySource = 'manual' | 'assessment' | 'estimated_from_skinfolds' | 'goal_initial';

export interface ProgressEntry extends DocBase<'ENTRY'> {
  readonly memberId: string;
  readonly measureId: string | null;
  readonly performanceName: string | null;
  readonly unit: string;
  readonly value: number;
  readonly date: string;
  readonly note?: string;
  readonly source: EntrySource;
  readonly assessmentId: string | null;
  /** Goals the entry counts for: the active goals of the measure when it was recorded (RN-SAU-PROGRESSO-008). */
  readonly goalIds: ReadonlyArray<string>;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly editedBy: string | null;
  readonly editedAt: string | null;
}

export interface BodyAssessment extends DocBase<'ASSESSMENT'> {
  readonly memberId: string;
  readonly protocolId: string | null;
  readonly date: string;
  readonly entryIds: ReadonlyArray<string>;
  readonly hasEstimate: boolean;
  readonly note?: string;
  readonly createdBy: string;
  readonly createdAt: string;
}

export type HealthSex = 'male' | 'female';

/**
 * Health profile of an adult member (RN-SAU-PROGRESSO-011, DEC-121): optional data used only in calculations (estimated
 * body fat, suggested nutrition goal). The document id is the member id; dependents have none. `null`: not informed.
 */
export interface HealthProfile extends DocBase<'PROFILE'> {
  readonly memberId: string;
  readonly sex: HealthSex | null;
  readonly birthDate: string | null;
  readonly heightCm: number | null;
  /** Id of `activityLevels` in the nutrition goals catalog (`_artefatos/catalogo-de-objetivos-nutricionais`). */
  readonly activityLevel: string | null;
  readonly restingEnergyKcal: number | null;
  readonly updatedBy: string;
  readonly updatedAt: string;
}

/**
 * Set defaults of a member (RN-SAU-TREINO-019, DEC-1150): what a new exercise gets in that member's workouts. The
 * document id is the member id. A member who never changed them has none, and the defaults of the app apply.
 */
export interface TrainingDefaults extends DocBase<'TRAININGDEFAULTS'> {
  readonly memberId: string;
  readonly sets: number;
  readonly reps: number;
  /** Per set, in exercises by time. */
  readonly durationSeconds: number;
  readonly restSeconds: number;
  readonly updatedBy: string;
  readonly updatedAt: string;
}

export type AnyDoc = CustomExercise | Workout | Plan | Session | Goal | ProgressEntry | BodyAssessment | HealthProfile | TrainingDefaults | PlanLog | ExerciseVideo;
export interface DocMap {
  readonly EXERCISE: CustomExercise;
  readonly WORKOUT: Workout;
  readonly PLAN: Plan;
  readonly SESSION: Session;
  readonly GOAL: Goal;
  readonly ENTRY: ProgressEntry;
  readonly ASSESSMENT: BodyAssessment;
  readonly PROFILE: HealthProfile;
  readonly TRAININGDEFAULTS: TrainingDefaults;
  readonly PLANLOG: PlanLog;
  readonly VIDEO: ExerciseVideo;
}

export interface DocKey {
  readonly kind: DocKind;
  readonly id: string;
}

export const DEFAULT_REST_SECONDS = 90;
/** What a new exercise gets when the member never set their own defaults (RN-SAU-TREINO-015, DEC-645). */
export const APP_TRAINING_DEFAULTS = { sets: 3, reps: 12, durationSeconds: 60, restSeconds: DEFAULT_REST_SECONDS } as const;
