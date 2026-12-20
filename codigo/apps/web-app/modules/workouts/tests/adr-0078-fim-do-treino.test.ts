// ADR-0078 in health (DEC-900, DEC-901): FinishWorkoutSession answers the versions of the documents it wrote, and the
// reads of Treinos that follow send them back (`versions`) and read again while the service answers 409
// `projection-behind`, so the "Próximo" of the snackbar and the lists come from the projection that has the workout just
// saved. A query only carries the kinds it reads; a service without `versions` is read as before.
import { HttpError, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HEALTH_READ_SCOPES } from '@mfp/contracts/health/read-scopes.ts';
import { createHealthCalls } from '../src/adapters/outbound/health-calls.ts';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpLibraryGateway } from '../src/adapters/outbound/http-library-gateway.ts';
import { createHttpSessionGateway } from '../src/adapters/outbound/http-session-gateway.ts';
import type { ActiveSession } from '../src/domain/session.ts';

const behind = () =>
  new HttpError({ kind: 'http', correlationId: 'c', status: 409, problem: { type: 'https://my-family-pal.com/errors/projection-behind', title: 'Conflict', status: 409, code: 'projection-behind' } });

const context = {
  GetMyContext: { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } },
  ListFamilyMembers: { items: [{ memberId: 'm-1', displayName: 'Guilherme', kind: 'adult', status: 'active' }], nextToken: null },
};
const session = {
  sessionId: 's-1',
  memberId: 'm-1',
  workoutId: 'w-pull-1',
  workoutName: 'Puxar 1',
  startedAt: '2026-12-08T12:42:00Z',
  lastActivityAt: '2026-12-08T12:42:00Z',
  exercises: [{ exerciseId: 'dumbbell-pullover', name: 'Pullover com halter', equipment: 'dumbbell_pair', logType: 'weight_reps', primaryMuscles: ['chest'], secondaryMuscles: [], restSeconds: 90, supersetGroup: null, sets: [{ reps: 12, loadKg: 14, done: true }] }],
  recordedBy: 'm-1',
  stale: false,
  revision: 3,
} as unknown as ActiveSession;
const options = { finishedAt: '2026-12-08T13:40:00Z', updateWorkout: true, useTodayLoadsAsTargets: false, recordedBy: 'm-1' } as never;
const finished = (versions?: unknown) => ({ status: 'completed', aggregateId: 's-1', result: { nextWorkoutId: 'w-legs-1' }, ...(versions ? { versions } : {}) });
const plan = { active: null, next: { position: 3, workoutId: 'w-legs-1', workoutName: 'Pernas 1' }, inactivePlans: [] };

/** An API client whose answers are given by query name; `behindFor` answers 409 that many times to reads carrying versions. */
function service(answers: Record<string, unknown>, behindFor: Record<string, number> = {}) {
  const calls: HttpRequest[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      calls.push(request);
      const name = request.path.split('/').pop()!;
      if (request.query?.versions && (behindFor[name] ?? 0) > 0) {
        behindFor[name]! -= 1;
        throw behind();
      }
      return { status: 200, headers: new Headers(), data: answers[name] as T, correlationId: 'c' };
    },
  };
  const versionsOf = (name: string) => calls.filter((c) => c.path.endsWith(`/${name}`)).map((c) => c.query?.versions);
  return { http, calls, versionsOf };
}

