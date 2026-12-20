// What each health query reads from the projection, for read-your-writes by document version (ADR-0078, amendment of
// 2026-12-20, DEC-900). A command answers `versions` as `<kind>/<id>:<version>`; a query waits only for the pairs of
// the kinds it reads, and a query of one item also for `minVersion` of that item. One table for both sides: servico-saude
// waits by it and the web app sends by it, so the two cannot drift apart. Pure and dependency free.

/** A document kind of servico-saude, as it goes in `versions` (lowercase). */
export type HealthDocKind = 'exercise' | 'workout' | 'plan' | 'session' | 'goal' | 'entry' | 'assessment' | 'profile';

export interface HealthReadScope {
  /** Kinds the query reads from the projection. Empty: it reads the write side and never waits. */
  readonly kinds: ReadonlyArray<HealthDocKind>;
  /** For a query of one item: which document `minVersion` is of, and the param that names it. */
  readonly item?: { readonly kind: HealthDocKind; readonly param: string };
}

/** Every query of `health/queries`, by contract title. */
export const HEALTH_READ_SCOPES = {
  SearchExercises: { kinds: ['exercise', 'session'] },
  GetExercise: { kinds: ['exercise'], item: { kind: 'exercise', param: 'exerciseId' } },
  GetExerciseHistory: { kinds: ['session'] },
  ListPersonalRecords: { kinds: ['session', 'exercise'] },
  ListWorkouts: { kinds: ['workout', 'session', 'plan'] },
  GetWorkout: { kinds: ['workout', 'exercise'], item: { kind: 'workout', param: 'workoutId' } },
  GetWorkoutPlan: { kinds: ['plan', 'workout', 'session', 'exercise'] },
  ListWorkoutPlans: { kinds: ['plan', 'workout', 'session', 'exercise'] },
  GetActiveWorkoutSession: { kinds: [] },
  GetWorkoutSessionSummary: { kinds: ['session', 'exercise'], item: { kind: 'session', param: 'sessionId' } },
  ListGoals: { kinds: ['goal', 'entry'] },
  GetGoal: { kinds: ['goal', 'entry'], item: { kind: 'goal', param: 'goalId' } },
  GetProgressHistory: { kinds: ['goal', 'entry', 'assessment'] },
  ListBodyAssessments: { kinds: ['assessment', 'entry'] },
  GetHealthProfile: { kinds: ['profile'], item: { kind: 'profile', param: 'memberId' } },
} as const satisfies Record<string, HealthReadScope>;

export type HealthQueryName = keyof typeof HEALTH_READ_SCOPES;

/** The scope of a query by name; a name not in the table reads nothing to wait for. */
export const healthReadScope = (name: string): HealthReadScope => (HEALTH_READ_SCOPES as Record<string, HealthReadScope>)[name] ?? { kinds: [] };
