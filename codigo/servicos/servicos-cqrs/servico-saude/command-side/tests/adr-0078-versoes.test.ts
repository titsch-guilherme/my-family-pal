// ADR-0078, amendment of 2026-12-20 (DEC-900): in health the aggregate is the document. Every accepted command answers
// `versions` with each document it wrote or removed, as `<kind>/<id>`, and the idempotent replay answers the same.
import { describe, expect, it } from 'vitest';
import type { Session } from '../src/domain/model.ts';
import { EX, PEOPLE, START, makeHarness, minutes, type Harness } from './helpers.ts';

type Versions = ReadonlyArray<{ aggregateId: string; version: number }>;
const versionsOf = (body: object) => (body as { versions?: Versions }).versions ?? [];

/** Starts and logs one set of a session of `workoutId`, and the FinishWorkoutSession body that saves it. */
const started = async (h: Harness, workoutId: string, extra: object = {}) => {
  await h.ok(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-1', workoutId });
  await h.ok(PEOPLE.guilherme, 'LogWorkoutSet', { sessionId: 'S-1', exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 40 });
  const session = h.doc<Session>('SESSION', 'S-1') as Session;
  h.clock.current = new Date(START.getTime() + minutes(40));
  return {
    memberId: 'guilherme',
    sessionId: 'S-1',
    workoutId,
    startedAt: session.startedAt,
    finishedAt: h.clock.current.toISOString(),
    exercises: session.exercises.map((e) => ({ exerciseId: e.exerciseId, sets: e.sets, restSeconds: e.restSeconds, supersetGroup: e.supersetGroup })),
    ...extra,
  };
};

describe('ADR-0078 versions nos commands da saúde (DEC-900)', () => {
  it('[RF-APP-DADOS-006] finishing a workout answers the session, the workout it updated and the plan it moved, each with its version', async () => {
    const h = await makeHarness();
    const a = await h.simpleWorkout('guilherme', 'Treino A', EX.bench);
    await h.ok(PEOPLE.guilherme, 'SetWorkoutPlan', { memberId: 'guilherme', plan: { name: 'P', model: 'cycle', cycle: [{ workoutId: a }] } });
    const plan = [...h.repo.docs.values()].find((d) => d.kind === 'PLAN')!;
    const body = await started(h, a, { useTodayLoadsAsTargets: true });
    const reply = await h.send(PEOPLE.guilherme, 'FinishWorkoutSession', body);
    expect(reply.status).toBe(200);
    expect(versionsOf(reply.body)).toEqual(
      expect.arrayContaining([
        { aggregateId: 'session/S-1', version: h.doc<Session>('SESSION', 'S-1')!.version },
        { aggregateId: `workout/${a}`, version: h.doc<{ version: number }>('WORKOUT', a)!.version },
        { aggregateId: `plan/${plan.id}`, version: h.doc<{ version: number }>('PLAN', plan.id)!.version },
      ]),
    );
    // The marker of the session in progress lives only on the write side: the projection never has it to wait for.
    expect(versionsOf(reply.body).some((v) => v.aggregateId.startsWith('active/'))).toBe(false);
    // The idempotent replay answers the same versions.
    const again = await h.send(PEOPLE.guilherme, 'FinishWorkoutSession', body, 'key-replay');
    const replay = await h.send(PEOPLE.guilherme, 'FinishWorkoutSession', body, 'key-replay');
    expect(versionsOf(replay.body)).toEqual(versionsOf(again.body));
  });

  it('[RF-APP-DADOS-006] a new workout answers version 1; each change moves it by one', async () => {
    const h = await makeHarness();
    const created = await h.send(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'Treino A', exercises: [{ exerciseId: EX.bench, sets: [{ reps: 10, loadKg: 40 }] }] });
    const id = created.body.aggregateId as string;
    expect(versionsOf(created.body)).toEqual([{ aggregateId: `workout/${id}`, version: 1 }]);
    const renamed = await h.send(PEOPLE.guilherme, 'UpdateWorkout', { workoutId: id, name: 'Treino B', exercises: [{ exerciseId: EX.bench, sets: [{ reps: 12, loadKg: 40 }] }] });
    expect(renamed.status, JSON.stringify(renamed.body)).toBe(200);
    expect(versionsOf(renamed.body)).toContainEqual({ aggregateId: `workout/${id}`, version: 2 });
  });

  it('[RF-APP-DADOS-006] a set logged and a draft saved answer no version: without an event, the projection never gets it (DIV-1631)', async () => {
    const h = await makeHarness();
    const a = await h.simpleWorkout('guilherme', 'Treino A', EX.bench);
    const start = await h.send(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-1', workoutId: a });
    expect(versionsOf(start.body)).toContainEqual({ aggregateId: 'session/S-1', version: 1 });
    const logged = await h.send(PEOPLE.guilherme, 'LogWorkoutSet', { sessionId: 'S-1', exerciseIndex: 0, setIndex: 0, reps: 10, loadKg: 40 });
    expect(logged.status).toBe(200);
    expect(logged.body).not.toHaveProperty('versions');
    const { revision, exercises } = h.doc<Session>('SESSION', 'S-1') as Session;
    const draft = await h.send(PEOPLE.guilherme, 'UpdateWorkoutSessionDraft', {
      sessionId: 'S-1',
      revision: revision + 1,
      exercises: exercises.map((e) => ({ exerciseId: e.exerciseId, sets: e.sets, restSeconds: e.restSeconds, supersetGroup: e.supersetGroup })),
    });
    expect(draft.status, JSON.stringify(draft.body)).toBe(200);
    expect(draft.body).not.toHaveProperty('versions');
  });

  it('[RF-APP-DADOS-006] discarding answers the removed session with the version after the last one', async () => {
    const h = await makeHarness();
    const a = await h.simpleWorkout('guilherme', 'Treino A', EX.bench);
    await h.ok(PEOPLE.guilherme, 'StartWorkoutSession', { memberId: 'guilherme', sessionId: 'S-1', workoutId: a });
    const before = h.doc<Session>('SESSION', 'S-1')!.version;
    const discarded = await h.send(PEOPLE.guilherme, 'DiscardWorkoutSession', { sessionId: 'S-1' });
    expect(versionsOf(discarded.body)).toEqual([{ aggregateId: 'session/S-1', version: before + 1 }]);
  });
});