describe('[RF-APP-DADOS-006] ADR-0078 no fim do treino no web (DEC-901)', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('[RF-APP-DADOS-006] the plan read after finishing carries the versions and is read again while the projection is behind', async () => {
    const versions = [{ aggregateId: 'session/s-1', version: 4 }, { aggregateId: 'workout/w-pull-1', version: 7 }, { aggregateId: 'plan/p-1', version: 2 }];
    const { http, versionsOf } = service({ ...context, FinishWorkoutSession: finished(versions), GetWorkoutPlan: plan }, { GetWorkoutPlan: 1 });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    const done = gateway.finishSession(session, options);
    await vi.advanceTimersByTimeAsync(1000);
    expect(await done).toEqual({ next: { position: 3, workoutName: 'Pernas 1' }, offline: false });
    expect(versionsOf('GetWorkoutPlan')).toEqual(['session/s-1:4,workout/w-pull-1:7,plan/p-1:2', 'session/s-1:4,workout/w-pull-1:7,plan/p-1:2']);
    expect(gateway.versionedCommands?.()).toBeGreaterThan(0);
  });

  it('[RF-APP-DADOS-006] the workouts list of the library gateway waits for what the session gateway wrote, once', async () => {
    const versions = [{ aggregateId: 'session/s-2', version: 4 }, { aggregateId: 'workout/w-new', version: 1 }];
    const { http, versionsOf } = service({ ...context, FinishWorkoutSession: finished(versions), GetWorkoutPlan: plan, ListWorkouts: { items: [], nextToken: null }, GetExerciseHistory: { items: [], nextToken: null } });
    const household = createHttpHousehold(http);
    const library = createHttpLibraryGateway(http, household);
    await createHttpSessionGateway(http, household, library).finishSession({ ...session, sessionId: 's-2' }, options);
    await library.listWorkouts('m-1');
    await library.listWorkouts('m-1');
    // The plan read right after finishing already took them; a later list reads plainly.
    expect(versionsOf('GetWorkoutPlan')).toEqual(['session/s-2:4,workout/w-new:1']);
    expect(versionsOf('ListWorkouts')).toEqual([undefined, undefined]);
  });

  it('[RF-APP-DADOS-006] a query only carries the kinds it reads, and the session in progress never waits', async () => {
    const versions = [{ aggregateId: 'session/s-3', version: 2 }, { aggregateId: 'goal/g-1', version: 1 }];
    const { http, versionsOf } = service({ ...context, DiscardWorkoutSession: { status: 'completed', aggregateId: 's-3', versions }, GetActiveWorkoutSession: { session: null }, GetExerciseHistory: { items: [], nextToken: null } });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    await gateway.discardSession({ ...session, sessionId: 's-3' });
    await gateway.getActiveSession('m-1');
    await gateway.exerciseHistory('m-1', 'dumbbell-pullover');
    expect(versionsOf('GetActiveWorkoutSession')).toEqual([undefined]);
    expect(versionsOf('GetExerciseHistory')).toEqual(['session/s-3:2']);
    expect(HEALTH_READ_SCOPES.GetActiveWorkoutSession.kinds).toEqual([]);
  });

  it('[RF-APP-DADOS-006] a service without versions is read as before, and the screens keep the waits by time', async () => {
    const { http, versionsOf } = service({ ...context, FinishWorkoutSession: finished(), GetWorkoutPlan: plan });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    const before = gateway.versionedCommands?.() ?? 0;
    await gateway.finishSession({ ...session, sessionId: 's-4' }, options);
    expect(versionsOf('GetWorkoutPlan')).toEqual([undefined]);
    expect(gateway.versionedCommands?.()).toBe(before);
  });

  it('[RF-APP-DADOS-006] the count of versioned commands belongs to the API client: both gateways of a page share it, another client starts at zero', async () => {
    const versions = [{ aggregateId: 'session/s-5', version: 4 }];
    const { http } = service({ ...context, FinishWorkoutSession: finished(versions), GetWorkoutPlan: plan });
    const household = createHttpHousehold(http);
    const library = createHttpLibraryGateway(http, household);
    const gateway = createHttpSessionGateway(http, household, library);
    const before = gateway.versionedCommands?.() ?? 0;
    await createHealthCalls(http, household).send('FinishWorkoutSession', { sessionId: 's-5' });
    expect(gateway.versionedCommands?.()).toBe(before + 1);
    const other = service({ ...context });
    expect(createHttpSessionGateway(other.http, createHttpHousehold(other.http)).versionedCommands?.()).toBe(0);
  });
});
