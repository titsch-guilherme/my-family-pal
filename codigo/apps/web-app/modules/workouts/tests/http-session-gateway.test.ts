// The HTTP adapter of the guided session over the health contract answers (x-result, commit 73dea14f): the draft
// revision comes from StartWorkoutSession and LogWorkoutSet, and FinishWorkoutSession names the next workout by
// `nextWorkoutId` (resolved to the plan position and name for the snackbar).
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpSessionGateway } from '../src/adapters/outbound/http-session-gateway.ts';
import type { ActiveSession } from '../src/domain/session.ts';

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
const wire = { sessionId: 's-1', memberId: 'm-1', workoutId: null, workoutName: null, startedAt: '2026-12-08T12:42:00Z', lastActivityAt: '2026-12-08T12:42:00Z', exercises: [], recordedBy: 'm-1', stale: false };
const session: ActiveSession = {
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

describe('HTTP session gateway (x-result answers)', () => {
  it('starts the draft at the revision StartWorkoutSession answers', async () => {
    const { http } = fakeHttp({ ...context, StartWorkoutSession: { status: 'completed', aggregateId: 's-1', result: { sessionId: 's-1', revision: 1, exercises: [] } }, GetActiveWorkoutSession: { session: wire } });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    expect((await gateway.startSession('m-1', null, 's-1')).revision).toBe(1);
  });

  it('follows the revision LogWorkoutSet answers', async () => {
    const { http } = fakeHttp({ ...context, LogWorkoutSet: { status: 'completed', aggregateId: 's-1', result: { revision: 7, restSeconds: 90 } } });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    expect((await gateway.logSet(session, 0, 0)).revision).toBe(7);
  });

  it('resolves nextWorkoutId to the plan position and name', async () => {
    const { http } = fakeHttp({
      ...context,
      FinishWorkoutSession: { status: 'completed', aggregateId: 's-1', result: { durationMinutes: 58, setCount: 21, volumeKg: 6748, musclesPrimary: [], musclesSecondary: [], records: [], nextWorkoutId: 'w-legs-1', createdWorkoutId: null } },
      GetWorkoutPlan: { active: null, next: { position: 3, workoutId: 'w-legs-1', workoutName: 'Pernas 1' }, inactivePlans: [] },
    });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    const result = await gateway.finishSession(session, { finishedAt: '2026-12-08T13:40:00Z', updateWorkout: false, useTodayLoadsAsTargets: false, recordedBy: 'm-1' } as never);
    expect(result).toEqual({ next: { position: 3, workoutName: 'Pernas 1' }, offline: false });
  });
});
