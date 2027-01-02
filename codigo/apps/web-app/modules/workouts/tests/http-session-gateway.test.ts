// The HTTP adapter of the guided session over the health contract answers (x-result, commit 73dea14f): the draft
// revision comes from StartWorkoutSession, and FinishWorkoutSession names the next workout by
// `nextWorkoutId` (resolved to the plan position and name for the snackbar).
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import GetExerciseHistory from '@mfp/contracts/health/queries/GetExerciseHistory.v1.json' with { type: 'json' };
import { Ajv2020 } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpSessionGateway } from '../src/adapters/outbound/http-session-gateway.ts';
import { deviceTimeZone, localToday } from '../src/adapters/outbound/local-date.ts';
import { createSessionUseCases } from '../src/application/session-use-cases.ts';
import { expectCommandsFollowContract, expectTimeZoneOnHealthCalls, recordingHttp } from './health-contract.ts';
import { recordSets, type ActiveSession } from '../src/domain/session.ts';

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

  it('[RF-SAU-EXECUCAO-001] asks for the records before the session exists, so that they do not wait for the service to take it in (DIV-2931)', async () => {
    const { http, calls } = fakeHttp({ ...context, ListPersonalRecords: { items: [] }, StartWorkoutSession: { status: 'completed', aggregateId: 's-1', versions: [{ aggregateId: 'session/s-1', version: 1 }], result: { sessionId: 's-1', revision: 1, exercises: [] } }, GetActiveWorkoutSession: { session: wire } });
    await createHttpSessionGateway(http, createHttpHousehold(http)).startSession('m-1', null, 's-1');
    const records = calls.filter((c) => c.path.endsWith('/ListPersonalRecords'));
    expect(records).toHaveLength(1);
    expect(JSON.stringify(records[0])).not.toContain('session/s-1');
  });

  it('waits for the read model to have the session it just started', async () => {
    const { http } = fakeHttp({ ...context, StartWorkoutSession: { status: 'completed', aggregateId: 's-1', result: { sessionId: 's-1', revision: 1, exercises: [] } }, GetActiveWorkoutSession: { session: wire } });
    const request = http.request.bind(http);
    let reads = 0;
    const behind = { request: async (r: HttpRequest) => (r.path.endsWith('/GetActiveWorkoutSession') && ++reads === 1 ? { ...(await request(r)), data: { session: null } } : request(r)) } as HttpClient;
    expect((await createHttpSessionGateway(behind, createHttpHousehold(behind)).startSession('m-1', null, 's-1')).sessionId).toBe('s-1');
    expect(reads).toBe(2);
  });

  it('[RF-SAU-EXERCICIO-006] C01 takes the marks to beat from the history when the service has no record yet, and reads it once', async () => {
    const done = { setIndex: 0, reps: 12, loadKg: 14, completedAt: '2026-12-08T12:50:00Z' };
    const { http, calls } = fakeHttp({
      ...context,
      GetActiveWorkoutSession: { session: { ...wire, exercises: [{ exerciseId: 'dumbbell-pullover', exerciseName: 'Pullover com halter', sets: [done] }, { exerciseId: 'push-up', exerciseName: 'Flexão de braços', sets: [{ setIndex: 0, reps: 10 }] }] } },
      GetExercise: { exerciseId: 'dumbbell-pullover', name: 'Pullover com halter', primaryMuscles: ['chest'], secondaryMuscles: [], equipment: 'dumbbell_pair', logType: 'weight_reps' },
      ListPersonalRecords: { items: [] },
      GetExerciseHistory: { items: [{ sessionId: 's-0', performedAt: '2026-12-01T12:00:00Z', sets: [{ ...done, loadKg: 10 }], estimatedOneRepMaxKg: 14, volumeKg: 240 }], nextToken: null },
    });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    const read = await gateway.getActiveSession('m-1');
    await gateway.getActiveSession('m-1');
    expect(recordSets(read!.exercises[0]!)).toEqual(new Set([0]));
    expect(calls.filter((c) => c.path.endsWith('/GetExerciseHistory'))).toHaveLength(1);
  });

  it('[RF-SAU-EXECUCAO-015] C01 the card and Treinos read only the session, however many exercises it has', async () => {
    const sets = [{ setIndex: 1, reps: 10 }, { setIndex: 0, reps: 12, loadKg: 14, completedAt: '2026-12-08T12:50:00Z' }];
    const { http, calls } = fakeHttp({ ...context, GetActiveWorkoutSession: { session: { ...wire, workoutName: 'Puxar 1', exercises: [{ exerciseId: 'dumbbell-pullover', sets }, { exerciseId: 'push-up', sets, skipped: true }] } } });
    const read = await createHttpSessionGateway(http, createHttpHousehold(http)).getSessionProgress('m-1');
    expect(read?.workoutName).toBe('Puxar 1');
    expect(read?.exercises).toEqual([
      { exerciseId: 'dumbbell-pullover', sets: [{ reps: 12, loadKg: 14, completedAt: '2026-12-08T12:50:00Z' }, { reps: 10 }] },
      { exerciseId: 'push-up', sets: [{ reps: 12, loadKg: 14, completedAt: '2026-12-08T12:50:00Z' }, { reps: 10 }], skipped: true },
    ]);
    expect(calls.map((c) => c.path.split('/').pop()).filter((name) => !(name! in context))).toEqual(['GetActiveWorkoutSession']);
  });

  it('a set logged goes with the whole session and its revision, never by position alone (DEC-2800)', async () => {
    const { http } = fakeHttp({ ...context, UpdateWorkoutSessionDraft: { status: 'completed', aggregateId: 's-1' } });
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    expect((await gateway.logSet(session, 0, 0)).revision).toBe(session.revision + 1);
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

  it('[RF-SAU-EXECUCAO-008] C07 says the workout stayed only when an option was asked for and the service refused it', async () => {
    const finish = async (updateWorkout: boolean, workoutUpdated?: boolean) => {
      const result = { durationMinutes: 58, setCount: 21, volumeKg: 6748, musclesPrimary: [], musclesSecondary: [], records: [], nextWorkoutId: null, createdWorkoutId: null, ...(workoutUpdated === undefined ? {} : { workoutUpdated }) };
      const { http } = fakeHttp({ ...context, FinishWorkoutSession: { status: 'completed', aggregateId: 's-1', result } });
      const saved = await createHttpSessionGateway(http, createHttpHousehold(http)).finishSession(session, { finishedAt: '2026-12-08T13:40:00Z', updateWorkout, useTodayLoadsAsTargets: false, recordedBy: 'm-1' } as never);
      return saved.workoutEdited ?? false;
    };
    expect(await finish(true, false)).toBe(true);
    expect(await finish(true, true)).toBe(false);
    expect(await finish(false, false)).toBe(false);
    // A service from before the field says nothing.
    expect(await finish(true)).toBe(false);
  });
});

