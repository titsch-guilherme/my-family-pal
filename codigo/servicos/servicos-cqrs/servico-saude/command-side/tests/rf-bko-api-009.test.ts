// The workouts, the plan and the goals of a member for the operators (RF-BKO-API-009): the family's own commands, with the
// team as the author and only while the data of that member is revealed.
import { describe, expect, it } from 'vitest';
import { adminCommands } from '../src/application/admin-commands.ts';
import { registerAdminCommands } from '../src/adapters/inbound/http/admin-routes.ts';
import { REASON, makeAdminHarness } from './admin-helpers.ts';
import { EX, FAMILY, PEOPLE, THEO } from './helpers.ts';

const SETS = [{ reps: 8, loadKg: 47.35 }];
const GOAL = { type: 'body_weight', unit: 'kg', initialValue: 91.7, targetValue: 83.4 } as const;
const SESSION = { operator: { operatorId: 'bia' } } as never;

const withPlan = async () => {
  const h = await makeAdminHarness();
  const workoutId = await h.workoutA('guilherme');
  const planId = await h.created(PEOPLE.guilherme, 'SetWorkoutPlan', { memberId: 'guilherme', plan: { name: 'Plano', model: 'cycle', cycle: [{ workoutId }] } });
  const swap = { workoutId, name: 'Treino A — Peito e tríceps', exercises: [{ exerciseId: EX.inclinePress, sets: SETS }] };
  return { h, workoutId, planId, swap };
};

