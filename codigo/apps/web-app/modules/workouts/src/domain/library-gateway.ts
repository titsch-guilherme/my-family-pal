// Outbound port of the exercise library and of workouts and plans (health service: QRY-SearchExercises, QRY-GetExercise,
// QRY-GetExerciseHistory, QRY-ListPersonalRecords, QRY-ListWorkouts, QRY-GetWorkout, QRY-GetWorkoutPlan,
// CMD-CreateCustomExercise, CMD-UpdateCustomExercise, CMD-DeleteCustomExercise, CMD-SetExerciseVideo, CMD-CreateWorkout, CMD-UpdateWorkout,
// CMD-DeleteWorkout, CMD-CopyWorkout, CMD-SetWorkoutPlan, QRY-ListWorkoutPlans, CMD-RemoveWorkoutFromPlan,
// CMD-ArchiveWorkoutPlan, CMD-ChooseWorkoutPlan, CMD-DeleteWorkoutPlan, CMD-LogWorkoutSession). Pure (R2).

import type { Call } from './household-gateway.ts';
import type { QuickLog } from './quick-log.ts';
import type {
  Exercise,
  ExerciseHistoryItem,
  ExerciseMuscles,
  ExerciseSearch,
  ExerciseSummary,
  NewCustomExercise,
  PersonalRecord,
  Plan,
  PlanView,
  PlansView,
  Weekday,
  SetTarget,
  Workout,
  WorkoutSummary,
} from './workouts.ts';
import type { PlanPlacement } from './new-workout.ts';
import type { TrainingDefaults } from './training-defaults.ts';

/** One exercise of a workout as the commands take it (names and log types come from the library). */
export interface WorkoutExerciseInput {
  readonly exerciseId: string;
  readonly sets: ReadonlyArray<SetTarget>;
  readonly restSeconds?: number;
  readonly supersetGroup?: number | null;
  readonly note?: string;
}

export interface WorkoutInput {
  readonly name: string;
  /** Set only when the person typed it; otherwise the service calculates it (RN-SAU-TREINO-015). */
  readonly estimatedMinutes?: number;
  readonly exercises: ReadonlyArray<WorkoutExerciseInput>;
}

export type PlanInput = Omit<Plan, 'planId'>;

export interface CopyResult {
  readonly workoutIds: ReadonlyArray<string>;
  readonly planId?: string | null;
}

export interface LibraryGateway {
  /* exercises */
  searchExercises(search: ExerciseSearch, call?: Call): Promise<ReadonlyArray<ExerciseSummary>>;
  getExercise(exerciseId: string, call?: Call): Promise<Exercise>;
  createCustomExercise(exercise: NewCustomExercise): Promise<{ readonly exerciseId: string }>;
  updateCustomExercise(exerciseId: string, exercise: NewCustomExercise): Promise<void>;
  deleteCustomExercise(exerciseId: string): Promise<void>;
  /** RF-SAU-EXERCICIO-007: adds or changes the family's video of the exercise; `null` takes it out. */
  setExerciseVideo(exerciseId: string, url: string | null): Promise<void>;
  /** Workouts of the family that use the exercise (the delete dialog says how many). */
  countWorkoutsUsing(exerciseId: string, call?: Call): Promise<number>;
  getExerciseHistory(memberId: string, exerciseId: string, call?: Call): Promise<ReadonlyArray<ExerciseHistoryItem>>;
  listPersonalRecords(memberId: string, query: { readonly exerciseId?: string; readonly sessionId?: string }, call?: Call): Promise<ReadonlyArray<PersonalRecord>>;

  /* workouts */
  listWorkouts(memberId: string, call?: Call): Promise<ReadonlyArray<WorkoutSummary>>;
  getWorkout(workoutId: string, call?: Call): Promise<Workout>;
  /** With a placement it enters the active plan in the same command; without one it is a free workout. */
  createWorkout(memberId: string, workout: WorkoutInput, placement?: PlanPlacement): Promise<{ readonly workoutId: string }>;
  updateWorkout(workoutId: string, workout: WorkoutInput): Promise<void>;
  deleteWorkout(workoutId: string): Promise<void>;
  copyWorkout(scope: 'workout' | 'plan', sourceId: string, targetMemberId: string): Promise<CopyResult>;
  /** RF-SAU-TREINO-007 C04: a finished session without sets; the workout does not change and the plan moves on. */
  logWorkoutSession(log: QuickLog): Promise<void>;

  /** RF-SAU-TREINO-019: what an exercise that enters a workout of the member starts with. */
  getTrainingDefaults(memberId: string, call?: Call): Promise<TrainingDefaults>;

  /* plans */
  getWorkoutPlan(memberId: string, call?: Call): Promise<PlanView>;
  setWorkoutPlan(memberId: string, plan: PlanInput, planId?: string): Promise<void>;
  /** RF-SAU-TREINO-018: active plan, the family's saved plans and the member's free workouts. */
  listWorkoutPlans(memberId: string, call?: Call): Promise<PlansView>;
  /** RF-SAU-TREINO-017: the cycle position (0-based) or the weekday leaves the active plan; the workout stays. `shown`: the days on screen, which tell a second try from the next day in the same position. */
  removeWorkoutFromPlan(planId: string, at: { readonly position: number } | { readonly weekday: Weekday }, shown?: ReadonlyArray<unknown>): Promise<void>;
  archiveWorkoutPlan(planId: string): Promise<void>;
  /** The member's own saved plan comes back; someone else's becomes a copy (`copied`). */
  chooseWorkoutPlan(memberId: string, planId: string): Promise<{ readonly planId: string; readonly copied: boolean }>;
  deleteWorkoutPlan(planId: string): Promise<void>;
}

/** Where the muscles of the family's exercises stay between reads. What another part of the app makes stale is no longer there. */
export interface KeptMuscles {
  get(exerciseId: string): ExerciseMuscles | undefined;
  set(exerciseId: string, muscles: ExerciseMuscles): void;
  delete(exerciseId: string): void;
}
