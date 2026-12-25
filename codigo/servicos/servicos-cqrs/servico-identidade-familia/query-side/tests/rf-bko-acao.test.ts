// What the families and the operators see after an action of the backoffice: the command side changes the state, the
// projector takes it to the read model, and the queries and the sign-in trigger obey it.
import { describe, expect, it } from 'vitest';
import { makeAdmin } from '../../command-side/tests/admin-helpers.ts';
import { AccountBlockedError, createPreTokenHandler } from '../src/adapters/inbound/cognito/triggers.ts';
import { createAdminRecords } from '../src/application/admin-records.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.commands.familyWithMembers();
  const invite = await h.commands.ok<{ url: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId: ids.familyId, invitedName: 'Pedro' });
  await h.sync();
  const admin = makeAdmin(h.commands);
  const act = async (name: string, target: object) => {
    expect((await admin.act(name, target)).done.status, name).toBe(200);
    await h.sync();
  };
  const used: string[] = [];
  const handler = createPreTokenHandler(h.views, async () => undefined, undefined, undefined, async ({ userId }) => void used.push(userId));
  const signIn = (sub: string) =>
    handler({ triggerSource: 'TokenGeneration_RefreshTokens', callerContext: { clientId: 'web' }, request: { userAttributes: { sub, email: 'x@example.test', identities: '[{"providerName":"Google"}]' } }, response: {} } as never);
  const records = createAdminRecords(h.views, h.commands.clock, { web: 'web' });
  return { h, ids, act, signIn, used, records, inviteToken: h.commands.tokenOf(invite.url) };
};
const marina = { userId: PEOPLE.marina.userId };
const BLOCKED = { status: 403, body: { code: 'account-blocked' } };

describe('after an action of the backoffice', () => {
  it('[RF-BKO-ACAO-001] C02 O que a usuária vê: a blocked account reads nothing and gets no token', async () => {
    const { h, ids, act, signIn, used } = await setup();
    await act('AdminBlockUser', marina);
    expect(await h.get(PEOPLE.marina, 'GetMyContext')).toMatchObject(BLOCKED);
    expect(await h.get(PEOPLE.marina, 'GetMyPreferences')).toMatchObject(BLOCKED);
    expect(await h.get(PEOPLE.marina, 'ListFamilyMembers', { familyId: ids.familyId })).toMatchObject(BLOCKED);
    await expect(signIn(marina.userId)).rejects.toBeInstanceOf(AccountBlockedError);
    expect(used).toEqual([]);
    await h.read(PEOPLE.guilherme, 'ListFamilyMembers', { familyId: ids.familyId });
    await expect(signIn(PEOPLE.guilherme.userId)).resolves.toBeTruthy();
  });

  it('[RF-BKO-ACAO-001] C03 Desbloquear: the account reads and signs in again', async () => {
    const { h, act, signIn, records } = await setup();
    await act('AdminBlockUser', marina);
    expect(await records.getUser(marina)).toMatchObject({ status: 'blocked', block: { by: 'Bia', reasonCategory: 'abuse' } });
    await act('AdminUnblockUser', marina);
    expect(await records.getUser(marina)).toMatchObject({ status: 'active', block: null });
    await h.read(PEOPLE.marina, 'GetMyContext');
    await expect(signIn(marina.userId)).resolves.toBeTruthy();
  });

  it('[RF-BKO-ACAO-002] C01 Bloquear a família: no member reads or signs in, and the invite page is unavailable', async () => {
    const { h, ids, act, signIn, inviteToken } = await setup();
    await act('AdminBlockFamily', { familyId: ids.familyId });
    for (const who of [PEOPLE.guilherme, PEOPLE.marina]) {
      expect(await h.get(who, 'GetMyContext')).toMatchObject(BLOCKED);
      expect(await h.get(who, 'GetFamily', { familyId: ids.familyId })).toMatchObject(BLOCKED);
      expect(await h.get(who, 'GetMyPreferences')).toMatchObject(BLOCKED);
      await expect(signIn(who.userId)).rejects.toBeInstanceOf(AccountBlockedError);
    }
    expect(await h.read(null, 'GetInvitePreview', { inviteToken })).toEqual({ state: 'unavailable' });
    // Who is not in the family learns nothing about it.
    expect(await h.get(PEOPLE.outsider, 'GetFamily', { familyId: ids.familyId })).toMatchObject({ status: 403, body: { code: 'not-a-family-member' } });
  });

  it('[RF-BKO-ACAO-002] C02 Desbloquear a família: all but who is blocked individually, and the invite, come back', async () => {
    const { h, ids, act, signIn, inviteToken } = await setup();
    await act('AdminBlockUser', marina);
    await act('AdminBlockFamily', { familyId: ids.familyId });
    await act('AdminUnblockFamily', { familyId: ids.familyId });
    await h.read(PEOPLE.guilherme, 'GetFamily', { familyId: ids.familyId });
    await expect(signIn(marina.userId)).rejects.toBeInstanceOf(AccountBlockedError);
    expect(await h.read(null, 'GetInvitePreview', { inviteToken })).toMatchObject({ state: 'valid', invitedName: 'Pedro' });
  });

  it('[RF-BKO-ACAO-003] C01 Encerrar sessões: the list of the record is empty until the next sign-in', async () => {
    const { h, act, records } = await setup();
    const at = (ms: number) => new Date(h.commands.clock.now().getTime() + ms).toISOString();
    await h.views.recordAccess({ ...marina, clientId: 'web', lastUsedAt: at(-60_000) });
    expect((await records.getUser(marina)).sessions).toHaveLength(1);
    await act('AdminEndUserSessions', marina);
    expect(await records.getUser(marina)).toMatchObject({ status: 'active', sessions: [], lastAccessAt: at(-60_000) });
    await h.views.recordAccess({ ...marina, clientId: 'web', lastUsedAt: at(60_000) });
    expect((await records.getUser(marina)).sessions).toHaveLength(1);
  });
});