describe('management of the workouts and goals of a member', () => {
  it('[RF-BKO-API-009] C01 Corrigir um treino do plano: changes the exercise with the rules of the app, and the team as the author', async () => {
    const { h, workoutId, planId, swap } = await withPlan();
    h.reveal('guilherme');
    const { effect, target } = await h.confirm('bia', 'AdminUpdateWorkout', swap);
    expect(h.doc('WORKOUT', workoutId)).toMatchObject({ exercises: [{ exerciseId: EX.inclinePress, sets: SETS }], createdBy: 'guilherme', updatedBy: 'mfp-team', version: 2 });
    expect(h.doc('PLAN', planId)).toMatchObject({ cycle: [{ workoutId }], active: true });
    expect(h.lastEvent()).toMatchObject({ type: 'mfp.health.WorkoutUpdated.v1', actortype: 'admin' });
    expect(effect).toBe('No treino do membro, mudam: exercícios e séries. As sessões já registradas não mudam.');
    expect(target).toEqual({ type: 'member', id: 'guilherme' });
    expect(h.trail.records.at(-1)).toMatchObject({
      operation: 'AdminUpdateWorkout', familyId: FAMILY, reason: REASON, result: 'done', changes: [{ field: 'member', after: 'guilherme' }, { field: 'workout.exercises' }],
    });
    expect((await h.preview('bia', 'AdminUpdateWorkout', { ...swap, exercises: [{ exerciseId: 'nope', sets: SETS }] })).status).toBe(422);
  });

  it('[RF-BKO-API-009] C01 Corrigir um treino do plano: the preview of the use case says what changes and writes nothing', async () => {
    const { h, workoutId, swap } = await withPlan();
    h.reveal('guilherme');
    const { repo, directory, clock, ids, reveals } = h;
    const { updateWorkout, deleteWorkout } = adminCommands({ repo, directory, clock, ids, reveals });
    const before = structuredClone([...repo.docs]);
    const events = repo.outbox.length;
    expect((await updateWorkout.preview({ familyId: FAMILY, ...swap, name: 'Peito' }, SESSION)).effect).toContain('mudam: nome; exercícios e séries.');
    expect((await deleteWorkout.preview({ familyId: FAMILY, workoutId }, SESSION)).effect).toBe('O treino é excluído e sai do plano, onde o lugar dele vira descanso. As sessões já registradas ficam.');
    expect([...repo.docs]).toEqual(before);
    expect(repo.outbox).toHaveLength(events);
  });

  it('[RF-BKO-API-009] refuses every command without a reveal of that member, and changes nothing', async () => {
    const { h, workoutId, swap } = await withPlan();
    const goalId = await h.created(PEOPLE.guilherme, 'CreateGoal', { memberId: 'guilherme', ...GOAL });
    h.reveal('marina');
    h.reveal('guilherme', 0);
    const events = h.repo.outbox.length;
    const bodies: Record<string, object> = {
      AdminCreateWorkout: { memberId: 'guilherme', name: 'Novo', exercises: swap.exercises },
      AdminUpdateWorkout: swap,
      AdminDeleteWorkout: { workoutId },
      AdminSetWorkoutPlan: { memberId: 'guilherme', plan: { name: 'Outro', model: 'cycle', cycle: [{ workoutId }] } },
      AdminCreateGoal: { memberId: 'guilherme', ...GOAL },
      AdminUpdateGoal: { goalId, targetValue: 80 },
      AdminDeleteGoal: { goalId },
    };
    for (const [name, body] of Object.entries(bodies)) expect(await h.preview('bia', name, body), name).toMatchObject({ status: 403, body: { code: 'sensitive_not_revealed' } });
    // Over between the two steps.
    h.reveal('guilherme', 2);
    const { body } = await h.preview('bia', 'AdminDeleteGoal', { goalId });
    h.clock.current = new Date(h.clock.current.getTime() + 3 * 60_000);
    expect(await h.admin('bia', 'AdminDeleteGoal', { goalId, confirmationId: body.result.confirmationId })).toMatchObject({ status: 403, body: { code: 'sensitive_not_revealed' } });
    expect(h.repo.outbox).toHaveLength(events);
    expect((await h.preview('caio', 'AdminDeleteGoal', { goalId })).status).toBe(403);
  });

  it('[RF-BKO-API-009] C03 Histórico de treinos não é editável: no management command touches a session', async () => {
    const names: string[] = [];
    registerAdminCommands({ command: (contract: { title: string }) => void names.push(contract.title), query: () => undefined } as never, {} as never);
    expect(names.sort()).toEqual(['AdminCreateGoal', 'AdminCreateWorkout', 'AdminDeleteGoal', 'AdminDeleteWorkout', 'AdminSetWorkoutPlan', 'AdminUpdateGoal', 'AdminUpdateWorkout']);
  });

  it('[RF-BKO-API-009] C03 Histórico de treinos não é editável: a session stays as the member registered it', async () => {
    const { h, workoutId, swap } = await withPlan();
    const startedAt = h.clock.current.toISOString();
    h.clock.current = new Date(h.clock.current.getTime() + 40 * 60_000);
    await h.ok(PEOPLE.guilherme, 'FinishWorkoutSession', {
      memberId: 'guilherme',
      sessionId: 'S1',
      workoutId,
      startedAt,
      finishedAt: h.clock.current.toISOString(),
      exercises: [{ exerciseId: EX.bench, sets: [{ setIndex: 0, reps: 10, loadKg: 60 }] }],
    });
    const saved = structuredClone(h.doc('SESSION', 'S1'));
    expect(saved).toMatchObject({ status: 'completed' });
    h.reveal('guilherme');
    await h.confirm('bia', 'AdminUpdateWorkout', swap);
    await h.confirm('bia', 'AdminDeleteWorkout', { workoutId });
    expect(h.doc('WORKOUT', workoutId)).toBeUndefined();
    expect(h.doc('SESSION', 'S1')).toEqual(saved);
    expect((await h.admin('bia', 'AdminUpdateWorkoutSession', { sessionId: 'S1' })).status).toBe(404);
  });

  it('creates a workout in the plan and a new plan, of a dependent too', async () => {
    const { h } = await withPlan();
    h.reveal('guilherme');
    h.reveal(THEO);
    const inPlan = await h.confirm('bia', 'AdminCreateWorkout', { memberId: 'guilherme', name: 'Treino B', exercises: [{ exerciseId: EX.row, sets: SETS }], placement: { cycle: 'end' } });
    expect(inPlan.effect).toContain('entra nos treinos do membro e no plano ativo.');
    const free = await h.confirm('bia', 'AdminCreateWorkout', { memberId: THEO, name: 'Livre', exercises: [{ exerciseId: EX.plank, sets: [{ durationSeconds: 30 }] }] });
    expect(free.effect).toContain('fora do plano.');
    expect(h.doc('WORKOUT', free.body.aggregateId)).toMatchObject({ memberId: THEO, createdBy: 'mfp-team' });
    const other = await h.confirm('bia', 'AdminSetWorkoutPlan', { memberId: 'guilherme', plan: { name: 'Novo', model: 'cycle', cycle: [{ workoutId: inPlan.body.aggregateId }] } });
    expect(other.effect).toBe('O membro passa a seguir um plano de treino novo. A família vê o autor "Equipe My Family Pal". O plano que ele segue hoje fica guardado.');
    expect(h.doc('PLAN', other.body.aggregateId)).toMatchObject({ active: true, createdBy: 'mfp-team' });
  });

  it('manages the goals, and keeps the health values out of the effect, the trail and the logs', async () => {
    const h = await makeAdminHarness();
    h.reveal('marina');
    const created = await h.confirm('bia', 'AdminCreateGoal', { memberId: 'marina', ...GOAL });
    const goalId = created.body.result.goalId as string;
    expect(h.doc('GOAL', goalId)).toMatchObject({ targetValue: 83.4, createdBy: 'mfp-team' });
    const updated = await h.confirm('bia', 'AdminUpdateGoal', { goalId, targetValue: 81.9 });
    expect(updated.effect).toBe('No objetivo do membro, mudam: alvo.');
    expect((await h.preview('bia', 'AdminUpdateGoal', { goalId, targetValue: 81.9 })).body.result.effect).toBe('No objetivo do membro, os valores ficam como estão.');
    const removed = await h.confirm('bia', 'AdminDeleteGoal', { goalId });
    expect(removed.effect).toBe('O objetivo é excluído, com os registros que são só dele: 1. Não dá para desfazer.');
    expect(h.doc('GOAL', goalId)).toBeUndefined();
    expect(h.trail.records.at(-1)?.changes).toEqual([{ field: 'member', after: 'marina' }, { field: 'goal.deleted' }]);
    expect(`${created.effect}${updated.effect}${JSON.stringify(h.trail.records)}${h.logs.join('')}`).not.toMatch(/91[.,]7|83[.,]4|81[.,]9/);
    expect(h.logs.join('')).toContain('AdminDeleteGoal');
    expect(h.logs.join('')).not.toContain(REASON.text);
  });

  it('answers 404 for a workout, a goal or a family that does not exist', async () => {
    const h = await makeAdminHarness();
    h.reveal('marina');
    expect(await h.preview('bia', 'AdminDeleteWorkout', { workoutId: 'nope' })).toMatchObject({ status: 404, body: { code: 'workout-not-found' } });
    expect(await h.preview('bia', 'AdminDeleteGoal', { goalId: 'nope' })).toMatchObject({ status: 404, body: { code: 'goal-not-found' } });
    expect(await h.preview('bia', 'AdminDeleteGoal', { goalId: 'nope', familyId: 'nope' })).toMatchObject({ status: 404, body: { code: 'family-not-found' } });
  });
});