describe('[RF-SAU-EXECUCAO-006] C01 Nota do exercício: the note of the last session comes from the service', () => {
  it('[RF-SAU-EXECUCAO-006] C01 reads it from GetExerciseHistory, which is the only answer that has it', async () => {
    const history = {
      items: [
        { sessionId: 's-9', performedAt: '2026-12-05T12:00:00Z', sets: [{ setIndex: 0, reps: 12, loadKg: 14, completedAt: '2026-12-05T12:10:00Z' }], estimatedOneRepMaxKg: 19.6, volumeKg: 336, note: 'banco no furo 3' },
        { sessionId: 's-8', performedAt: '2026-12-01T12:00:00Z', sets: [{ setIndex: 0, reps: 12, loadKg: 14, completedAt: '2026-12-01T12:10:00Z' }], estimatedOneRepMaxKg: 19.6, volumeKg: 336 },
      ],
      nextToken: null,
    };
    // The answer used here is one the service can give.
    const ajv = new Ajv2020({ strict: false, multipleOfPrecision: 6 });
    (addFormats as unknown as (a: Ajv2020) => void)(ajv);
    const valid = ajv.validate(GetExerciseHistory.properties.result, history);
    expect(valid, JSON.stringify(ajv.errors)).toBe(true);
    const { http, calls } = fakeHttp({ ...context, GetExerciseHistory: history });
    const household = createHttpHousehold(http);
    const uc = createSessionUseCases(createHttpSessionGateway(http, household), null as never, household, null as never);
    const last = await uc.lastTime({ memberId: 'm-1', displayName: 'Guilherme', kind: 'adult' } as never, session.exercises[0]!);
    expect(last.note).toBe('banco no furo 3');
    expect(calls.filter((c) => c.path.endsWith('/GetExerciseHistory'))).toHaveLength(1);
  });
});

describe('[RF-SAU-EXECUCAO-005] the sheet does not offer what the session already has (RN-SAU-TREINO-014)', () => {
  const summary = (exerciseId: string, name: string) => ({ exerciseId, name, primaryMuscles: ['chest'], equipment: 'dumbbell_pair', logType: 'weight_reps' });
  const twoExercises = { ...session, exercises: [...session.exercises, { ...session.exercises[0]!, exerciseId: 'push-up', exerciseName: 'Flexão de braços' }] } as ActiveSession;
  const choices = async (exerciseId: string | null, text: string) => {
    // The service does not know the session: it answers with the exercises in it too.
    const { http } = fakeHttp({ ...context, SearchExercises: { items: [summary('push-up', 'Flexão de braços'), summary('dumbbell-pullover', 'Pullover com halter'), summary('dumbbell-fly', 'Crucifixo com halteres')], nextToken: null } });
    const household = createHttpHousehold(http);
    const uc = createSessionUseCases(createHttpSessionGateway(http, household), null as never, household, null as never);
    return uc.exerciseChoices(twoExercises, exerciseId, text);
  };
  const offered = async (exerciseId: string | null, text: string) => (await choices(exerciseId, text)).filter((c) => !c.inSession).map((c) => c.exercise.exerciseId);

  it('[RF-SAU-EXECUCAO-005] C02 Trocar na hora', async () => {
    expect(await offered('dumbbell-pullover', '')).toEqual(['dumbbell-fly']);
    expect(await offered('dumbbell-pullover', 'halter')).toEqual(['dumbbell-fly']);
  });

  it('[RF-SAU-EXECUCAO-005] C03 Adicionar exercício na hora', async () => {
    expect(await offered(null, '')).toEqual(['dumbbell-fly']);
  });

  it('[RF-SAU-EXECUCAO-005] C15 a typed name brings what the session already has, marked, in the order of the search', async () => {
    const marked = [['push-up', true], ['dumbbell-pullover', true], ['dumbbell-fly', undefined]];
    for (const exerciseId of ['dumbbell-pullover', null]) expect((await choices(exerciseId, 'halter')).map((c) => [c.exercise.exerciseId, c.inSession])).toEqual(marked);
  });
});

