// HTTP input adapter: one route per contract in `codigo/contratos/health/queries`. No business rule here.
import GetActiveWorkoutSession from '@mfp/contracts/health/queries/GetActiveWorkoutSession.v1.json' with { type: 'json' };
import GetExercise from '@mfp/contracts/health/queries/GetExercise.v1.json' with { type: 'json' };
import GetExerciseHistory from '@mfp/contracts/health/queries/GetExerciseHistory.v1.json' with { type: 'json' };
import GetGoal from '@mfp/contracts/health/queries/GetGoal.v1.json' with { type: 'json' };
import GetHealthProfile from '@mfp/contracts/health/queries/GetHealthProfile.v1.json' with { type: 'json' };
import GetHomeHealthSummary from '@mfp/contracts/health/queries/GetHomeHealthSummary.v1.json' with { type: 'json' };
import GetProgressHistory from '@mfp/contracts/health/queries/GetProgressHistory.v1.json' with { type: 'json' };
import GetTrainingDefaults from '@mfp/contracts/health/queries/GetTrainingDefaults.v1.json' with { type: 'json' };
import GetWorkout from '@mfp/contracts/health/queries/GetWorkout.v1.json' with { type: 'json' };
import GetWorkoutPlan from '@mfp/contracts/health/queries/GetWorkoutPlan.v1.json' with { type: 'json' };
import GetWorkoutSessionSummary from '@mfp/contracts/health/queries/GetWorkoutSessionSummary.v1.json' with { type: 'json' };
import ListBodyAssessments from '@mfp/contracts/health/queries/ListBodyAssessments.v1.json' with { type: 'json' };
import ListGoals from '@mfp/contracts/health/queries/ListGoals.v1.json' with { type: 'json' };
import ListPersonalRecords from '@mfp/contracts/health/queries/ListPersonalRecords.v1.json' with { type: 'json' };
import ListWorkoutPlans from '@mfp/contracts/health/queries/ListWorkoutPlans.v1.json' with { type: 'json' };
import ListWorkouts from '@mfp/contracts/health/queries/ListWorkouts.v1.json' with { type: 'json' };
import SearchExercises from '@mfp/contracts/health/queries/SearchExercises.v1.json' with { type: 'json' };
import { registerQuery, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { Caller, QueryHandlers } from '../../../application/queries.ts';
import type { Locale } from '../../../domain/catalogs.ts';
import { timeZoneOf } from '../../../domain/local-date.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

/** Query-string schema of a published query contract (`properties.params`, ADR-0018). */
const paramsSchema = (contract: { properties: { params: object } }): JsonSchema => contract.properties.params as JsonSchema;

/** Language of the names of base exercises: `Accept-Language` (en → en-US, otherwise pt-BR) unless `locale` is sent. */
export const localeOf = (header: string | string[] | undefined): Locale => {
  const value = (Array.isArray(header) ? header[0] : header) ?? '';
  return value.trim().toLowerCase().startsWith('en') ? 'en-US' : 'pt-BR';
};

type Handler = (caller: Caller, params: never) => Promise<unknown>;

export const registerQueryRoutes = (app: ServiceApp, handlers: QueryHandlers): void => {
  const routes: ReadonlyArray<readonly [string, { properties: { params: object } }, Handler]> = [
    ['SearchExercises', SearchExercises, handlers.searchExercises],
    ['GetExercise', GetExercise, handlers.getExercise],
    ['GetExerciseHistory', GetExerciseHistory, handlers.getExerciseHistory],
    ['ListPersonalRecords', ListPersonalRecords, handlers.listPersonalRecords],
    ['ListWorkouts', ListWorkouts, handlers.listWorkouts],
    ['GetWorkout', GetWorkout, handlers.getWorkout],
    ['GetWorkoutPlan', GetWorkoutPlan, handlers.getWorkoutPlan],
    ['ListWorkoutPlans', ListWorkoutPlans, handlers.listWorkoutPlans],
    ['GetActiveWorkoutSession', GetActiveWorkoutSession, handlers.getActiveWorkoutSession],
    ['GetWorkoutSessionSummary', GetWorkoutSessionSummary, handlers.getWorkoutSessionSummary],
    ['ListGoals', ListGoals, handlers.listGoals],
    ['GetGoal', GetGoal, handlers.getGoal],
    ['GetProgressHistory', GetProgressHistory, handlers.getProgressHistory],
    ['ListBodyAssessments', ListBodyAssessments, handlers.listBodyAssessments],
    ['GetHealthProfile', GetHealthProfile, handlers.getHealthProfile],
    ['GetTrainingDefaults', GetTrainingDefaults, handlers.getTrainingDefaults],
    ['GetHomeHealthSummary', GetHomeHealthSummary, handlers.getHomeHealthSummary],
  ];
  for (const [name, contract, handle] of routes) {
    registerQuery<never, unknown>(app, {
      slug: SERVICE_SLUG,
      major: API_MAJOR,
      name,
      querySchema: paramsSchema(contract),
      // Client's IANA time zone (DEC-120): default America/Sao_Paulo, 400 `invalid-time-zone` when unknown.
      handler: ({ actor, query, request }) =>
        handle({ actor, locale: localeOf(request.headers['accept-language']), timeZone: timeZoneOf(request.headers['x-time-zone']) }, query),
    });
  }
};
