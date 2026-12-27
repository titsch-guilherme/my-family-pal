// The workouts, the plan, the goals and the progress of a member for the operators (RF-BKO-API-009): hidden until revealed.
import AdminGetGoal from '@mfp/contracts/health/admin/queries/AdminGetGoal.v1.json' with { type: 'json' };
import AdminGetProgressHistory from '@mfp/contracts/health/admin/queries/AdminGetProgressHistory.v1.json' with { type: 'json' };
import AdminGetWorkout from '@mfp/contracts/health/admin/queries/AdminGetWorkout.v1.json' with { type: 'json' };
import AdminGetWorkoutPlan from '@mfp/contracts/health/admin/queries/AdminGetWorkoutPlan.v1.json' with { type: 'json' };
import AdminListBodyAssessments from '@mfp/contracts/health/admin/queries/AdminListBodyAssessments.v1.json' with { type: 'json' };
import AdminListGoals from '@mfp/contracts/health/admin/queries/AdminListGoals.v1.json' with { type: 'json' };
import AdminListWorkouts from '@mfp/contracts/health/admin/queries/AdminListWorkouts.v1.json' with { type: 'json' };
import type { OperatorAccounts } from '@mfp/admin-kit';
import { DEV_CLAIMS_HEADER, LOCAL_OPERATORS, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { ulid } from '@mfp/service-kit';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it, vi } from 'vitest';
import { buildAdminApp } from '../src/main/admin-app.ts';
import { FAMILY, NOW, PEOPLE, THEO, assessment, entry, goal, makeHarness, plan, queryUrl, session, testConfig, workout } from './helpers.ts';

const REASON = { category: 'support', text: 'Caso 4821' };

interface QueryContract {
  readonly title: string;
  readonly properties: { readonly result: object };
}
type Params = Record<string, string>;

/** Each query, by the member it is about. */
const QUERIES: ReadonlyArray<readonly [string, QueryContract, (memberId: string) => Params]> = [
  ['ListWorkouts', AdminListWorkouts, (memberId) => ({ memberId })],
  ['GetWorkout', AdminGetWorkout, (memberId) => ({ workoutId: `W-${memberId}` })],
  ['GetWorkoutPlan', AdminGetWorkoutPlan, (memberId) => ({ memberId })],
  ['ListGoals', AdminListGoals, (memberId) => ({ memberId })],
  ['GetGoal', AdminGetGoal, (memberId) => ({ goalId: `G-${memberId}` })],
  ['GetProgressHistory', AdminGetProgressHistory, (memberId) => ({ memberId })],
  ['ListBodyAssessments', AdminListBodyAssessments, (memberId) => ({ memberId })],
];

/** The local team has no one who only reads. */
const operators: OperatorAccounts = {
  ofAccount: async (id) => (id === 'leo' ? { ...LOCAL_OPERATORS[0]!, operatorId: 'leo', name: 'Leo', roles: ['read-only'] } : localOperatorAccounts.ofAccount(id)),
};

