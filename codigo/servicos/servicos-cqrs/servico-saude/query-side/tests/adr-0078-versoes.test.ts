// ADR-0078, amendment of 2026-12-20 (DEC-900): in health the aggregate is the document. A query of one item accepts
// `minVersion` of that item; every query accepts `versions` (`<kind>/<id>:<version>` pairs) and waits for the pairs of
// the kinds it reads. While the projection is behind, 409 `projection-behind` with `Retry-After`, also when the document
// is not there yet; a removed document is caught up by its tombstone. Without the parameters nothing changes.
import { describe, expect, it } from 'vitest';
import { READ_SCOPES } from '../src/application/queries.ts';
import type { DocKind } from '../src/domain/model.ts';
import { FAMILY, PEOPLE, assessment, customExercise, entry, exerciseVideo, goal, healthProfile, makeHarness, plan, session, sessionExercise, sets, trainingDefaults, workout } from './helpers.ts';

const DONE = '2026-12-07T10:00:00.000Z';

describe('ADR-0078 minVersion e versions nas consultas da saúde (DEC-900)', () => {
  it('[RF-APP-DADOS-006] the summary of a session just finished: 409 until projected, then the summary; 404 still means not found', async () => {
    const h = await makeHarness();
    const behind = await h.get(PEOPLE.guilherme, 'GetWorkoutSessionSummary', { sessionId: 'S1', minVersion: 1 });
    expect(behind.status).toBe(409);
    expect(behind.body.code).toBe('projection-behind');
    expect((await h.get(PEOPLE.guilherme, 'GetWorkoutSessionSummary', { sessionId: 'S1' })).status).toBe(404);
    await h.save(session('S1', 'guilherme', DONE, [sessionExercise('back-squat', sets(DONE, [80, 5]))]));
    expect(await h.ok(PEOPLE.guilherme, 'GetWorkoutSessionSummary', { sessionId: 'S1', minVersion: 1 })).toMatchObject({ sessionId: 'S1', setCount: 1 });
  });

  it('[RF-APP-DADOS-006] the workouts list waits for a workout created at the end of the workout and for the new version of one updated', async () => {
    const h = await makeHarness();
    await h.save(workout('WA', 'guilherme', 'Treino A', [{ exerciseId: 'push-up' }]));
    const versions = 'workout/WA:2,workout/WN:1,session/S1:1';
    const behind = await h.get(PEOPLE.guilherme, 'ListWorkouts', { memberId: 'guilherme', versions });
    expect(behind.status).toBe(409);
    await h.save(workout('WA', 'guilherme', 'Treino A', [{ exerciseId: 'push-up', sets: [{ reps: 12 }] }]), workout('WN', 'guilherme', 'Treino novo', [{ exerciseId: 'push-up' }]));
    expect((await h.get(PEOPLE.guilherme, 'ListWorkouts', { memberId: 'guilherme', versions })).status).toBe(409);
    await h.save(session('S1', 'guilherme', DONE, [sessionExercise('push-up', sets(DONE, [null, 10]))], { workoutId: 'WA' }));
    const list = await h.ok<{ items: Array<{ workoutId: string; lastSessionAt: string | null }> }>(PEOPLE.guilherme, 'ListWorkouts', { memberId: 'guilherme', versions });
    expect(list.items.map((w) => w.workoutId)).toEqual(['WA', 'WN']);
    expect(list.items[0]!.lastSessionAt).toBe(DONE);
  });

  it('[RF-APP-DADOS-006] a removed document is caught up once its tombstone is projected, whatever the version', async () => {
    const h = await makeHarness();
    await h.save(workout('WA', 'guilherme', 'Treino A', [{ exerciseId: 'push-up' }]));
    expect((await h.get(PEOPLE.guilherme, 'ListWorkouts', { memberId: 'guilherme', versions: 'workout/WA:2' })).status).toBe(409);
    await h.read.remove(FAMILY, 'WORKOUT', 'WA');
    expect((await h.ok<{ items: unknown[] }>(PEOPLE.guilherme, 'ListWorkouts', { memberId: 'guilherme', versions: 'workout/WA:2' })).items).toEqual([]);
  });

  it('[RF-APP-DADOS-006] a query waits only for the kinds it reads; the session in progress comes from the write side and never waits', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.guilherme, 'ListGoals', { memberId: 'guilherme', versions: 'workout/WX:3,unknownkind/Z:1' })).status).toBe(200);
    expect((await h.get(PEOPLE.guilherme, 'ListGoals', { memberId: 'guilherme', versions: 'goal/G1:1' })).status).toBe(409);
    expect((await h.get(PEOPLE.guilherme, 'GetActiveWorkoutSession', { memberId: 'guilherme', versions: 'session/S9:4' })).status).toBe(200);
  });

  it('[RF-SAU-EXERCICIO-007] C01, C05 the exercise waits for the video just added, and for the one just taken out', async () => {
    const h = await makeHarness();
    const link = { url: 'https://youtu.be/abcdefghijk', addedBy: 'guilherme', addedAt: DONE };
    const read = (version: number) => h.get(PEOPLE.guilherme, 'GetExercise', { exerciseId: 'push-up', versions: `video/push-up:${version}` });
    expect((await read(1)).status).toBe(409);
    await h.save(exerciseVideo('push-up', link));
    expect(await read(1)).toMatchObject({ status: 200, body: { video: { url: link.url } } });
    expect((await read(2)).status).toBe(409);
    await h.save(exerciseVideo('push-up', null));
    expect(await read(2)).toMatchObject({ status: 200, body: { video: null } });
  });

  it('[RF-APP-DADOS-006] an older version than the projection is no wait; a malformed pair is 400', async () => {
    const h = await makeHarness();
    await h.save(goal('G1', 'guilherme'));
    expect((await h.get(PEOPLE.guilherme, 'GetGoal', { goalId: 'G1', minVersion: 1 })).status).toBe(200);
    expect((await h.get(PEOPLE.guilherme, 'GetGoal', { goalId: 'G1', minVersion: 2 })).status).toBe(409);
    for (const versions of ['goal/G1', 'goal/G1:0', 'G1:1', 'goal/G1:1;']) {
      expect((await h.get(PEOPLE.guilherme, 'ListGoals', { memberId: 'guilherme', versions })).status, versions).toBe(400);
    }
  });

  it('[RF-APP-DADOS-006] whoever is not of the family gets 403 before any wait, so a 409 never tells that a document exists', async () => {
    const h = await makeHarness();
    await h.save(goal('G1', 'guilherme'));
    expect((await h.get(PEOPLE.outsider, 'GetGoal', { goalId: 'G1', minVersion: 2 })).status).toBe(403);
    expect((await h.get(PEOPLE.outsider, 'GetGoal', { goalId: 'G-NONE', minVersion: 1 })).status).toBe(403);
    expect((await h.get(PEOPLE.outsider, 'ListGoals', { memberId: 'guilherme', versions: 'goal/G1:2' })).status).toBe(403);
    expect((await h.get(PEOPLE.guilherme, 'GetGoal', { goalId: 'G1', minVersion: 2 })).status).toBe(409);
  });

  it('[RF-APP-DADOS-006] READ_SCOPES names every kind each query reads from the projection', async () => {
    const h = await makeHarness();
    await h.save(
      customExercise('CX', 'Remada no banco'),
      workout('WA', 'guilherme', 'Treino A', [{ exerciseId: 'CX' }, { exerciseId: 'push-up' }]),
      plan('P1', 'guilherme', { model: 'cycle', cycle: [{ workoutId: 'WA' }] } as never),
      session('S1', 'guilherme', DONE, [sessionExercise('CX', sets(DONE, [20, 10])), sessionExercise('push-up', sets(DONE, [null, 12]))], { workoutId: 'WA' }),
      entry('E1', 'guilherme', 82, '2026-12-07'),
      assessment('A1', 'guilherme', '2026-12-07', ['E1']),
      goal('G1', 'guilherme'),
      healthProfile('guilherme'),
      trainingDefaults('guilherme'),
    );
    const read: DocKind[] = [];
    const { get, list } = h.read;
    h.read.get = ((familyId: string, kind: DocKind, id: string) => (read.push(kind), get.call(h.read, familyId, kind, id))) as typeof get;
    h.read.list = ((familyId: string, kind: DocKind, memberId?: string | null) => (read.push(kind), list.call(h.read, familyId, kind, memberId))) as typeof list;
    const params: Record<keyof typeof READ_SCOPES, Record<string, string>> = {
      searchExercises: { memberId: 'guilherme', text: 'remada' },
      getExercise: { exerciseId: 'CX' },
      getExerciseHistory: { memberId: 'guilherme', exerciseId: 'CX' },
      listPersonalRecords: { memberId: 'guilherme' },
      listWorkouts: { memberId: 'guilherme' },
      getWorkout: { workoutId: 'WA' },
      getWorkoutPlan: { memberId: 'guilherme' },
      listWorkoutPlans: { memberId: 'guilherme' },
      getActiveWorkoutSession: { memberId: 'guilherme' },
      getWorkoutSessionSummary: { sessionId: 'S1' },
      listGoals: { memberId: 'guilherme' },
      getGoal: { goalId: 'G1' },
      getProgressHistory: { memberId: 'guilherme', measureId: 'body-weight' },
      listBodyAssessments: { memberId: 'guilherme' },
      getHealthProfile: { memberId: 'guilherme' },
      getTrainingDefaults: { memberId: 'guilherme' },
      getHomeHealthSummary: { date: '2026-12-08', from: '2026-12-07' },
    };
    // One entry of `params` per query with a route (the type asks for it). The table may already have the line of a contract
    // still proposed, which has no route yet; the tests of the contracts check that line.
    for (const name of Object.keys(params) as Array<keyof typeof READ_SCOPES>) {
      const scope = READ_SCOPES[name];
      read.length = 0;
      const query = name.charAt(0).toUpperCase() + name.slice(1);
      const reply = await h.get(PEOPLE.guilherme, query, params[name]);
      expect(reply.status, `${query}: ${JSON.stringify(reply.body)}`).toBe(200);
      // The log of the plans in force is copied before the plan, so waiting for the plan is waiting for it (DEC-318).
      expect(scope.kinds, query).toEqual(expect.arrayContaining([...new Set(read)].filter((kind) => kind !== 'PLANLOG')));
    }
  });
});
