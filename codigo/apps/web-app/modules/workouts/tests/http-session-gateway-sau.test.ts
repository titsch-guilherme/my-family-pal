// @vitest-environment jsdom
// The guided web session keeps nothing of the workout in the browser and follows the service's draft revision
// (code review cr01: SAU-007 and SAU-008; RN-SAU-EXECUCAO-010, ADR-0038, RF-SAU-EXECUCAO-009).
import { HttpError, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { afterEach, describe, expect, it } from 'vitest';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpSessionGateway } from '../src/adapters/outbound/http-session-gateway.ts';
import { createFakeSessionDevice } from '../src/adapters/outbound/fake-session-device.ts';
import { changesOnTheirWay, createSessionUseCases, forgetEndedSessions, forgetFamilySessions } from '../src/application/session-use-cases.ts';
import type { LibraryGateway } from '../src/domain/library-gateway.ts';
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
  /** The gateway with the error of the app's real client, under the use cases; `state.fails` is how each command fails now. */
  const visit = () => {
    const state: { fails: HttpError | null; lostAnswer: boolean } = { fails: noConnection(), lostAnswer: false };
    const sent: Array<{ readonly name: string; readonly body: { readonly sessionId: string; readonly finishedAt?: string; readonly exercises?: unknown } }> = [];
    const command = (name: string, result: object) => (request: HttpRequest) => {
      if (state.fails && !state.lostAnswer) throw state.fails;
      sent.push({ name, body: request.body as never });
      if (state.fails) throw state.fails;
      return { status: 'completed', aggregateId: 's-1', result };
    };
    const { http } = fakeHttp({
      ...context,
      GetActiveWorkoutSession: { session: null },
      GetWorkoutSessionSummary: { exercises: session.exercises.map((e) => ({ ...e, sets: e.sets.map((x, setIndex) => ({ ...x, setIndex })) })), records: [] },
      UpdateWorkoutSessionDraft: command('UpdateWorkoutSessionDraft', {}),
      FinishWorkoutSession: command('FinishWorkoutSession', { nextWorkoutId: null }),
    });
    const household = createHttpHousehold(http);
    const uc = createSessionUseCases(createHttpSessionGateway(http, household), {} as LibraryGateway, { ...household, now: () => Date.parse('2026-12-08T13:40:00Z') }, createFakeSessionDevice());
    const connect = async (fails: HttpError | null = null) => {
      state.fails = fails;
      window.dispatchEvent(new Event('online'));
      await new Promise((r) => setTimeout(r, 10));
    };
    const finish = () => uc.finish(session, { updateWorkout: false, useTodayLoadsAsTargets: false, recordedBy: 'm-1', note: 'cansado' });
    return { state, sent, uc, connect, finish };
  };
  const noConnection = () => new HttpError({ kind: 'network', correlationId: 'c', cause: new TypeError('Failed to fetch') });
  const unavailable = () => new HttpError({ kind: 'http', status: 503, correlationId: 'c' });
  const refused = () => new HttpError({ kind: 'http', status: 422, correlationId: 'c' });
  afterEach(() => forgetEndedSessions());

  it('[RF-SAU-EXECUCAO-009] C02 a save without connection keeps no set, load or note, and is sent when the connection returns', async () => {
    const { sent, connect, finish } = visit();
    const result = await finish();
    expect(result.offline).toBe(true);
    const stored = Object.keys(localStorage).map((k) => localStorage.getItem(k) ?? '').join('\n');
    expect(stored).not.toMatch(/loadKg|reps|pegada|cansado|pullover/i);
    expect(changesOnTheirWay()).toBe(1);
    await connect(noConnection());
    await connect(unavailable());
    expect(sent).toEqual([]);
    await connect();
    await connect();
    expect(sent.map((x) => x.name)).toEqual(['FinishWorkoutSession']);
    expect(await result.sent).toMatchObject({ offline: false });
    expect(changesOnTheirWay()).toBe(0);
  });

  it('[RF-SAU-EXECUCAO-009] C02 the answer of the save was lost: the same workout goes again, for the service to answer as saved', async () => {
    const { state, sent, connect, finish } = visit();
    state.lostAnswer = true;
    expect((await finish()).offline).toBe(true);
    await connect();
    expect(sent).toHaveLength(2);
    expect(sent[1]).toEqual(sent[0]);
  });

  it('[RF-SAU-EXECUCAO-009] C02 a save refused when the connection returns is told, and does not go again', async () => {
    const { sent, connect, finish } = visit();
    const { sent: arrival } = await finish();
    const told = expect(arrival).rejects.toMatchObject({ status: 422 });
    await connect(refused());
    await told;
    await connect();
    expect(sent).toEqual([]);
  });

  it('[RF-SAU-EXECUCAO-009] C02 the family was left without connection: nothing of it goes later', async () => {
    const { sent, uc, connect, finish } = visit();
    uc.hold(session, session);
    const { sent: arrival } = await finish();
    uc.hold({ ...session, memberId: 'm-2' }, session);
    forgetFamilySessions();
    await connect();
    expect(await arrival).toBeNull();
    expect(sent).toEqual([]);
    expect(changesOnTheirWay()).toBe(0);
  });

  it('[RF-SAU-EXECUCAO-009] C02 the family was left while the save was on its way, and it found no connection: it does not go again', async () => {
    const { sent, connect, finish } = visit();
    const saving = finish();
    forgetFamilySessions();
    expect((await saving).sent).toBeUndefined();
    await connect();
    expect(sent).toEqual([]);
    expect(changesOnTheirWay()).toBe(0);
  });

  it('[RF-SAU-EXECUCAO-009] C02 sets refused with no screen of the workout open: the next one that opens is told, once', async () => {
    const { uc, connect } = visit();
    uc.hold(session, session);
    await connect(refused());
    const told: Array<ActiveSession | null> = [];
    uc.onResent('m-2', (saved) => told.push(saved))();
    expect(told).toEqual([]);
    uc.onResent('m-1', (saved) => told.push(saved))();
    uc.onResent('m-1', (saved) => told.push(saved))();
    expect(told).toEqual([null]);
  });

  it('[RF-APP-DADOS-005] C03 Trabalho em andamento previsto em requisito: the sets logged without connection wait in the tab and go when it returns', async () => {
    const { sent, uc, connect } = visit();
    const failure = await uc.saveSet(session, 0, 0, session).catch((e: unknown) => e);
    expect(uc.foundNoConnection(failure)).toBe(true);
    uc.hold(session, session);
    // The screen that opens meanwhile has them, without asking the service.
    expect(await uc.getActiveSession('m-1')).toBe(session);
    expect(localStorage.length).toBe(0);
    await connect(unavailable());
    expect(sent).toEqual([]);
    await connect();
    await connect();
    expect(sent.map((x) => x.name)).toEqual(['UpdateWorkoutSessionDraft']);
    expect(JSON.stringify(sent[0]!.body.exercises)).toMatch(/"reps":12/);
    expect(changesOnTheirWay()).toBe(0);
  });

  it('a session kept whole by an older build is dropped from the browser when read', async () => {
    localStorage.setItem('mfp.workouts.session.s-1', JSON.stringify({ revision: 2, unsynced: { ...session, unsynced: true } }));
    const { http } = fakeHttp({ ...context, GetActiveWorkoutSession: { session: wire(2) } });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    await gateway.getActiveSession('m-1');
    expect(localStorage.getItem('mfp.workouts.session.s-1')).not.toContain('pegada');
  });
});
