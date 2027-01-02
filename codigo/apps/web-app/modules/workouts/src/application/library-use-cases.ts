// Use cases of the exercise library, workouts and plans (capacidades exercicios e treinos), one per intention: search,
// see and manage exercises (RF-SAU-EXERCICIO-001..006), list, see, create, change and delete workouts
// (RF-SAU-TREINO-001..005, -011..-015), the plan (RF-SAU-TREINO-006, -010) and copies (RF-SAU-TREINO-016).
// The family's plans: take out of the plan, archive, choose and delete (RF-SAU-TREINO-017, -018).

import type { Call, HouseholdGateway } from '../domain/household-gateway.ts';
import type { QuickLog } from '../domain/quick-log.ts';
import type { KeptMuscles, LibraryGateway, PlanInput, WorkoutInput } from '../domain/library-gateway.ts';
import type { PlanPlacement } from '../domain/new-workout.ts';
import { baseMuscles, lastSession, personalRecords } from '../domain/exercises.ts';
import { newWorkoutExercise, workoutInput } from '../domain/plan.ts';
import type { ExerciseMuscles, ExerciseSearch, ExerciseSummary, NewCustomExercise, PlanView, Weekday, Workout, WorkoutExercise, WorkoutSummary } from '../domain/workouts.ts';

/** What the plan screen shows: the plan, every workout of the member (with its exercises) and the muscles of those exercises. */
export interface PlanOverview {
  readonly view: PlanView;
  readonly summaries: ReadonlyArray<WorkoutSummary>;
  readonly workouts: ReadonlyMap<string, Workout>;
  readonly muscles: ReadonlyMap<string, ExerciseMuscles>;
}

/** For this long after a change that got no answer, a read may still bring the muscles from before it, so it is not kept. */
const UNSURE_MS = 20_000;