describe('trail of the refusals', () => {
  it('[RF-BKO-AUDIT-001] C04 Falha também é registrada: refused by the role and by a rule of the domain, with the code', async () => {
    const h = await makeAdminHarness();
    h.reveal('marina');
    expect((await h.preview('caio', 'AdminDeleteGoal', { goalId: 'nope' })).status).toBe(403);
    expect(h.trail.records.at(-1)).toMatchObject({ operatorId: 'caio', operation: 'AdminDeleteGoal', result: 'refused', code: 'role_not_allowed' });
    expect((await h.preview('bia', 'AdminDeleteGoal', { goalId: 'nope' })).status).toBe(404);
    expect(h.trail.records.at(-1)).toMatchObject({ operatorId: 'bia', operation: 'AdminDeleteGoal', familyId: FAMILY, result: 'refused', code: 'goal-not-found' });
  });

  it('[RF-BKO-AUDIT-001] C04 Falha também é registrada: the use case refuses with a code for the trail', async () => {
    const { repo, directory, clock, ids, reveals } = await makeAdminHarness();
    const refusal = adminCommands({ repo, directory, clock, ids, reveals }).deleteGoal.preview({ familyId: FAMILY, goalId: 'nope' }, SESSION);
    await expect(refusal).rejects.toMatchObject({ code: 'goal-not-found' });
  });
});
