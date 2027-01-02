// HTTP adapter of LibraryGateway: servico-saude (codigo/contratos/health) over @mfp/web-networking — QRY-SearchExercises,
// QRY-GetExercise, QRY-GetExerciseHistory, QRY-ListPersonalRecords, QRY-ListWorkouts, QRY-GetWorkout,
// QRY-GetWorkoutPlan, QRY-ListWorkoutPlans and the commands of exercises, workouts and plans. New ids come back in `aggregateId`.

import { searchExercises } from '@mfp/contracts/health/exercise-search.ts';
import { uiLocale } from '@mfp/web-navigation';
import { createCreationKeys, isHttpError, type HttpClient } from '@mfp/web-networking';
import type { Call } from '../../domain/household-gateway.ts';
import type { LibraryGateway } from '../../domain/library-gateway.ts';
import { visibleMembers } from '../../domain/members.ts';
import type { Exercise, ExerciseHistoryItem, ExerciseSummary, PersonalRecord, PlanView, PlansView, Workout, WorkoutSummary } from '../../domain/workouts.ts';
import type { TrainingDefaults } from '../../domain/training-defaults.ts';
import { createHealthCalls } from './health-calls.ts';
import type { HttpHousehold } from './http-household.ts';

const params = (o: Record<string, unknown>): Record<string, string> =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => [k, String(v)]));

const LIBRARY_TTL_MS = 60_000;
/**
 * After a family exercise changes, the read model may still lack the change, and `useCommand` reads again after 1, 2, 4
 * and 8 s until it shows. For this long the list is kept less than the shortest of those waits, so each read downloads.
 */
const LIBRARY_SETTLE_MS = 20_000;
const LIBRARY_SETTLING_TTL_MS = 900;

/** `UpdateWorkout` leaves the key of a new plan: saving a new workout again sends it before the plan that got no answer. */
const UNDONE_BY = {
  CreateWorkout: ['UpdateWorkout', 'DeleteWorkout'],
  CreateCustomExercise: ['UpdateCustomExercise', 'DeleteCustomExercise'],
  SetWorkoutPlan: ['SetWorkoutPlan', 'ChooseWorkoutPlan', 'ArchiveWorkoutPlan', 'DeleteWorkoutPlan', 'RemoveWorkoutFromPlan', 'DeleteWorkout', 'CopyWorkout'],
  CopyWorkout: ['UpdateWorkout', 'DeleteWorkout', 'SetWorkoutPlan', 'ChooseWorkoutPlan', 'ArchiveWorkoutPlan', 'DeleteWorkoutPlan', 'RemoveWorkoutFromPlan', 'CopyWorkout'],
  // These create nothing (choosing the plan of someone else does), but done twice they take out the next day, copy the
  // plan again or are refused for being already done.
  RemoveWorkoutFromPlan: ['SetWorkoutPlan', 'ChooseWorkoutPlan', 'ArchiveWorkoutPlan', 'RemoveWorkoutFromPlan', 'DeleteWorkout', 'CopyWorkout'],
  ArchiveWorkoutPlan: ['SetWorkoutPlan', 'ChooseWorkoutPlan', 'CopyWorkout'],
  ChooseWorkoutPlan: ['SetWorkoutPlan', 'ChooseWorkoutPlan', 'ArchiveWorkoutPlan', 'DeleteWorkoutPlan', 'RemoveWorkoutFromPlan', 'CopyWorkout'],
} as const;