/** `familyMuscles`: the ones already read, or saved here. The plan is read again often, and they hardly change (DIV-2934). */
export function createLibraryUseCases(library: LibraryGateway, household: HouseholdGateway, familyMuscles: KeptMuscles = new Map<string, ExerciseMuscles>()) {
  /** By workout, the exercises it would have after an "Adicionar ao treino" that got no answer. */
  const adding = new Map<string, { readonly chosen: string; readonly after: string }>();
  const idsOf = (list: ReadonlyArray<{ readonly exerciseId: string }>) => list.map((e) => e.exerciseId).join(' ');
  const unsure = new Map<string, number>();
  const readMuscles = async (id: string, call?: Call): Promise<ExerciseMuscles | undefined> => {
    const askedAt = Date.now();
    const e = await library.getExercise(id, call).catch(() => undefined);
    // Changed here while this read was on its way: what was saved is newer.
    const saved = familyMuscles.get(id);
    if (saved || !e) return saved;
    const read = { primaryMuscles: e.primaryMuscles, secondaryMuscles: e.secondaryMuscles };
    if (askedAt - (unsure.get(id) ?? -Infinity) > UNSURE_MS) familyMuscles.set(id, read);
    return read;
  };
  /**
   * The muscles of the exercises of the workouts: the base ones from the catalog in the app, and only the family's own
   * from the service, once. The screen of the plan never waits for the whole library, which takes one request for every 100
   * exercises (DIV-2931). One that cannot be read just does not count in the summary of muscles.
   */
  const musclesOf = async (workouts: ReadonlyArray<Workout>, call?: Call): Promise<Map<string, ExerciseMuscles>> => {
    const ids = new Set(workouts.flatMap((w) => w.exercises.map((e) => e.exerciseId)));
    const found = await Promise.all([...ids].map(async (id) => [id, baseMuscles(id) ?? familyMuscles.get(id) ?? (await readMuscles(id, call))] as const));
    return new Map(found.flatMap(([id, e]) => (e ? [[id, e] as const] : [])));
  };
  return {
    getHousehold: household.getHousehold,
    today: () => household.today(),
    now: () => household.now(),

    /* exercises (RF-SAU-EXERCICIO-001..004) */
    searchExercises: (search: ExerciseSearch, call?: Call) => library.searchExercises(search, call),
    getExercise: (exerciseId: string, call?: Call) => library.getExercise(exerciseId, call),
    createExercise: (exercise: NewCustomExercise) => library.createCustomExercise(exercise),
    updateExercise: async (exerciseId: string, exercise: NewCustomExercise) => {
      try {
        await library.updateCustomExercise(exerciseId, exercise);
      } catch (e) {
        // The answer may be what was lost, and not the change: the next read says which muscles it has.
        familyMuscles.delete(exerciseId);
        unsure.set(exerciseId, Date.now());
        throw e;
      }
      unsure.delete(exerciseId);
      familyMuscles.set(exerciseId, { primaryMuscles: exercise.primaryMuscles, secondaryMuscles: exercise.secondaryMuscles });
    },
    deleteExercise: (exerciseId: string) => library.deleteCustomExercise(exerciseId),
    setExerciseVideo: (exerciseId: string, url: string | null) => library.setExerciseVideo(exerciseId, url),
    countWorkoutsUsing: (exerciseId: string, call?: Call) => library.countWorkoutsUsing(exerciseId, call),

    /** RF-SAU-EXERCICIO-002 C02, -005, -006: the member's sessions of the exercise, the last one up to now and the records. */
    async exerciseHistory(memberId: string, exerciseId: string, call?: Call) {
      const [exercise, history, records] = await Promise.all([
        library.getExercise(exerciseId, call),
        library.getExerciseHistory(memberId, exerciseId, call),
        library.listPersonalRecords(memberId, { exerciseId }, call),
      ]);
      return { exercise, history, last: lastSession(history, household.now()), records: records.length ? records : personalRecords(exercise, history) };
    },

    /* workouts (RF-SAU-TREINO-001..005) */
    listWorkouts: (memberId: string, call?: Call) => library.listWorkouts(memberId, call),
    getWorkout: (workoutId: string, call?: Call) => library.getWorkout(workoutId, call),
    /** RN-SAU-TREINO-017: `placement` puts the workout in the active plan; null leaves it free. */
    createWorkout: (memberId: string, workout: WorkoutInput, placement: PlanPlacement | null = null) => library.createWorkout(memberId, workout, placement ?? undefined),
    deleteWorkout: (workoutId: string) => library.deleteWorkout(workoutId),
    /** Saves the exercises of a workout as shown (order, sets, rest, supersets, swaps); the manual duration stays. */
    saveExercises: (workout: Workout, exercises: ReadonlyArray<WorkoutExercise>) => library.updateWorkout(workout.workoutId, workoutInput(workout, exercises)),
    rename: (workout: Workout, name: string) => library.updateWorkout(workout.workoutId, workoutInput({ ...workout, name }, workout.exercises)),
    /** What new exercises of the member's workouts start with (RF-SAU-TREINO-019). */
    trainingDefaults: (memberId: string, call?: Call) => library.getTrainingDefaults(memberId, call),
    /** RF-SAU-EXERCICIO-001 C05: the chosen exercises go to the end with 3 sets and the default rest. */
    // Or with what the owner of the workout chose as defaults (RF-SAU-TREINO-019).
    async addExercises(workoutId: string, chosen: ReadonlyArray<ExerciseSummary>) {
      const workout = await library.getWorkout(workoutId);
      // The whole list goes again, so the key of the command does not help: ask the workout if the last try got there (DIV-2084).
      const last = adding.get(workoutId);
      if (last && last.chosen === idsOf(chosen) && last.after === idsOf(workout.exercises)) {
        adding.delete(workoutId);
        return;
      }
      const defaults = await library.getTrainingDefaults(workout.memberId);
      adding.set(workoutId, { chosen: idsOf(chosen), after: idsOf([...workout.exercises, ...chosen]) });
      await library.updateWorkout(workoutId, workoutInput(workout, [...workout.exercises, ...chosen.map((e) => newWorkoutExercise(e, defaults))]));
      adding.delete(workoutId);
    },
    /** RF-SAU-TREINO-007 C04, C05: the workout done without the guided session. */
    logDone: (log: QuickLog) => library.logWorkoutSession(log),
    newSessionId: (): string => globalThis.crypto.randomUUID(),
    copy: (scope: 'workout' | 'plan', sourceId: string, targetMemberId: string) => library.copyWorkout(scope, sourceId, targetMemberId),

    /* plan (RF-SAU-TREINO-006, -010) */
    async planOverview(memberId: string, call?: Call): Promise<PlanOverview> {
      const withWorkouts = async () => {
        const summaries = await library.listWorkouts(memberId, call);
        const read = await Promise.all(summaries.map((s) => library.getWorkout(s.workoutId, call)));
        return { summaries, workouts: new Map(read.map((w) => [w.workoutId, w])), muscles: await musclesOf(read, call) };
      };
      const [view, rest] = await Promise.all([library.getWorkoutPlan(memberId, call), withWorkouts()]);
      return { view, ...rest };
    },
    /** Downloads the library ahead, for "Escolher exercícios" and "Trocar exercício" to open with it; nothing waits for it. */
    warmLibrary: (memberId: string): void => void library.searchExercises({ memberId }).catch(() => undefined),
    setPlan: (memberId: string, plan: PlanInput, planId?: string) => library.setWorkoutPlan(memberId, plan, planId),

    /* the family's plans (RF-SAU-TREINO-017, -018) */
    plans: (memberId: string, call?: Call) => library.listWorkoutPlans(memberId, call),
    removeFromPlan: (planId: string, at: { readonly position: number } | { readonly weekday: Weekday }, shown?: ReadonlyArray<unknown>) => library.removeWorkoutFromPlan(planId, at, shown),
    archivePlan: (planId: string) => library.archiveWorkoutPlan(planId),
    choosePlan: (memberId: string, planId: string) => library.chooseWorkoutPlan(memberId, planId),
    deletePlan: (planId: string) => library.deleteWorkoutPlan(planId),
  };
}

export type LibraryUseCases = ReturnType<typeof createLibraryUseCases>;
