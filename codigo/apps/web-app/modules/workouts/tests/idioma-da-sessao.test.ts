// @vitest-environment jsdom
// The names of the exercises follow the language of the app, also when it changes with the page open (DIV-2086).
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpLibraryGateway } from '../src/adapters/outbound/http-library-gateway.ts';
import { createHttpSessionGateway } from '../src/adapters/outbound/http-session-gateway.ts';

const NAMES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  'one-arm-dumbbell-row': { 'pt-BR': 'Remada unilateral com halter', 'en-US': 'One-arm dumbbell row' },
  'barbell-bent-over-row': { 'pt-BR': 'Remada curvada com barra', 'en-US': 'Barbell bent-over row' },
};
const session = {
  sessionId: 's-1', memberId: 'm-1', workoutId: 'w-1', workoutName: 'Puxar 1', startedAt: '2026-12-08T12:42:00Z', lastActivityAt: '2026-12-08T12:42:00Z',
  exercises: [{ exerciseId: 'one-arm-dumbbell-row', replacesExerciseId: 'barbell-bent-over-row', sets: [{ setIndex: 0, seconds: 30 }] }], recordedBy: 'm-1', stale: false, revision: 3,
};

/** The service, which `down` leaves without the exercises. */
function service() {
  const calls: HttpRequest[] = [];
  const state = { down: false };
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      calls.push(request);
      const { exerciseId, locale } = (request.query ?? {}) as { exerciseId?: string; locale?: string };
      const answers: Record<string, () => unknown> = {
        GetMyContext: () => ({ family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } }),
        ListFamilyMembers: () => ({ items: [{ memberId: 'm-1', displayName: 'Guilherme', kind: 'adult', status: 'active' }], nextToken: null }),
        ListPersonalRecords: () => ({ items: [] }),
        ListWorkouts: () => ({ items: [], nextToken: null }),
        GetActiveWorkoutSession: () => ({ session }),
        GetExercise: () => {
          if (state.down) throw new TypeError('Failed to fetch');
          return { exerciseId, name: NAMES[exerciseId!]![locale!], primaryMuscles: ['back'], secondaryMuscles: [], equipment: 'dumbbell', logType: 'duration' };
        },
      };
      return { status: 200, headers: new Headers(), data: answers[request.path.split('/').pop()!]!() as T, correlationId: 'c' };
    },
  };
  return { http, calls, state, gateway: createHttpSessionGateway(http, createHttpHousehold(http)) };
}
const namesOf = async (gateway: ReturnType<typeof service>['gateway']) => (await gateway.getActiveSession('m-1'))!.exercises.map((e) => [e.exerciseName, e.swappedFrom?.exerciseName]);

beforeEach(() => void (document.documentElement.lang = 'pt-BR'));
afterEach(() => {
  localStorage.clear();
  document.documentElement.lang = 'pt-BR';
});

describe('language of the exercise names (DIV-2086)', () => {
  it('[RF-SAU-EXERCICIO-001] C03 the session in progress names the exercises in the new language, each read once', async () => {
    const { gateway, calls } = service();
    expect(await namesOf(gateway)).toEqual([['Remada unilateral com halter', 'Remada curvada com barra']]);
    document.documentElement.lang = 'en-US';
    expect(await namesOf(gateway)).toEqual([['One-arm dumbbell row', 'Barbell bent-over row']]);
    document.documentElement.lang = 'pt-BR';
    expect(await namesOf(gateway)).toEqual([['Remada unilateral com halter', 'Remada curvada com barra']]);
    expect(calls.filter((c) => c.path.endsWith('/GetExercise'))).toHaveLength(4);
  });

  it('[RF-SAU-EXERCICIO-001] C03 the exercise swapped on this device too, whose name was kept in the other language', async () => {
    const { gateway, state } = service();
    localStorage.setItem('mfp.workouts.session.s-1', JSON.stringify({ revision: 3, swapped: [{ exerciseId: 'barbell-bent-over-row', exerciseName: 'Remada curvada com barra' }] }));
    document.documentElement.lang = 'en-US';
    expect(await namesOf(gateway)).toEqual([['One-arm dumbbell row', 'Barbell bent-over row']]);
    // Without an answer, the name kept is better than the id.
    state.down = true;
    document.documentElement.lang = 'pt-BR';
    expect(await namesOf(gateway)).toEqual([['one-arm-dumbbell-row', 'Remada curvada com barra']]);
  });

  it('an exercise that could not be read is asked again by the next read of the session', async () => {
    const { gateway, state } = service();
    state.down = true;
    expect((await gateway.getActiveSession('m-1'))!.exercises[0]!.logType).toBe('weight_reps');
    state.down = false;
    expect((await gateway.getActiveSession('m-1'))!.exercises[0]!.logType).toBe('duration');
  });

  it('[RF-SAU-EXERCICIO-001] C03 every call to the health service says the language of the app, and the others do not', async () => {
    const { http, calls, gateway } = service();
    document.documentElement.lang = 'en-US';
    await gateway.getActiveSession('m-1');
    await createHttpLibraryGateway(http, createHttpHousehold(http)).listWorkouts('m-1');
    const health = calls.filter((c) => c.path.startsWith('/api/health/'));
    expect(health.some((c) => c.path.endsWith('/ListWorkouts'))).toBe(true);
    expect(new Set(health.map((c) => c.headers?.['Accept-Language']))).toEqual(new Set(['en-US']));
    expect(calls.filter((c) => !c.path.startsWith('/api/health/')).every((c) => !c.headers?.['Accept-Language'])).toBe(true);
  });
});
