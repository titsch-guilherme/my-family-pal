// @vitest-environment jsdom
// The guided web session keeps nothing of the workout in the browser and follows the service's draft revision
// (code review cr01: SAU-007 and SAU-008; RN-SAU-EXECUCAO-010, ADR-0038, RF-SAU-EXECUCAO-009).
import { HttpError, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { afterEach, describe, expect, it } from 'vitest';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpSessionGateway } from '../src/adapters/outbound/http-session-gateway.ts';
import type { ActiveSession } from '../src/domain/session.ts';

type Answer = unknown | ((request: HttpRequest) => unknown);

function fakeHttp(answers: Record<string, Answer>) {
  const calls: HttpRequest[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      calls.push(request);
      const name = request.path.split('/').pop()!;
      if (!(name in answers)) throw new Error(`unexpected ${request.path}`);
      const a = answers[name];
      const data = typeof a === 'function' ? (a as (r: HttpRequest) => unknown)(request) : a;
      return { status: 200, headers: new Headers(), data: data as T, correlationId: 'c' };
    },
  };
  return { http, calls };
}

const context = {
  GetMyContext: { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } },
  ListFamilyMembers: { items: [{ memberId: 'm-1', displayName: 'Guilherme', kind: 'adult', status: 'active' }], nextToken: null },
  ListPersonalRecords: { items: [] },
};
const wire = (revision?: number) => ({
  sessionId: 's-1', memberId: 'm-1', workoutId: null, workoutName: null, startedAt: '2026-12-08T12:42:00Z', lastActivityAt: '2026-12-08T12:42:00Z',
  exercises: [], recordedBy: 'm-1', stale: false, ...(revision !== undefined ? { revision } : {}),
});
const session = {
  sessionId: 's-1', memberId: 'm-1', workoutId: 'w-pull-1', workoutName: 'Puxar 1', startedAt: '2026-12-08T12:42:00Z', lastActivityAt: '2026-12-08T12:42:00Z',
  exercises: [{ exerciseId: 'dumbbell-pullover', exerciseName: 'Pullover', equipment: 'dumbbell_pair', logType: 'weight_reps', primaryMuscles: ['chest'], secondaryMuscles: [], restSeconds: 90, supersetGroup: null, sets: [{ reps: 12, loadKg: 14, completedAt: '2026-12-08T12:50:00Z' }], note: 'pegada aberta' }],
  recordedBy: 'm-1', stale: false, revision: 3,
} as unknown as ActiveSession;
const stale = () => new HttpError({ kind: 'http', status: 409, problem: { type: 'about:blank', title: 'Stale', status: 409, code: 'stale-draft' } as never, correlationId: 'c' });
const finishOptions = { finishedAt: '2026-12-08T13:40:00Z', updateWorkout: false, useTodayLoadsAsTargets: false, recordedBy: 'm-1', note: 'cansado' };

afterEach(() => localStorage.clear());

describe('cr01 SAU-008 the draft revision comes from the service', () => {
  it('[RF-SAU-EXECUCAO-009] C01 resuming in another browser starts from the revision the service keeps', async () => {
    localStorage.setItem('mfp.workouts.session.s-1', JSON.stringify({ revision: 1 }));
    const { http } = fakeHttp({ ...context, GetActiveWorkoutSession: { session: wire(7) } });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    expect((await gateway.getActiveSession('m-1'))?.revision).toBe(7);
  });

  it('a stale draft reads the revision again and sends the change once more', async () => {
    const sent: number[] = [];
    const { http } = fakeHttp({
      ...context,
      GetActiveWorkoutSession: { session: wire(9) },
      UpdateWorkoutSessionDraft: (r: HttpRequest) => {
        const revision = (r.body as { revision: number }).revision;
        sent.push(revision);
        if (revision <= 9) throw stale();
        return { status: 'completed', aggregateId: 's-1' };
      },
    });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    expect((await gateway.saveDraft(session)).revision).toBe(10);
    expect(sent).toEqual([4, 10]);
  });

  it('a draft the service did not take does not move the revision kept on the device', async () => {
    const { http } = fakeHttp({ ...context, UpdateWorkoutSessionDraft: () => { throw new TypeError('Failed to fetch'); } });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    await expect(gateway.saveDraft(session)).rejects.toThrow();
    expect(localStorage.getItem('mfp.workouts.session.s-1')).toBeNull();
  });
});

