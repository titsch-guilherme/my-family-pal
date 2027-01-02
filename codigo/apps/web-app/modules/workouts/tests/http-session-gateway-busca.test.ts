// ADR-0076: swapping or adding an exercise during the workout searches the downloaded catalog ranked in the app (the
// library gateway), not the service's first 30; a finished workout drops the cached list ("last used" changed).
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpSessionGateway } from '../src/adapters/outbound/http-session-gateway.ts';
import type { ActiveSession } from '../src/domain/session.ts';
import type { ExerciseSearch, ExerciseSummary } from '../src/domain/workouts.ts';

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
const summary = (exerciseId: string, name: string): ExerciseSummary => ({ exerciseId, origin: 'catalog', name, primaryMuscles: ['chest'], secondaryMuscles: [], equipment: 'barbell', logType: 'weight_reps' }) as unknown as ExerciseSummary;

describe('Session search uses the downloaded catalog (ADR-0076)', () => {
  it('typed text goes to the library search, keeps its order and brings the exercise being swapped too', async () => {
    const { http, calls } = fakeHttp(context);
    const searches: ExerciseSearch[] = [];
    const library = {
      searchExercises: async (s: ExerciseSearch) => {
        searches.push(s);
        return [summary('bench-press', 'Supino reto com barra'), summary('incline-db', 'Supino inclinado com halteres'), summary('old', 'Atual')];
      },
    };
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http), library);
    const choices = await gateway.exerciseChoices('m-1', 'old', 'supino');
    expect(choices.map((c) => c.exercise.exerciseId)).toEqual(['bench-press', 'incline-db', 'old']);
    expect(searches).toEqual([{ memberId: 'm-1', text: 'supino' }]);
    expect(calls.some((c) => c.path.endsWith('SearchExercises'))).toBe(false);
  });

  it('without text the swap suggestions still come from the service', async () => {
    const { http, calls } = fakeHttp({ ...context, SearchExercises: { items: [summary('incline-db', 'Supino inclinado com halteres')] } });
    const library = { searchExercises: async () => [] };
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http), library);
    const choices = await gateway.exerciseChoices('m-1', 'bench-press', '');
    expect(choices.map((c) => c.exercise.exerciseId)).toEqual(['incline-db']);
    expect(calls.some((c) => c.path.endsWith('SearchExercises'))).toBe(true);
  });

  it('finishing the workout drops the cached library list', async () => {
    const { http } = fakeHttp({ ...context, FinishWorkoutSession: { status: 'completed', aggregateId: 's-1', result: { nextWorkoutId: null } } });
    let forgotten = 0;
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http), { searchExercises: async () => [], forget: () => forgotten++ });
    const session = { sessionId: 's-1', memberId: 'm-1', workoutId: null, startedAt: '2026-12-08T12:42:00Z', lastActivityAt: '2026-12-08T12:42:00Z', exercises: [], recordedBy: 'm-1', stale: false, revision: 1 } as unknown as ActiveSession;
    await gateway.finishSession(session, { finishedAt: '2026-12-08T13:40:00Z', updateWorkout: false, useTodayLoadsAsTargets: false, recordedBy: 'm-1' } as never);
    expect(forgotten).toBe(1);
  });
});
