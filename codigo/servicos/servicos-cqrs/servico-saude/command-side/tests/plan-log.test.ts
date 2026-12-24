// RN-INI-PAINEL-009 (INI-P-19, DEC-318): the service keeps which plan each member followed over time, in the same
// transaction as the change, so the Home counts a past day by the plan in force on it.
import { describe, expect, it } from 'vitest';
import type { PlanLog, PlanPeriod } from '../src/domain/model.ts';
import { MAX_PERIODS } from '../src/domain/plan-log.ts';
import { EX, FAMILY, PEOPLE, iso, makeHarness, type Harness } from './helpers.ts';

const G = PEOPLE.guilherme;
const log = (h: Harness, memberId = 'guilherme'): ReadonlyArray<PlanPeriod> | undefined => h.doc<PlanLog>('PLANLOG', memberId)?.periods;
const cycle = (...ids: Array<string | null>) => ({ name: 'P', model: 'cycle', cycle: ids.map((workoutId) => ({ workoutId })) });

describe('[RF-INI-PAINEL-008] vigência do plano de treino', () => {
  it('[RF-INI-PAINEL-008] the first plan starts the log: no plan before it, then the plan', async () => {
    const h = await makeHarness();
    const a = await h.simpleWorkout('guilherme', 'A');
    const reply = await h.send(G, 'SetWorkoutPlan', { memberId: 'guilherme', plan: cycle(a, null) });
    const planId = reply.body.aggregateId;
    expect(log(h)).toEqual([
      { since: null, plan: null },
      { since: iso(h.clock.current), plan: { planId, model: 'cycle', days: null, cycle: [{ workoutId: a }, { workoutId: null }], lastPosition: null } },
    ]);
    // Who waits for the plan has the log: the pair of the log is not answered.
    expect((reply.body as unknown as { versions: Array<{ aggregateId: string }> }).versions.map((v) => v.aggregateId)).toEqual([`plan/${planId}`]);
  });

  it('[RF-INI-PAINEL-008] a plan from before the log enters as the first period when it changes', async () => {
    const h = await makeHarness();
    const a = await h.simpleWorkout('guilherme', 'A');
    const planId = await h.created(G, 'SetWorkoutPlan', { memberId: 'guilherme', plan: cycle(a, null) });
    h.repo.docs.delete(`${FAMILY}|PLANLOG|guilherme`);
    await h.ok(G, 'ArchiveWorkoutPlan', { planId });
    expect(log(h)?.map((p) => [p.since, p.plan?.planId ?? null])).toEqual([[null, planId], [iso(h.clock.current), null]]);
  });

  it('[RF-INI-PAINEL-008] archiving, choosing again and deleting a workout of the plan each start a period; a new name and a session do not', async () => {
    const h = await makeHarness();
    const a = await h.simpleWorkout('guilherme', 'A');
    const b = await h.simpleWorkout('guilherme', 'B');
    const planId = await h.created(G, 'SetWorkoutPlan', { memberId: 'guilherme', plan: cycle(a, b) });
    await h.ok(G, 'SetWorkoutPlan', { memberId: 'guilherme', planId, plan: { ...cycle(a, b), name: 'Outro nome' } });
    await h.ok(G, 'LogWorkoutSession', { memberId: 'guilherme', sessionId: 'S-1', workoutId: a, performedAt: iso(h.clock.current) });
    expect(log(h)).toHaveLength(2);
    await h.ok(G, 'ArchiveWorkoutPlan', { planId });
    await h.ok(G, 'ChooseWorkoutPlan', { memberId: 'guilherme', planId });
    await h.ok(G, 'DeleteWorkout', { workoutId: b });
    expect(log(h)?.slice(2).map((p) => p.plan && [p.plan.cycle?.map((c) => c.workoutId), p.plan.lastPosition])).toEqual([null, [[a, b], 0], [[a, null], 0]]);
  });

  it('[RF-INI-PAINEL-008] a workout created with its place in the plan starts a period; a free one does not', async () => {
    // Review of PR 432: the log was not read with the plan, and the command failed once the log existed.
    const h = await makeHarness();
    const a = await h.simpleWorkout('guilherme', 'A');
    await h.created(G, 'SetWorkoutPlan', { memberId: 'guilherme', plan: cycle(a) });
    await h.simpleWorkout('guilherme', 'Livre');
    expect(log(h)).toHaveLength(2);
    const b = await h.created(G, 'CreateWorkout', { memberId: 'guilherme', name: 'B', exercises: [{ exerciseId: EX.bench, sets: [{ reps: 10 }] }], placement: { cycle: 'end' } });
    expect(log(h)).toHaveLength(3);
    expect(log(h)?.at(-1)?.plan?.cycle).toEqual([{ workoutId: a }, { workoutId: b }]);
  });

  it('[RF-INI-PAINEL-008] a plan copied to another member goes to the log of that member only', async () => {
    const h = await makeHarness();
    const a = await h.simpleWorkout('guilherme', 'A');
    const planId = await h.created(G, 'SetWorkoutPlan', { memberId: 'guilherme', plan: cycle(a) });
    await h.ok(G, 'CopyWorkout', { scope: 'plan', sourceId: planId, targetMemberId: 'marina' });
    expect(log(h)).toHaveLength(2);
    expect(log(h, 'marina')?.map((p) => p.plan === null)).toEqual([true, false]);
  });

  it('[RF-INI-PAINEL-008] the log keeps the latest periods only', async () => {
    const h = await makeHarness();
    const a = await h.simpleWorkout('guilherme', 'A');
    const planId = await h.created(G, 'SetWorkoutPlan', { memberId: 'guilherme', plan: cycle(a) });
    const doc = h.doc<PlanLog>('PLANLOG', 'guilherme') as PlanLog;
    h.repo.docs.set(`${FAMILY}|PLANLOG|guilherme`, { ...doc, periods: Array.from({ length: MAX_PERIODS }, () => doc.periods[1] as PlanPeriod) });
    await h.ok(G, 'ArchiveWorkoutPlan', { planId });
    expect(log(h)).toHaveLength(MAX_PERIODS);
    expect(log(h)?.at(-1)?.plan).toBeNull();
  });
});
