// The HTTP adapter of the library over the DEC-050 health contract: CopyWorkout answers the copies in
// `result.workoutIds` / `result.planId` (it used to answer `createdIds`, so the copy looked empty), and the commands that
// create an aggregate answer its id in `aggregateId`.
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpLibraryGateway } from '../src/adapters/outbound/http-library-gateway.ts';

function fakeHttp(answers: Record<string, unknown>) {
  const calls: HttpRequest[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      calls.push(request);
      const name = request.path.split('/').pop()!;
      if (!(name in answers)) throw new Error(`unexpected ${request.path}`);
      return { status: 200, headers: new Headers(), data: answers[name] as T, correlationId: 'c' };
    },
  };
  return { http, calls };
}

const context = {
  GetMyContext: { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } },
  ListFamilyMembers: { items: [{ memberId: 'm-1', displayName: 'Guilherme', kind: 'adult', status: 'active' }], nextToken: null },
};

describe('HTTP library gateway (DEC-050)', () => {
  it('CopyWorkout returns the copied workouts and plan', async () => {
    const { http, calls } = fakeHttp({ ...context, CopyWorkout: { status: 'completed', aggregateId: 'w-copy-1', result: { workoutIds: ['w-copy-1', 'w-copy-2'], planId: 'p-copy' } } });
    const gateway = createHttpLibraryGateway(http, createHttpHousehold(http));
    expect(await gateway.copyWorkout('plan', 'p-1', 'm-2')).toEqual({ workoutIds: ['w-copy-1', 'w-copy-2'], planId: 'p-copy' });
    expect(calls.at(-1)?.body).toMatchObject({ familyId: 'f-1', scope: 'plan', sourceId: 'p-1', targetMemberId: 'm-2' });
  });

  it('CreateWorkout returns the workout id from aggregateId', async () => {
    const { http } = fakeHttp({ ...context, CreateWorkout: { status: 'completed', aggregateId: 'w-9' } });
    const gateway = createHttpLibraryGateway(http, createHttpHousehold(http));
    expect(await gateway.createWorkout('m-1', { name: 'Pernas 1', exercises: [{ exerciseId: 'leg-press', sets: [{ reps: 12 }] }] })).toEqual({ workoutId: 'w-9' });
  });
});