describe('HTTP session gateway follows the health contract', () => {
  const answers = {
    ...context,
    StartWorkoutSession: { status: 'completed', aggregateId: 's-1', result: { sessionId: 's-1', revision: 1, exercises: [] } },
    GetActiveWorkoutSession: { session: wire },
    UpdateWorkoutSessionDraft: { status: 'completed', aggregateId: 's-1' },
    FinishWorkoutSession: { status: 'completed', aggregateId: 's-1', result: { durationMinutes: 58, setCount: 1, volumeKg: 168, musclesPrimary: [], musclesSecondary: [], records: [], nextWorkoutId: null, createdWorkoutId: null } },
    DiscardWorkoutSession: { status: 'completed', aggregateId: 's-1' },
    ListPersonalRecords: { items: [] },
  };
  const logged = {
    ...session,
    note: 'bom treino',
    exercises: [{ ...session.exercises[0]!, sets: [{ reps: 12, loadKg: 14, completedAt: '2026-12-08T12:50:00Z' }, { reps: 10, loadKg: 16 }], note: 'pegada aberta' }],
  } as unknown as ActiveSession;

  it('every command body it sends is valid against codigo/contratos/health/commands', async () => {
    const { http, calls } = recordingHttp(answers);
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    await gateway.startSession('m-1', 'w-pull-1', 's-1');
    await gateway.startSession('m-1', null, 's-2');
    await gateway.logSet(logged, 0, 0);
    await gateway.saveDraft(logged);
    await gateway.finishSession(logged, { finishedAt: '2026-12-08T13:40:00Z', updateWorkout: true, useTodayLoadsAsTargets: true, recordedBy: 'm-1', note: 'cansado' });
    await gateway.finishSession({ ...logged, workoutId: null }, { finishedAt: '2026-12-08T13:40:00Z', updateWorkout: false, useTodayLoadsAsTargets: false, recordedBy: 'm-1', saveAsNewWorkoutName: 'Treino livre 8/12' });
    await gateway.discardSession(logged);
    const checked = expectCommandsFollowContract(calls);
    expect(new Set(checked)).toEqual(new Set(['StartWorkoutSession', 'UpdateWorkoutSessionDraft', 'FinishWorkoutSession', 'DiscardWorkoutSession']));
  });

  it('every health call carries X-Time-Zone with the device time zone, and family calls do not (DEC-120, B4)', async () => {
    const { http, calls } = recordingHttp(answers);
    const gateway = createHttpSessionGateway(http, createHttpHousehold(http));
    await gateway.getActiveSession('m-1');
    await gateway.discardSession(logged);
    expectTimeZoneOnHealthCalls(calls, deviceTimeZone());
  });

  it('B3 the household today is the local date at 22:30, not the UTC date', () => {
    expect(localToday(new Date(2026, 11, 8, 22, 30))).toBe('2026-12-08');
  });
});

describe('Relógio da série guardado no aparelho (RF-SAU-EXECUCAO-016)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('[RF-SAU-EXECUCAO-016] C12 App fechado durante a contagem: o relógio volta ao reabrir, sem passar pelo serviço', async () => {
    const kept = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
    const timer = { exercise: 0, set: 0, mode: 'stopwatch' as const, targetSeconds: 1200, phase: 'run' as const, startedAt: 1_000 };
    const { http, calls } = fakeHttp({ ...context, ListPersonalRecords: { items: [] }, GetActiveWorkoutSession: { session: wire } });
    await createHttpSessionGateway(http, createHttpHousehold(http)).keepOnDevice({ ...session, timer });
    expect(calls).toEqual([]);
    // Another page: a new gateway reads the session from the service and the clock from the device.
    const reopened = createHttpSessionGateway(http, createHttpHousehold(http));
    expect((await reopened.getActiveSession('m-1'))?.timer).toEqual(timer);
    await reopened.keepOnDevice({ ...session, timer: null });
    expect((await reopened.getActiveSession('m-1'))?.timer).toBeNull();
  });
});
