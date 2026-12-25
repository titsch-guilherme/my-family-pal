// Errors, limits and safe repetition of the management commands of the health service (RF-BKO-API-008).
import { describe, expect, it } from 'vitest';
import { adminCommands } from '../src/application/admin-commands.ts';
import { REASON, makeAdminHarness } from './admin-helpers.ts';
import { FAMILY } from './helpers.ts';

const GOAL = { memberId: 'marina', type: 'body_weight', unit: 'kg', initialValue: 70, targetValue: 65 } as const;

const setup = async () => {
  const h = await makeAdminHarness();
  h.reveal('marina');
  return h;
};

describe('management commands of the health service', () => {
  it('[RF-BKO-API-008] C01 Repetição com a mesma chave: answers the first result, and creates nothing twice', async () => {
    const h = await setup();
    const { body } = await h.preview('bia', 'AdminCreateGoal', GOAL);
    const send = () => h.admin('bia', 'AdminCreateGoal', { ...GOAL, confirmationId: body.result.confirmationId }, 'same-key-000001');
    const first = await send();
    expect(first.status, JSON.stringify(first.body)).toBe(200);
    expect(await send()).toEqual(first);
    expect([...h.repo.docs.values()].filter(({ kind }) => kind === 'GOAL')).toHaveLength(1);
    expect(h.trail.records.filter(({ result }) => result === 'done')).toHaveLength(1);
  });

  it('[RF-BKO-API-008] C02 Limite de chamadas: the 21st call of the second is refused, and only that operator waits', async () => {
    const h = await setup();
    const call = (as: string) => h.preview(as, 'AdminCreateGoal', GOAL);
    const answers = await Promise.all(Array.from({ length: 25 }, () => call('bia')));
    expect(answers.filter(({ status }) => status !== 429)).toHaveLength(20);
    expect(answers.at(-1)).toMatchObject({ status: 429, retryAfter: '1', body: { code: 'rate_limited' } });
    expect((await call('rafa')).status).not.toBe(429);
    expect(h.trail.records.filter(({ code }) => code === 'rate_limited')).toHaveLength(1);
  });

  it('[RF-BKO-API-008] C03 Formato de erro: the use case refuses with a stable code and status', async () => {
    const { deleteWorkout } = adminCommands(await setup());
    await expect(deleteWorkout.preview({ familyId: FAMILY, workoutId: 'nope' }, { operator: { operatorId: 'bia' } } as never)).rejects.toMatchObject({ code: 'workout-not-found', status: 404 });
  });

  it('[RF-BKO-API-008] C03 Formato de erro: every refusal is a problem, with the code and the correlation id', async () => {
    const h = await setup();
    const refusals = [
      [await h.admin('caio', 'AdminDeleteGoal', { goalId: 'nope', dryRun: true }), 403, 'role_not_allowed'],
      [await h.admin('bia', 'AdminDeleteGoal', { goalId: 'nope', dryRun: true, reason: undefined }), 400, 'reason_required'],
      [await h.admin('bia', 'AdminDeleteGoal', { reason: REASON }), 400, 'validation-failed'],
      [await h.preview('bia', 'AdminDeleteGoal', { goalId: 'nope' }), 404, 'goal-not-found'],
    ] as const;
    for (const [{ status, body }, expected, code] of refusals) {
      expect(status, code).toBe(expected);
      expect(body).toMatchObject({ type: `https://my-family-pal.com/errors/${code}`, title: expect.any(String), status, code, detail: expect.any(String), correlationId: expect.any(String) });
    }
  });
});
