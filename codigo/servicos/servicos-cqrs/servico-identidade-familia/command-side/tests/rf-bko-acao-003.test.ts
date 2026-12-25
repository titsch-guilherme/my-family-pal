import { describe, expect, it } from 'vitest';
import { CognitoSignInDirectory } from '../src/adapters/outbound/cognito/cognito-sign-in-directory.ts';
import { DynamoAccessLog } from '../src/adapters/outbound/dynamodb/dynamo-access-log.ts';
import { makeAdmin } from './admin-helpers.ts';
import { PEOPLE, days, makeHarness } from './helpers.ts';

const guilherme = { userId: PEOPLE.guilherme.userId };

const setup = async () => {
  const h = await makeHarness();
  await h.familyWithMembers();
  return { h, admin: makeAdmin(h) };
};

describe('[RF-BKO-ACAO-003] end the sessions of an account', () => {
  it('[RF-BKO-ACAO-003] C01 Encerrar sessões: signs every device out and tells how many there were', async () => {
    const { h, admin } = await setup();
    const ago = (n: number) => new Date(h.clock.now().getTime() - days(n)).toISOString();
    admin.accesses.set(guilherme.userId, [ago(1), ago(2), ago(40)]);
    const { done } = await admin.act('AdminEndUserSessions', guilherme);
    expect(done).toMatchObject({ status: 200, body: { result: { endedSessions: 2 } } });
    expect(admin.signedOut).toEqual([guilherme.userId]);
    expect(h.repo.users.get(guilherme.userId)?.sessionsEndedAt).toBe(h.clock.now().toISOString());
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.UserSessionsEnded.v1', actortype: 'admin', data: guilherme });
    expect(admin.trail.records.at(-1)?.changes).toEqual([{ field: 'sessions', before: 2, after: 0 }]);
    // Nothing keeps the person from signing in again, and the ended sessions are not counted twice.
    await h.ok(PEOPLE.guilherme, 'RegisterUserAccount', { termsVersion: h.repo.users.get(guilherme.userId)!.termsAcceptedVersion });
    expect((await admin.act('AdminEndUserSessions', guilherme)).done.body.result).toEqual({ endedSessions: 0 });
  });

  it('[RF-BKO-ACAO-003] C02 Sem desfazer: the preview says so and does not ask for the passkey', async () => {
    const { admin } = await setup();
    const { preview, done } = await admin.act('AdminEndUserSessions', guilherme);
    expect(preview.body.result.effect).toContain('não pode ser desfeita');
    expect(preview.body.result.recentPasskeyRequired).toBe(false);
    expect(done.status).toBe(200);
  });

  it('[RF-BKO-ACAO-003] the user pool signs out every user of the account, and one that is gone is no error', async () => {
    const sent: Array<{ name: string; input: Record<string, unknown> }> = [];
    let failure: string | undefined;
    const directory = new CognitoSignInDirectory('pool-1', {
      send: async (command: { constructor: { name: string }; input: Record<string, unknown> }) => {
        sent.push({ name: command.constructor.name, input: command.input });
        if (command.constructor.name === 'ListUsersCommand') return { Users: [{ Username: 'google_123' }] };
        if (failure) throw Object.assign(new Error(failure), { name: failure });
        return {};
      },
    } as never);
    await directory.endSessions('6f1c-aa');
    expect(sent.at(-1)).toEqual({ name: 'AdminUserGlobalSignOutCommand', input: { UserPoolId: 'pool-1', Username: 'google_123' } });
    failure = 'UserNotFoundException';
    await expect(directory.endSessions('6f1c-aa')).resolves.toBeUndefined();
    failure = 'TooManyRequestsException';
    await expect(directory.endSessions('6f1c-aa')).rejects.toThrow('TooManyRequestsException');
  });

  it('[RF-BKO-ACAO-003] counts only the devices of the apps', async () => {
    const log = new DynamoAccessLog(
      { send: async () => ({ Items: [{ clientId: 'web', lastUsedAt: '2026-12-08T00:00:00.000Z' }, { clientId: 'other', lastUsedAt: '2026-12-08T00:00:00.000Z' }] }) },
      'T',
      ['web', 'ios'],
    );
    expect(await log.listAccesses('U1')).toEqual([{ lastUsedAt: '2026-12-08T00:00:00.000Z' }]);
  });
});