const setup = async () => {
  const h = await makeHarness();
  const trail = new MemoryAuditWriter();
  const ajv = new Ajv2020({ strict: false, validateFormats: false, multipleOfPrecision: 6 });
  const app = buildAdminApp({
    config: testConfig,
    read: h.read,
    admin: { claims: headerClaims, operators, channels: { [LOCAL_WEB_CLIENT]: 'web' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail, clock: h.clock, ids: { next: () => ulid() } },
  });
  for (const memberId of ['guilherme', THEO]) {
    await h.save(
      workout(`W-${memberId}`, memberId, 'Força A', [{ exerciseId: 'barbell-bench-press' }]),
      plan(`P-${memberId}`, memberId, { name: 'Força', cycle: [{ workoutId: `W-${memberId}` }] }),
      session(`S-${memberId}`, memberId, '2026-12-07T10:00:00.000Z', []),
      goal(`G-${memberId}`, memberId, { title: 'Correr 10 km' }),
      entry(`E-${memberId}`, memberId, 65, '2026-11-10', { createdBy: 'mfp-team' }),
      assessment(`A-${memberId}`, memberId, '2026-11-20', []),
    );
  }
  const ask = async (contract: QueryContract, params: Params, as = 'bia') => {
    const answer = await app.inject({
      method: 'GET',
      url: `${queryUrl(contract.title)}?${new URLSearchParams({ familyId: FAMILY, ...params })}`,
      headers: { [DEV_CLAIMS_HEADER]: devClaims(as, NOW), 'x-mfp-admin-params': Buffer.from(JSON.stringify({ reason: REASON })).toString('base64url') },
    });
    const body = answer.json();
    if (answer.statusCode === 200) expect(ajv.validate(contract.properties.result, body), JSON.stringify(ajv.errors)).toBe(true);
    return { status: answer.statusCode, body };
  };
  const reveal = (operatorId: string, memberId: string, minutes = 30) =>
    h.read.putReveal({ familyId: FAMILY, memberId, operatorId, revealedUntil: new Date(NOW.getTime() + minutes * 60_000).toISOString() });
  return { ...h, ask, reveal, trail };
};

describe('management queries of the workouts and goals of a member', () => {
  it.each(QUERIES)('[RF-BKO-API-009] C02 Sem revelação: %s comes hidden, and nothing is listed', async (_name, contract, of) => {
    const { ask, reveal, read, trail } = await setup();
    await reveal('rafa', 'guilherme');
    await reveal('bia', THEO);
    await reveal('bia', 'guilherme', 0);
    await reveal('leo', 'guilherme');
    const list = vi.spyOn(read, 'list');
    expect(await ask(contract, of('guilherme'))).toEqual({ status: 200, body: { hidden: true, reveal: { command: 'CMD-AdminRevealSensitiveData', memberId: 'guilherme' } } });
    expect(trail.records.at(-1)).toMatchObject({ operation: contract.title, target: { type: 'member', id: 'guilherme' }, familyId: FAMILY, reason: REASON, result: 'done' });
    // Who only reads can never reveal, so nothing says how.
    expect(await ask(contract, of('guilherme'), 'leo')).toEqual({ status: 200, body: { hidden: true } });
    expect(list).not.toHaveBeenCalled();
  });

  it.each(QUERIES)('[RF-BKO-API-009] %s answers what the app answers while it is revealed, of a dependent too', async (name, contract, of) => {
    const { ask, reveal, get, trail } = await setup();
    for (const memberId of ['guilherme', THEO]) {
      await reveal('bia', memberId);
      const { status, body } = await ask(contract, of(memberId));
      expect(status, JSON.stringify(body)).toBe(200);
      expect(body).not.toHaveProperty('hidden');
      expect(body).toEqual((await get(PEOPLE.guilherme, name, of(memberId))).body);
      expect(trail.records.at(-1)).toMatchObject({ familyId: FAMILY, result: 'done' });
    }
  });

  it('[RF-BKO-API-009] C03 Histórico de treinos não é editável: the operator reads the last session of each workout', async () => {
    const { ask, reveal } = await setup();
    await reveal('bia', 'guilherme');
    expect((await ask(AdminListWorkouts, { memberId: 'guilherme' })).body.items).toMatchObject([{ workoutId: 'W-guilherme', inActivePlan: true }]);
  });

  it('shows the team as the author of a record', async () => {
    const { get } = await setup();
    expect((await get(PEOPLE.guilherme, 'GetProgressHistory', { memberId: 'guilherme' })).body).toMatchObject({ items: [{ createdBy: 'Equipe My Family Pal', editedBy: null }] });
  });

  it('waits for a version, and answers 404 for what the family does not have', async () => {
    const { ask, reveal } = await setup();
    await reveal('bia', 'guilherme');
    expect(await ask(AdminGetWorkout, { workoutId: 'W-guilherme', minVersion: '9' })).toMatchObject({ status: 409, body: { code: 'projection-behind' } });
    expect(await ask(AdminGetWorkout, { workoutId: 'nope' })).toMatchObject({ status: 404, body: { code: 'workout-not-found' } });
    expect(await ask(AdminGetGoal, { goalId: 'nope' })).toMatchObject({ status: 404, body: { code: 'goal-not-found' } });
    expect(await ask(AdminListGoals, { memberId: 'nobody' })).toMatchObject({ status: 404, body: { code: 'member-not-found' } });
    expect(await ask(AdminListGoals, { memberId: 'guilherme', familyId: 'nope' })).toMatchObject({ status: 404, body: { code: 'family-not-found' } });
  });
});
