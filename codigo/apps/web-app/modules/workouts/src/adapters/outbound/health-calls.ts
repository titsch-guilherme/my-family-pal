// Calls to the health service shared by the library and the session gateways: X-Time-Zone on every call (DEC-120) and
// read-your-writes by document version (ADR-0078, DEC-900). A command answers `versions` as `<kind>/<id>`; each query
// sends back, in `versions`, the pairs of the kinds it reads, and the service answers 409 `projection-behind` until its
// projection has them (`readMany` waits 1, 2, 4 and 8 s, then reads without). Both gateways get the same API client, so
// a write of one is waited for by the reads of the other.

import type { CommandAccepted } from '@mfp/contracts';
import { command, query, readYourWritesOf, versionsParam, type AggregateVersion, type HttpClient } from '@mfp/web-networking';
import type { Call } from '../../domain/household-gateway.ts';
import { withTimeZone } from './health-http-client.ts';
import type { HttpHousehold } from './http-household.ts';

/**
 * The kinds of document each query reads from the projection: the same table as `READ_SCOPES` of the service's query
 * side. A query not listed sends nothing (`GetActiveWorkoutSession` reads the write side).
 */
export const HEALTH_READ_KINDS: Readonly<Record<string, ReadonlyArray<string>>> = {
  SearchExercises: ['exercise', 'session'],
  GetExercise: ['exercise'],
  GetExerciseHistory: ['session'],
  ListPersonalRecords: ['session', 'exercise'],
  ListWorkouts: ['workout', 'session', 'plan'],
  GetWorkout: ['workout', 'exercise'],
  GetWorkoutPlan: ['plan', 'workout', 'session', 'exercise'],
  ListWorkoutPlans: ['plan', 'workout', 'session', 'exercise'],
  GetWorkoutSessionSummary: ['session', 'exercise'],
};

export interface HealthCalls {
  get<T>(name: string, params: Record<string, string>, call?: Call): Promise<T>;
  send<T>(name: string, body: object): Promise<CommandAccepted<T>>;
  /** Commands of this page whose answer carried `versions` (the screens skip the waits by time after them). */
  versionedCommands(): number;
}

let versioned = 0;

export function createHealthCalls(client: HttpClient, household: HttpHousehold): HealthCalls {
  const http = withTimeZone(client);
  const versions = readYourWritesOf(client);
  return {
    async get<T>(name: string, params: Record<string, string>, call?: Call) {
      const familyId = await household.familyId(call);
      const kinds = HEALTH_READ_KINDS[name] ?? [];
      return versions.readMany(
        (aggregateId) => kinds.some((kind) => aggregateId.startsWith(`${kind}/`)),
        (pending: ReadonlyArray<AggregateVersion>) =>
          query<T>(http, {
            service: 'health',
            name,
            params: { familyId, ...params, ...(pending.length > 0 ? { versions: versionsParam(pending) } : {}) },
            ...(call?.signal ? { signal: call.signal } : {}),
          }),
        call?.signal,
      );
    },
    async send<T>(name: string, body: object) {
      const accepted = await command<T>(http, { service: 'health', name, body: { familyId: await household.familyId(), ...body } });
      if (versions.record(accepted.versions)) versioned += 1;
      return accepted;
    },
    versionedCommands: () => versioned,
  };
}
