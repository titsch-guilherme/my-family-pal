// @vitest-environment jsdom
// The same workout open in two tabs or devices (DIV-2789): what waited for the connection adds the sets done without it to
// what the service has, and takes nothing away. The service here keeps a session and a revision, as the real one does.
import { HttpError, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeSessionDevice } from '../src/adapters/outbound/fake-session-device.ts';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpSessionGateway } from '../src/adapters/outbound/http-session-gateway.ts';
import { changesOnTheirWay, createSessionUseCases, forgetEndedSessions } from '../src/application/session-use-cases.ts';
import type { LibraryGateway } from '../src/domain/library-gateway.ts';
import { addSet, doneSetCount, type ActiveSession, type SessionSet } from '../src/domain/session.ts';

interface Wire {
  exercises: Array<{ exerciseId: string; exerciseName: string; restSeconds: number; supersetGroup: number | null; note?: string; sets: Array<SessionSet & { setIndex: number }> }>;
  revision: number;
  [other: string]: unknown;
}
const ready: SessionSet = { reps: 12, loadKg: 14 };
const exercise = (exerciseId: string, sets: number) => ({ exerciseId, exerciseName: exerciseId, restSeconds: 90, supersetGroup: null, sets: Array.from({ length: sets }, (_, setIndex) => ({ setIndex, ...ready })) });
const refusal = (status: number, code: string) => new HttpError({ kind: 'http', status, problem: { type: 'about:blank', title: code, status, code } as never, correlationId: 'c' });
const noConnection = () => new HttpError({ kind: 'network', correlationId: 'c' });

/** A service with the workout in progress, and the page that opens it. */
async function start(count = 3) {
  const service: { session: Wire | null; finished: Wire[]; drafts: number } = {
    session: { sessionId: 's-1', memberId: 'm-1', workoutId: null, startedAt: '2026-12-08T12:42:00Z', lastActivityAt: '2026-12-08T12:42:00Z', recordedBy: 'm-1', stale: false, revision: 1, exercises: [exercise('pullover', count), exercise('row', 2)] },
    finished: [],
    drafts: 0,
  };
  const connection: { mode: 'on' | 'off' | 'answers-lost' } = { mode: 'on' };
  const answer = (name: string, body: Wire): unknown => {
    if (name === 'GetMyContext') return { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } };
    if (name === 'ListFamilyMembers') return { items: [{ memberId: 'm-1', displayName: 'Ana', kind: 'adult', status: 'active' }], nextToken: null };
    if (name === 'GetActiveWorkoutSession') return { session: service.session && structuredClone(service.session) };
    if (name === 'GetExercise') return { exerciseId: 'x', name: 'x', primaryMuscles: [], secondaryMuscles: [], equipment: 'barbell', logType: 'weight_reps' };
    if (name === 'ListPersonalRecords' || name === 'GetExerciseHistory') return { items: [] };
    const accepted = (result: object) => ({ status: 'completed', aggregateId: 's-1', result });
    if (name === 'FinishWorkoutSession') {
      if (service.finished.length === 0) service.finished.push(structuredClone(body));
      service.session = null;
      return accepted({ nextWorkoutId: null });
    }
    if (!service.session) throw refusal(409, 'session-not-in-progress');
    if (name === 'LogWorkoutSet') {
      const { sessionId: _s, exerciseIndex, ...set } = body as unknown as { sessionId: string; exerciseIndex: number; setIndex: number };
      service.session.exercises[exerciseIndex]!.sets[set.setIndex] = set;
      return accepted({ revision: ++service.session.revision });
    }
    if (body.revision <= service.session.revision) throw refusal(409, 'stale-draft');
    service.drafts += 1;
    service.session = { ...service.session, ...structuredClone({ exercises: body.exercises, revision: body.revision, note: body.note }) };
    return accepted({});
  };
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      if (connection.mode === 'off') throw noConnection();
      const data = answer(request.path.split('/').pop()!, request.body as Wire) as T;
      if (connection.mode === 'answers-lost' && request.body) throw noConnection();
      return { status: 200, headers: new Headers(), data, correlationId: 'c' };
    },
  };
  const household = createHttpHousehold(http);
  let clock = Date.parse('2026-12-08T13:00:00Z');
  const uc = createSessionUseCases(createHttpSessionGateway(http, household), {} as LibraryGateway, { ...household, now: () => (clock += 60_000) }, createFakeSessionDevice());
  let confirmed = (await uc.getActiveSession('m-1'))!;
  let shown = confirmed;
  /** This page, without connection: each change as the screen makes it. */
  const here = async (edit: (s: ActiveSession) => ActiveSession, save = (s: ActiveSession) => uc.change(s)) => {
    shown = { ...edit(shown), revision: confirmed.revision };
    try {
      confirmed = await save(shown);
    } catch (e) {
      if (!uc.foundNoConnection(e)) throw e;
      uc.hold(shown, confirmed);
    }
  };
  const logHere = (ex: number, set: number, x: SessionSet = ready) => here((s) => uc.logged(s, ex, set, x), (s) => uc.saveSet(s, ex, set));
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
  return { service, connection, uc, here, logHere, there, connect, sets, shown: () => shown };
}
const done = (reps: number, minute: number): SessionSet => ({ reps, loadKg: 20, completedAt: `2026-12-08T12:${minute}:00.000Z` });

afterEach(() => {
  forgetEndedSessions();
  localStorage.clear();
});

