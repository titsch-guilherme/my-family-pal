// A service that keeps a workout in progress and its revision, as the real one does, and the pages that have it open
// (RF-SAU-EXECUCAO-009, DIV-2789).
import { HttpError, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { vi } from 'vitest';
import { createFakeSessionDevice } from '../src/adapters/outbound/fake-session-device.ts';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpSessionGateway } from '../src/adapters/outbound/http-session-gateway.ts';
import { createSessionUseCases, forgetEndedSessions } from '../src/application/session-use-cases.ts';
import type { LibraryGateway } from '../src/domain/library-gateway.ts';
import type { ActiveSession, SessionSet } from '../src/domain/session.ts';

export interface Wire {
  exercises: Array<{ exerciseId: string; exerciseName: string; restSeconds: number; supersetGroup: number | null; note?: string; sets: Array<SessionSet & { setIndex: number }> }>;
  revision: number;
  [other: string]: unknown;
}
export const ready: SessionSet = { reps: 12, loadKg: 14 };
const exercise = (exerciseId: string, sets: number) => ({ exerciseId, exerciseName: exerciseId, restSeconds: 90, supersetGroup: null, sets: Array.from({ length: sets }, (_, setIndex) => ({ setIndex, ...ready })) });
const refusal = (status: number, code: string) => new HttpError({ kind: 'http', status, problem: { type: 'about:blank', title: code, status, code } as never, correlationId: 'c' });
const noConnection = () => new HttpError({ kind: 'network', correlationId: 'c' });