/** The gateway, plus `forget` to drop the cached list (a finished workout changes "last used"). */
export function createHttpLibraryGateway(client: HttpClient, household: HttpHousehold): LibraryGateway & { readonly forget: () => void } {
  // X-Time-Zone on every health call (DEC-120): "today", the weekday and the plan's local time are the device's. Each read
  // waits for the versions this page wrote of what it reads (ADR-0078, DEC-900).
  const calls = createHealthCalls(client, household);
  const get = <T>(name: string, p: Record<string, unknown>, call?: Call) => calls.get<T>(name, params(p), call);
  const keys = createCreationKeys<keyof typeof UNDONE_BY>(UNDONE_BY);
  const send = async (name: string, body: Record<string, unknown>) => {
    const accepted = await calls.send(name, body);
    keys.answered(name);
    return accepted;
  };
  /** A command that creates something: trying again after a lost answer does not make a second one (DIV-2084). */
  const create = (name: keyof typeof UNDONE_BY, body: Record<string, unknown>, shown?: unknown) => keys.creating(name, body, (key) => calls.send(name, body, key), shown);
  /** Every page of a paged query. */
  const pages = async <T>(name: string, p: Record<string, unknown>, call?: Call): Promise<T[]> => {
    const items: T[] = [];
    let nextToken: string | null = null;
    do {
      const page: { items: T[]; nextToken?: string | null } = await get(name, { ...p, limit: 100, nextToken }, call);
      items.push(...page.items);
      nextToken = page.nextToken ?? null;
    } while (nextToken);
    return items;
  };
  /** A deletion: what the service no longer has is done, as after a lost answer (DIV-2180). */
  const erase = async (name: string, body: Record<string, unknown>, notFound: string) => {
    try {
      await send(name, body);
    } catch (e) {
      if (!isHttpError(e) || e.problem?.code !== notFound) throw e;
      keys.answered(name);
    }
  };
  const library = new Map<string, { at: number; items: ExerciseSummary[] }>();
  /** Downloads on their way: who asks meanwhile gets the same one. */
  const downloads = new Map<string, Promise<ExerciseSummary[]>>();
  let changedAt = -Infinity;
  const forget = () => {
    library.clear();
    downloads.clear();
  };
  const libraryChanged = () => {
    forget();
    changedAt = Date.now();
  };
  const fromLibrary = (key: string): ExerciseSummary[] | undefined => {
    const hit = library.get(key);
    if (!hit) return undefined;
    // What was read while the change settled may lack it, so it does not get the whole minute later either.
    const ttl = hit.at - changedAt < LIBRARY_SETTLE_MS ? LIBRARY_SETTLING_TTL_MS : LIBRARY_TTL_MS;
    return Date.now() - hit.at < ttl ? hit.items : undefined;
  };
  /** Shared, so leaving the screen that asked first does not cancel it; one overtaken by a change is not kept. */
  const download = (key: string, query: Record<string, unknown>): Promise<ExerciseSummary[]> => {
    const going = downloads.get(key);
    if (going) return going;
    const read = pages<ExerciseSummary>('SearchExercises', query)
      .then((items) => {
        if (downloads.get(key) === read) library.set(key, { at: Date.now(), items });
        return items;
      })
      .finally(() => {
        if (downloads.get(key) === read) downloads.delete(key);
      });
    downloads.set(key, read);
    return read;
  };

  return {
    forget,
    // ADR-0076: the app downloads the whole library (every page; it was cut at 100) and ranks the text itself, with the
    // algorithm the service and the native apps share. The list is kept a minute, so typing does not download it again.
    searchExercises: async ({ text, ...rest }) => {
      const locale = rest.locale ?? uiLocale();
      const key = JSON.stringify({ ...rest, locale });
      const items = fromLibrary(key) ?? (await download(key, { ...rest, locale }));
      if (!text?.trim()) return items;
      const used = new Set(items.filter((e) => e.lastUsedAt).map((e) => e.exerciseId));
      return searchExercises(items.map((e) => ({ ...e, synonyms: e.synonyms ?? [] })), text, { used, locale });
    },
    getExercise: (exerciseId, call) => get<Exercise>('GetExercise', { exerciseId, locale: uiLocale() }, call),
    createCustomExercise: async (exercise) => {
      const { aggregateId } = await create('CreateCustomExercise', { ...exercise });
      libraryChanged();
      return { exerciseId: aggregateId ?? '' };
    },
    updateCustomExercise: async (exerciseId, exercise) => {
      const { duplicatedFrom: _d, ...rest } = exercise;
      await send('UpdateCustomExercise', { exerciseId, ...rest });
      libraryChanged();
    },
    deleteCustomExercise: async (exerciseId) => {
      await erase('DeleteCustomExercise', { exerciseId }, 'exercise-not-found');
      libraryChanged();
    },
    // The list has no video, so the downloaded library stays.
    setExerciseVideo: async (exerciseId, url) => {
      await send('SetExerciseVideo', { exerciseId, url });
    },
    // The delete dialog counts the family's workouts that use the exercise (no query of its own in v1): those of the
    // members the viewer sees, as on Android. A list that cannot be read fails the count, never makes it smaller (DIV-2018).
    countWorkoutsUsing: async (exerciseId, call) => {
      const hh = await household.getHousehold(call);
      let count = 0;
      for (const m of visibleMembers(hh)) {
        const list = await pages<WorkoutSummary>('ListWorkouts', { memberId: m.memberId }, call);
        for (const w of list) {
          const workout = await get<Workout>('GetWorkout', { workoutId: w.workoutId }, call);
          if (workout.exercises.some((e) => e.exerciseId === exerciseId)) count++;
        }
      }
      return count;
    },
    getExerciseHistory: (memberId, exerciseId, call) => pages<ExerciseHistoryItem>('GetExerciseHistory', { memberId, exerciseId }, call),
    listPersonalRecords: (memberId, q, call) => get<{ items: PersonalRecord[] }>('ListPersonalRecords', { memberId, ...q }, call).then((r) => r.items),

    listWorkouts: (memberId, call) => pages<WorkoutSummary>('ListWorkouts', { memberId }, call),
    getWorkout: (workoutId, call) => get<Workout>('GetWorkout', { workoutId }, call),
    getTrainingDefaults: (memberId, call) => get<TrainingDefaults>('GetTrainingDefaults', { memberId }, call),
    createWorkout: async (memberId, workout, placement) => ({ workoutId: (await create('CreateWorkout', { memberId, ...workout, ...(placement ? { placement } : {}) })).aggregateId ?? '' }),
    updateWorkout: async (workoutId, workout) => {
      await send('UpdateWorkout', { workoutId, ...workout });
    },
    deleteWorkout: async (workoutId) => {
      await erase('DeleteWorkout', { workoutId }, 'workout-not-found');
    },
    copyWorkout: async (scope, sourceId, targetMemberId) => {
      const r = await create('CopyWorkout', { scope, sourceId, targetMemberId });
      const result = (r.result ?? {}) as { workoutIds?: string[]; planId?: string | null };
      return { workoutIds: result.workoutIds ?? [], planId: result.planId ?? null };
    },
    logWorkoutSession: async (log) => {
      await send('LogWorkoutSession', { ...log });
      // The exercises of the workout do not get a new "last used" (no sets), so the library stays.
    },
    getWorkoutPlan: (memberId, call) => get<PlanView>('GetWorkoutPlan', { memberId }, call),
    setWorkoutPlan: async (memberId, plan, planId) => {
      // Only what the contract of the command has: the screen builds the change from the plan it read, which carries
      // its id and other fields, and the service refuses any property it does not know (400 on dev, 2026-12-14).
      const days = plan.days?.map((d) => ({ weekday: d.weekday, workoutId: d.workoutId, ...(d.time !== undefined ? { time: d.time } : {}) }));
      const cycle = plan.cycle?.map((c) => ({ workoutId: c.workoutId }));
      const body = { memberId, ...(planId ? { planId } : {}), plan: { name: plan.name, model: plan.model, ...(plan.model === 'weekly' ? { days } : { cycle }) } };
      await (planId ? send('SetWorkoutPlan', body) : create('SetWorkoutPlan', body));
    },
    listWorkoutPlans: (memberId, call) => get<PlansView>('ListWorkoutPlans', { memberId }, call),
    removeWorkoutFromPlan: async (planId, at, shown) => {
      await create('RemoveWorkoutFromPlan', { planId, ...at }, shown);
    },
    archiveWorkoutPlan: async (planId) => {
      await create('ArchiveWorkoutPlan', { planId });
    },
    chooseWorkoutPlan: async (memberId, planId) => {
      const r = await create('ChooseWorkoutPlan', { memberId, planId });
      const result = (r.result ?? {}) as { planId?: string; copied?: boolean };
      return { planId: result.planId ?? planId, copied: result.copied ?? false };
    },
    deleteWorkoutPlan: async (planId) => {
      await erase('DeleteWorkoutPlan', { planId }, 'plan-not-found');
    },
  };
}