describe('RF-SAU-EXECUCAO-009 Sem rede, com o treino aberto em outra aba', () => {
  it('[RF-SAU-EXECUCAO-009] C02 the set done here joins the ones the other tab saved', async () => {
    const p = await start(4);
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    p.there((s) => [0, 1, 2].forEach((i) => (s.exercises[0]!.sets[i] = { setIndex: i, ...done(8, 50 + i) })));
    const told: Array<ActiveSession | null> = [];
    p.uc.onResent('m-1', (saved) => told.push(saved));
    await p.connect();
    expect(p.sets()).toEqual(['8x20', '8x20', '8x20', '12x14']);
    // The screen has all of them, to send with its next change.
    expect(doneSetCount(p.uc.adopt(p.shown(), p.shown(), told[0]!))).toBe(4);
    expect(changesOnTheirWay()).toBe(0);
  });

  it('[RF-SAU-EXECUCAO-009] C02 with no set left to do, the one done here goes to the end: none is lost', async () => {
    const p = await start(2);
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    p.there((s) => [0, 1].forEach((i) => (s.exercises[0]!.sets[i] = { setIndex: i, ...done(8, 50 + i) })));
    await p.connect();
    expect(p.sets()).toEqual(['8x20', '8x20', '12x14']);
  });

  it('[RF-SAU-EXECUCAO-009] C02 a set corrected in the other tab stays as corrected there', async () => {
    const p = await start();
    await p.logHere(0, 0);
    p.connection.mode = 'off';
    await p.logHere(0, 1);
    p.there((s) => (s.exercises[0]!.sets[0] = { ...s.exercises[0]!.sets[0]!, reps: 9 }));
    await p.connect();
    expect(p.sets()).toEqual(['9x14', '12x14', '-']);
  });

  it('[RF-SAU-EXECUCAO-009] C02 a set corrected here goes only when the other tab left it as it was', async () => {
    for (const [there, result] of [[undefined, '10x14'], [9, '9x14']] as const) {
      const p = await start();
      await p.logHere(0, 0);
      p.connection.mode = 'off';
      await p.here((s) => p.uc.corrected(s, 0, 0, { reps: 10, loadKg: 14 }));
      p.there((s) => {
        if (there) s.exercises[0]!.sets[0] = { ...s.exercises[0]!.sets[0]!, reps: there };
        else s.exercises[1]!.sets[0] = { setIndex: 0, ...done(8, 50) };
      });
      await p.connect();
      expect(p.sets()[0]).toBe(result);
      forgetEndedSessions();
    }
  });

  it('[RF-SAU-EXECUCAO-009] C02 a set taken out in the other tab does not come back', async () => {
    const p = await start();
    await p.logHere(0, 0);
    p.connection.mode = 'off';
    await p.logHere(0, 1, { reps: 11, loadKg: 14 });
    p.there((s) => (s.exercises[0]!.sets = s.exercises[0]!.sets.slice(1).map((x, setIndex) => ({ ...x, setIndex }))));
    await p.connect();
    expect(p.sets().sort()).toEqual(['-', '11x14']);
  });

  it('[RF-SAU-EXECUCAO-009] C02 an exercise taken out in the other tab comes back with the sets done here alone', async () => {
    const p = await start();
    p.connection.mode = 'off';
    await p.logHere(1, 0);
    p.there((s) => s.exercises.pop());
    await p.connect();
    expect(p.service.session!.exercises.map((e) => [e.exerciseId, e.sets.length])).toEqual([['pullover', 3], ['row', 1]]);
  });

  it('[RF-SAU-EXECUCAO-009] C02 the answer was lost after the service took the set: it is there once, and the rest done here goes too', async () => {
    const p = await start();
    p.connection.mode = 'answers-lost';
    await p.logHere(0, 0);
    p.connection.mode = 'off';
    await p.here((s) => ({ ...addSet(s, 0), note: 'cansado' }));
    await p.connect();
    expect(p.sets()).toEqual(['12x14', '-', '-', '-']);
    expect(p.service.session!.note).toBe('cansado');
  });

  it('[RF-SAU-EXECUCAO-009] C02 the answer was lost and then the other tab corrected and added sets: nothing twice, nothing undone', async () => {
    const p = await start();
    p.connection.mode = 'answers-lost';
    await p.logHere(0, 0);
    p.connection.mode = 'off';
    await p.logHere(0, 1);
    p.there((s) => {
      s.exercises[0]!.sets[0] = { ...s.exercises[0]!.sets[0]!, reps: 9 };
      s.exercises[0]!.sets[2] = { setIndex: 2, ...done(8, 50) };
    });
    await p.connect();
    expect(p.sets()).toEqual(['9x14', '12x14', '8x20']);
  });

  it('[RF-SAU-EXECUCAO-009] C02 the workout was finished in the other tab: nothing opens it again, and the screen is told', async () => {
    const p = await start();
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    p.service.session = null;
    const told: Array<ActiveSession | null> = [];
    p.uc.onResent('m-1', (saved) => told.push(saved));
    await p.connect();
    expect(told).toEqual([null]);
    expect(p.service.drafts).toBe(0);
    expect(changesOnTheirWay()).toBe(0);
  });

  it('[RF-SAU-EXECUCAO-009] C02 saved here without connection: it goes with the sets of both tabs, once', async () => {
    const p = await start();
    p.connection.mode = 'off';
    await p.logHere(0, 0);
    const { sent } = await p.uc.finish(p.shown(), { updateWorkout: false, useTodayLoadsAsTargets: false, recordedBy: 'm-1' });
    p.there((s) => (s.exercises[1]!.sets[0] = { setIndex: 0, ...done(8, 50) }));
    await p.connect();
    await sent;
    expect(p.service.finished.map((s) => [p.sets(0, s), p.sets(1, s)])).toEqual([[['12x14', '-', '-'], ['8x20', '-']]]);
  });
});