/** A service with the workout in progress, and the page that opens it. */
export async function start(count = 3) {
  const service: { session: Wire | null; finished: Wire[]; drafts: number } = {
    session: { sessionId: 's-1', memberId: 'm-1', workoutId: null, startedAt: '2026-12-08T12:42:00Z', lastActivityAt: '2026-12-08T12:42:00Z', recordedBy: 'm-1', stale: false, revision: 1, exercises: [exercise('pullover', count), exercise('row', 2)] },
    finished: [],
    drafts: 0,
  };
  /** What makes the service slow to say what it has, or keeps changing it between the read and the next command. */
  const reading: { gate: Promise<void> | null; then: (() => void) | null } = { gate: null, then: null };
  const connection: { mode: 'on' | 'off' | 'answers-lost' } = { mode: 'on' };
  const answer = (name: string, body: Wire): unknown => {
    if (name === 'GetMyContext') return { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } };
    if (name === 'ListFamilyMembers') return { items: [{ memberId: 'm-1', displayName: 'Ana', kind: 'adult', status: 'active' }], nextToken: null };
    if (name === 'GetActiveWorkoutSession') return { session: service.session && structuredClone(service.session) };
    if (name === 'GetWorkoutSessionSummary') return structuredClone({ ...service.finished[0]!, workoutName: null });
    if (name === 'GetExercise') return { exerciseId: 'x', name: 'x', primaryMuscles: [], secondaryMuscles: [], equipment: 'barbell', logType: 'weight_reps' };
    if (name === 'ListPersonalRecords' || name === 'GetExerciseHistory') return { items: [] };
    const accepted = (result: object) => ({ status: 'completed', aggregateId: 's-1', result });
    if (name === 'FinishWorkoutSession') {
      if (service.finished.length === 0) service.finished.push(structuredClone(body));
      service.session = null;
      return accepted({ nextWorkoutId: null, setCount: service.finished[0]!.exercises.flatMap((e) => e.sets).filter((x) => x.completedAt).length });
    }
    if (!service.session) throw refusal(409, 'session-not-in-progress');
    if (name === 'LogWorkoutSet') {
      const { sessionId: _s, exerciseIndex, ...set } = body as unknown as { sessionId: string; exerciseIndex: number; setIndex: number };
      service.session.exercises[exerciseIndex]!.sets[set.setIndex] = set;
      return accepted({ revision: ++service.session.revision });
    }
    if (body.revision <= service.session.revision) throw refusal(409, 'stale-draft');
    service.drafts += 1;
    service.session = { ...service.session, ...structuredClone({ exercises: body.exercises, revision: body.revision, note: body.note, pausedSeconds: body.pausedSeconds, pausedAt: body.pausedAt }) };
    return accepted({});
  };
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      if (connection.mode === 'off') throw noConnection();
      const read = request.path.endsWith('GetActiveWorkoutSession');
      if (read) await reading.gate;
      const data = answer(request.path.split('/').pop()!, request.body as Wire) as T;
      if (read) reading.then?.();
      if (connection.mode === 'answers-lost' && request.body) throw noConnection();
      return { status: 200, headers: new Headers(), data, correlationId: 'c' };
    },
  };
  const household = createHttpHousehold(http);
  let clock = Date.parse('2026-12-08T13:00:00Z');
  const now = () => (clock += 60_000);
  const uc = createSessionUseCases(createHttpSessionGateway(http, household), {} as LibraryGateway, { ...household, now }, createFakeSessionDevice());
  let confirmed = (await uc.getActiveSession('m-1'))!;
  let shown = confirmed;
  /** This page, without connection: each change as the screen makes it. */
  const here = async (edit: (s: ActiveSession) => ActiveSession, save = (s: ActiveSession, base: ActiveSession) => uc.change(s, base)) => {
    shown = { ...edit(shown), revision: confirmed.revision };
    try {
      confirmed = await save(shown, confirmed);
      shown = uc.adopt(shown, shown, confirmed);
    } catch (e) {
      if (!uc.foundNoConnection(e)) throw e;
      uc.hold(shown, confirmed);
    }
  };
  uc.onResent('m-1', (saved, sent) => {
    if (saved) [confirmed, shown] = [saved, uc.adopt(shown, sent, saved)];
  });
  const logHere = (ex: number, set: number, x: SessionSet = ready) => here((s) => uc.logged(s, ex, set, x), (s, base) => uc.saveSet(s, ex, set, base));
  /** The other tab, which has the service's session and changes it. */
  const there = (edit: (s: Wire) => void) => {
    edit(service.session!);
    service.session!.revision += 1;
  };
  const connect = async () => {
    connection.mode = 'on';
    window.dispatchEvent(new Event('online'));
    await new Promise((r) => setTimeout(r, 15));
  };
  const sets = (ex = 0, s: Pick<Wire, 'exercises'> = service.session!) => s.exercises[ex]!.sets.map((x) => (x.completedAt ? `${x.reps}x${x.loadKg}` : '-'));
  /** Another tab with this same code: its modules are its own. */
  const otherTab = async () => {
    vi.resetModules();
    const [useCases, gateway] = await Promise.all([import('../src/application/session-use-cases.ts'), import('../src/adapters/outbound/http-session-gateway.ts')]);
    const its = useCases.createSessionUseCases(gateway.createHttpSessionGateway(http, household), {} as LibraryGateway, { ...household, now }, createFakeSessionDevice());
    let b = (await its.getActiveSession('m-1'))!;
    return {
      shown: () => b,
      log: async (ex: number, set: number, x: SessionSet = { reps: 8, loadKg: 20 }) => void (b = await its.saveSet(its.logged(b, ex, set, x), ex, set, b)),
      change: async (edit: (s: ActiveSession) => ActiveSession) => void (b = await its.change(edit(b), b)),
      finish: () => its.finish(b, { updateWorkout: false, useTodayLoadsAsTargets: false, recordedBy: 'm-1' }),
    };
  };
  const save = () => uc.finish(shown, { updateWorkout: false, useTodayLoadsAsTargets: false, recordedBy: 'm-1' });
  return { reading, otherTab, save, service, connection, uc, here, logHere, there, connect, sets, shown: () => shown };
}
export const done = (reps: number, minute: number): SessionSet => ({ reps, loadKg: 20, completedAt: `2026-12-08T12:${minute}:00.000Z` });

/** Ends the page of a test: what still waited for the connection is let go. */
export async function leave(): Promise<void> {
  forgetEndedSessions();
  window.dispatchEvent(new Event('online'));
  await new Promise((r) => setTimeout(r, 5));
  localStorage.clear();
}
