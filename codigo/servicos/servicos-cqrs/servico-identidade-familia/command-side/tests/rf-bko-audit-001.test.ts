// What an action on an account or a family leaves in the trail, also when it is refused.
import { InMemoryExports } from '@mfp/service-kit/local';
import { describe, expect, it } from 'vitest';
import { createAdminActions } from '../src/application/admin-actions.ts';
import { REASON, makeAdmin } from './admin-helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  return { h, ids, admin: makeAdmin(h) };
};
const marina = { userId: PEOPLE.marina.userId };

/** The use cases alone, without HTTP, session or trail. */
const useCases = async () => {
  const { h, ids } = await setup();
  let seq = 0;
  const actions = createAdminActions({ repo: h.repo, clock: h.clock, ids: { next: () => `ID${++seq}` }, sessions: { endSessions: async () => {} }, accesses: { listAccesses: async () => [] }, exports: new InMemoryExports() });
  const session = { operator: { operatorId: 'bia', name: 'Bia' } } as never;
  const call = { ctx: { correlationId: 'c', traceparent: '' }, idempotency: { recordFor: () => undefined } } as never;
  return { ids, actions, session, call };
};

describe('[RF-BKO-AUDIT-001] records of the actions', () => {
  it('[RF-BKO-AUDIT-001] C01 Ação pelo frontend: keeps who, the channel, the action, the target with its family, why, when and the result', async () => {
    const { h, ids, admin } = await setup();
    await admin.act('AdminBlockUser', marina);
    expect(admin.trail.records.map(({ result }) => result)).toEqual(['requested', 'done']);
    expect(admin.trail.records.at(-1)).toMatchObject({
      operatorId: 'bia', roles: ['support'], channel: 'web', operation: 'AdminBlockUser', at: h.clock.now(),
      target: { type: 'user', id: marina.userId, label: 'Marina Souza' }, familyId: ids.familyId, reason: REASON, result: 'done',
    });
  });

  it('[RF-BKO-AUDIT-001] C01 Ação pelo frontend: the use case gives the name of an adult and only the id of a dependent', async () => {
    const { ids, actions, session, call } = await useCases();
    const remove = async (memberId: string) => (await actions.removeMember.execute({ familyId: ids.familyId, memberId, reason: REASON }, session, call)).target;
    expect(await remove(ids.marinaId)).toEqual({ type: 'member', id: ids.marinaId, label: 'Marina' });
    expect(await remove(ids.liaId)).toEqual({ type: 'member', id: ids.liaId });
  });

  it('[RF-BKO-AUDIT-001] C04 Falha também é registrada: refused by the role and by a rule of the domain, with the code', async () => {
    const { h, ids, admin } = await setup();
    expect((await admin.send('AdminBlockUser', { ...marina, reason: REASON, dryRun: true }, { as: 'caio' })).status).toBe(403);
    expect(admin.trail.records.at(-1)).toMatchObject({ operatorId: 'caio', operation: 'AdminBlockUser', result: 'refused', code: 'role_not_allowed' });

    const admins = h.repo.families.get(ids.familyId)?.members.find(({ role }) => role === 'admin');
    const last = await admin.act('AdminRemoveMember', { familyId: ids.familyId, memberId: admins?.memberId });
    expect(last.done.status).toBe(409);
    expect(admin.trail.records.at(-1)).toMatchObject({ operatorId: 'bia', operation: 'AdminRemoveMember', familyId: ids.familyId, result: 'refused', code: last.done.body.code });
    expect(last.done.body.code).toBeTruthy();
  });

  it('[RF-BKO-AUDIT-001] C04 Falha também é registrada: the use case refuses with a code for the trail', async () => {
    const { actions, session } = await useCases();
    await expect(actions.blockUser.preview({ userId: 'nobody', reason: REASON }, session)).rejects.toMatchObject({ code: expect.stringMatching(/not-found/) });
  });
});