describe('DIV-166 the session says what was swapped and what was added today', () => {
  it('[RF-SAU-EXECUCAO-008] C02 a swap names the exercise it took the place of, an addition says none', async () => {
    const { http, calls } = fakeHttp({ ...context, UpdateWorkoutSessionDraft: { status: 'completed', aggregateId: 's-1' } });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    const [own] = session.exercises;
    const swapped = { ...own!, exerciseId: 'one-arm-dumbbell-row', swappedFrom: { exerciseId: 'barbell-bent-over-row', exerciseName: 'Remada curvada' } };
    await gateway.saveDraft({ ...session, exercises: [own!, swapped, { ...own!, exerciseId: 'back-squat', added: true }] });
    const sent = (calls.at(-1)!.body as { exercises: Array<{ replacesExerciseId?: string | null }> }).exercises;
    expect(sent[0]).not.toHaveProperty('replacesExerciseId');
    expect(sent.slice(1).map((e) => e.replacesExerciseId)).toEqual(['barbell-bent-over-row', null]);
  });

  it('[RF-SAU-EXECUCAO-005] C09 a swap after some sets goes to the service, and another browser reads it back', async () => {
    const { http, calls } = fakeHttp({ ...context, UpdateWorkoutSessionDraft: { status: 'completed', aggregateId: 's-1' } });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    const [own] = session.exercises;
    const taker = { ...own!, exerciseId: 'one-arm-dumbbell-row', swappedFrom: { exerciseId: own!.exerciseId, exerciseName: own!.exerciseName }, extraSet: true };
    const saved = { ...session, exercises: [{ ...own!, replaced: true }, taker] };
    await gateway.saveDraft(saved);
    const { exercises } = calls.at(-1)!.body as { exercises: ReadonlyArray<object> };
    expect(exercises).toMatchObject([{ replaced: true }, { replacesExerciseId: own!.exerciseId }]);
    // The set it got only to have something to do (C10) is known after a reload, for the swap back (C11).
    expect(JSON.parse(localStorage.getItem(`mfp.workouts.session.${session.sessionId}`)!).changed).toEqual([{}, { extraSet: true }]);
    localStorage.clear();
    const { http: other } = fakeHttp({
      ...context,
      ListPersonalRecords: { items: [] },
      GetExerciseHistory: { items: [] },
      GetExercise: () => { throw new TypeError('not read'); },
      GetActiveWorkoutSession: { session: { ...session, exercises } },
    });
    const read = await createHttpSessionGateway(other, createHttpHousehold(other)).getActiveSession(session.memberId);
    expect(read!.exercises.map((e) => [e.replaced ?? false, e.swappedFrom?.exerciseId])).toEqual([[true, undefined], [false, own!.exerciseId]]);
  });
});

describe('cr01 SAU-007 nothing of the workout is kept in the browser', () => {
  it('[RF-SAU-EXECUCAO-009] C02 a save without connection keeps no set, load or note, and is sent when the connection returns', async () => {
    let online = false;
    let finished = 0;
    const { http } = fakeHttp({
      ...context,
      FinishWorkoutSession: () => {
        if (!online) throw new TypeError('Failed to fetch');
        finished += 1;
        return { status: 'completed', aggregateId: 's-1', result: { nextWorkoutId: null } };
      },
    });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    expect((await gateway.finishSession(session, finishOptions)).offline).toBe(true);
    const stored = Object.keys(localStorage).map((k) => localStorage.getItem(k) ?? '').join('\n');
    expect(stored).not.toMatch(/loadKg|reps|pegada|cansado|pullover/i);
    online = true;
    window.dispatchEvent(new Event('online'));
    await new Promise((r) => setTimeout(r, 10));
    expect(finished).toBe(1);
  });

  it('[RF-APP-DADOS-005] C03 Trabalho em andamento previsto em requisito: the sets logged without connection wait in the tab and go when it returns', async () => {
    let online = false;
    const sent: HttpRequest[] = [];
    const { http } = fakeHttp({
      ...context,
      FinishWorkoutSession: (request: HttpRequest) => {
        if (!online) throw new TypeError('Failed to fetch');
        sent.push(request);
        return { status: 'completed', aggregateId: 's-1', result: { nextWorkoutId: null } };
      },
    });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    expect((await gateway.finishSession(session, finishOptions)).offline).toBe(true);
    expect(sent).toEqual([]);
    online = true;
    window.dispatchEvent(new Event('online'));
    await new Promise((r) => setTimeout(r, 10));
    expect(JSON.stringify(sent.map((r) => r.body))).toMatch(/"reps":12/);
  });

  it('a session kept whole by an older build is dropped from the browser when read', async () => {
    localStorage.setItem('mfp.workouts.session.s-1', JSON.stringify({ revision: 2, unsynced: { ...session, unsynced: true } }));
    const { http } = fakeHttp({ ...context, GetActiveWorkoutSession: { session: wire(2) } });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    await gateway.getActiveSession('m-1');
    expect(localStorage.getItem('mfp.workouts.session.s-1')).not.toContain('pegada');
  });
});
