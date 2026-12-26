import { describe, expect, it } from 'vitest';
import { REASON, makeAdmin } from './admin-helpers.ts';
import { PEOPLE, TERMS, makeHarness } from './helpers.ts';

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  return { h, ids, admin: makeAdmin(h) };
};
const marina = { userId: PEOPLE.marina.userId };

describe('[RF-BKO-ACAO-001] block and unblock an account', () => {
  it('[RF-BKO-ACAO-001] C01 Bloquear com um clique: records who, when and why, and ends the sessions', async () => {
    const { h, ids, admin } = await setup();
    const { preview, done } = await admin.act('AdminBlockUser', marina);
    expect(preview.body.result).toMatchObject({ target: { type: 'user', id: marina.userId, label: 'Marina Souza' }, recentPasskeyRequired: false });
    expect(preview.body.result.effect).toContain('Marina Souza');
    expect(done.status).toBe(200);
    const now = h.clock.now().toISOString();
    expect(h.repo.users.get(marina.userId)).toMatchObject({ block: { since: now, by: 'Bia', reasonCategory: 'abuse' }, sessionsEndedAt: now });
    expect(admin.signedOut).toEqual([marina.userId]);
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.UserBlocked.v1', subject: `user/${marina.userId}`, actortype: 'admin', data: { ...marina, familyId: ids.familyId, memberId: ids.marinaId } });
    expect(admin.trail.records.at(-1)).toMatchObject({
      operation: 'AdminBlockUser',
      operatorId: 'bia',
      target: { type: 'user', id: marina.userId },
      reason: REASON,
      result: 'done',
      changes: [{ field: 'status', before: 'active', after: 'blocked' }],
    });
    expect(admin.logs.join('')).not.toMatch(/Caso 4821|Marina|example\.test/);
  });

  it('[RF-BKO-ACAO-001] C02 O que a usuária vê: every command is refused at once, with a code of its own', async () => {
    const { h, ids, admin } = await setup();
    await admin.act('AdminBlockUser', marina);
    const attempts = [
      ['UpdateMemberProfile', { familyId: ids.familyId, memberId: ids.marinaId, displayName: 'M' }],
      ['LeaveFamily', { familyId: ids.familyId }],
      ['CreateFamily', { name: 'Outra' }],
      ['RegisterUserAccount', { termsVersion: TERMS }],
      ['UpdateMyPreferences', { firstStepsDismissed: { value: true, updatedAt: h.clock.now().toISOString() } }],
      ['DeleteUserAccount', {}],
    ] as const;
    for (const [name, body] of attempts) expect(await h.send(PEOPLE.marina, name, body), name).toMatchObject({ status: 403, body: { code: 'account-blocked' } });
    await h.ok(PEOPLE.guilherme, 'RenameFamily', { familyId: ids.familyId, name: 'Casa' });
  });

  it('[RF-BKO-ACAO-001] C03 Desbloquear: the account works again', async () => {
    const { h, ids, admin } = await setup();
    await admin.act('AdminBlockUser', marina);
    expect((await admin.act('AdminUnblockUser', marina)).done.status).toBe(200);
    expect(h.repo.users.get(marina.userId)?.block).toBeUndefined();
    expect(h.eventTypes().at(-1)).toBe('UserUnblocked');
    expect(admin.signedOut).toEqual([marina.userId]);
    await h.ok(PEOPLE.marina, 'AddDependent', { familyId: ids.familyId, displayName: 'Theo' });
  });

  it('[RF-BKO-ACAO-001] C04 Dados preservados: blocking changes nothing else of the account nor of the family', async () => {
    const { h, ids, admin } = await setup();
    const account = structuredClone(h.repo.users.get(marina.userId));
    const family = structuredClone(h.family(ids.familyId));
    await admin.act('AdminBlockUser', marina);
    const { block: _block, sessionsEndedAt: _ended, version, ...rest } = h.repo.users.get(marina.userId)!;
    expect({ ...rest, version: version - 1 }).toEqual(account);
    expect(h.family(ids.familyId)).toEqual(family);
    await admin.act('AdminUnblockUser', marina);
    const { sessionsEndedAt: _still, version: _version, ...after } = h.repo.users.get(marina.userId)!;
    expect({ ...after, version: account?.version }).toEqual(account);
  });

  it('[RF-BKO-ACAO-001] refuses what is already so, who does not exist, a missing reason and who only curates the catalog', async () => {
    const { h, admin } = await setup();
    expect((await admin.act('AdminUnblockUser', marina)).done).toMatchObject({ status: 409, body: { code: 'not-blocked' } });
    await admin.act('AdminBlockUser', marina);
    expect((await admin.act('AdminBlockUser', marina)).done).toMatchObject({ status: 409, body: { code: 'already-blocked' } });
    expect((await admin.act('AdminBlockUser', { userId: 'U-NONE' })).done).toMatchObject({ status: 404, body: { code: 'user-not-found' } });
    const guilherme = { userId: PEOPLE.guilherme.userId };
    expect(await admin.send('AdminBlockUser', { ...guilherme, dryRun: true })).toMatchObject({ status: 400, body: { code: 'reason_required' } });
    expect(await admin.send('AdminBlockUser', { ...guilherme, reason: REASON })).toMatchObject({ status: 400, body: { code: 'confirmation_required' } });
    expect((await admin.act('AdminBlockUser', guilherme, { as: 'caio' })).done).toMatchObject({ status: 403, body: { code: 'role_not_allowed' } });
    expect(h.repo.users.get(guilherme.userId)?.block).toBeUndefined();
  });

  it('[RF-BKO-ACAO-001] changes nothing when the user pool fails, and a repeated request blocks once', async () => {
    const { h, admin } = await setup();
    admin.pool.failing = true;
    expect((await admin.act('AdminBlockUser', marina)).done.status).toBe(500);
    expect(h.repo.users.get(marina.userId)?.block).toBeUndefined();
    expect(h.eventTypes()).not.toContain('UserBlocked');
    admin.pool.failing = false;
    const { confirmation, done } = await admin.act('AdminBlockUser', marina, { key: 'same-key-0001' });
    expect(await admin.send('AdminBlockUser', confirmation, { key: 'same-key-0001' })).toEqual(done);
    expect(h.eventTypes().filter((type) => type === 'UserBlocked')).toHaveLength(1);
  });

  it('[RF-BKO-ACAO-001] nobody of the families reaches the command', async () => {
    const { h } = await setup();
    expect((await h.send(PEOPLE.guilherme, 'AdminBlockUser', { ...marina, reason: REASON })).status).toBe(404);
  });
});
