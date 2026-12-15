// HTTP adapter of LibraryGateway: servico-saude (codigo/contratos/health) over @mfp/web-networking — QRY-SearchExercises,
// QRY-GetExercise, QRY-GetExerciseHistory, QRY-ListPersonalRecords, QRY-ListWorkouts, QRY-GetWorkout,
// QRY-GetWorkoutPlan and the commands of exercises, workouts and plans. New ids come back in `aggregateId`.

import { searchExercises } from '@mfp/contracts/health/exercise-search.ts';
import { uiLocale } from '@mfp/web-navigation';
import { command, query, type HttpClient } from '@mfp/web-networking';
import type { Call } from '../../domain/household-gateway.ts';
import type { LibraryGateway } from '../../domain/library-gateway.ts';
import type { Exercise, ExerciseHistoryItem, ExerciseSummary, PersonalRecord, PlanView, Workout, WorkoutSummary } from '../../domain/workouts.ts';
import { withTimeZone } from './health-http-client.ts';
import type { HttpHousehold } from './http-household.ts';

const params = (o: Record<string, unknown>): Record<string, string> =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => [k, String(v)]));

const LIBRARY_TTL_MS = 60_000;

export function createHttpLibraryGateway(client: HttpClient, household: HttpHousehold): LibraryGateway {
  // X-Time-Zone on every health call (DEC-120): "today", the weekday and the plan's local time are the device's.
  const http = withTimeZone(client);
  const get = async <T>(name: string, p: Record<string, unknown>, call?: Call) =>
    query<T>(http, { service: 'health', name, params: params({ familyId: await household.familyId(call), ...p }), ...(call?.signal ? { signal: call.signal } : {}) });
  const send = async (name: string, body: Record<string, unknown>) => command(http, { service: 'health', name, body: { familyId: await household.familyId(), ...body } });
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
  const library = new Map<string, { at: number; items: ExerciseSummary[] }>();

  return {
    // ADR-0076: the app downloads the whole library (every page; it was cut at 100) and ranks the text itself, with the
    // algorithm the service and the native apps share. The list is kept a minute, so typing does not download it again.
    searchExercises: async ({ text, ...rest }, call) => {
      const locale = rest.locale ?? uiLocale();
      const key = JSON.stringify({ ...rest, locale });
      const cached = library.get(key);
      const list = cached && Date.now() - cached.at < LIBRARY_TTL_MS ? cached.items : undefined;
      const items = list ?? (await pages<ExerciseSummary>('SearchExercises', { ...rest, locale }, call));
      if (!list) library.set(key, { at: Date.now(), items });
      if (!text?.trim()) return items;
      const used = new Set(items.filter((e) => e.lastUsedAt).map((e) => e.exerciseId));
      return searchExercises(items.map((e) => ({ ...e, synonyms: e.synonyms ?? [] })), text, { used, locale });
    },
    getExercise: (exerciseId, call) => get<Exercise>('GetExercise', { exerciseId, locale: uiLocale() }, call),
    createCustomExercise: async (exercise) => ({ exerciseId: (await send('CreateCustomExercise', { ...exercise })).aggregateId ?? '' }),
    updateCustomExercise: async (exerciseId, exercise) => {
      const { duplicatedFrom: _d, ...rest } = exercise;
      await send('UpdateCustomExercise', { exerciseId, ...rest });
    },
    deleteCustomExercise: async (exerciseId) => {
      await send('DeleteCustomExercise', { exerciseId });
    },
    // The delete dialog counts the family's workouts that use the exercise (no query of its own in v1).
    countWorkoutsUsing: async (exerciseId, call) => {
      const hh = await household.getHousehold(call);
      let count = 0;
      for (const m of hh.members) {
        const list = await pages<WorkoutSummary>('ListWorkouts', { memberId: m.memberId }, call).catch(() => []);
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
    createWorkout: async (memberId, workout) => ({ workoutId: (await send('CreateWorkout', { memberId, ...workout })).aggregateId ?? '' }),
    updateWorkout: async (workoutId, workout) => {
      await send('UpdateWorkout', { workoutId, ...workout });
    },
    deleteWorkout: async (workoutId) => {
      await send('DeleteWorkout', { workoutId });
    },
    copyWorkout: async (scope, sourceId, targetMemberId) => {
      const r = await send('CopyWorkout', { scope, sourceId, targetMemberId });
      const result = (r.result ?? {}) as { workoutIds?: string[]; planId?: string | null };
      return { workoutIds: result.workoutIds ?? [], planId: result.planId ?? null };
    },
    getWorkoutPlan: (memberId, call) => get<PlanView>('GetWorkoutPlan', { memberId }, call),
    setWorkoutPlan: async (memberId, plan, planId) => {
      // Only what the contract of the command has: the screen builds the change from the plan it read, which carries
      // its id and other fields, and the service refuses any property it does not know (400 on dev, 2026-12-14).
      const days = plan.days?.map((d) => ({ weekday: d.weekday, workoutId: d.workoutId, ...(d.time !== undefined ? { time: d.time } : {}) }));
      const cycle = plan.cycle?.map((c) => ({ workoutId: c.workoutId }));
      await send('SetWorkoutPlan', { memberId, ...(planId ? { planId } : {}), plan: { name: plan.name, model: plan.model, ...(plan.model === 'weekly' ? { days } : { cycle }) } });
    },
  };
}
