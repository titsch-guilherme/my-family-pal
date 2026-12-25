import { LOCAL_MCP_CLIENT } from '@mfp/admin-kit/local';
import { describe, expect, it } from 'vitest';
import { MINUTE, START, makeApi } from './helpers.ts';

const withTwo = async () => {
  const api = await makeApi({ passkeys: 2 });
  await api.query('bia', 'AdminGetMyOperator');
  const ids = async () => (await api.query('bia', 'AdminListMyPasskeys')).json().items.map((p: { passkeyId: string }) => p.passkeyId);
  const trailOf = (operation: string, result = 'done') => api.trail.records.filter((r) => r.operation === operation && r.result === result);
  return { ...api, ids, trailOf };
};
/** A sign-in with the password and the code of the authenticator. */
const withCode = { amr: '[pwd otp mfa]' };

describe('own passkeys (RF-BKO-ACESSO-008)', () => {
  it('[RF-BKO-ACESSO-008] C01 lists the passkeys, newest first, also to who signed in with the code', async () => {
    const api = await withTwo();
    const { items } = (await api.query('bia', 'AdminListMyPasskeys', { claims: withCode })).json();
    expect(items).toEqual([
      { passkeyId: 'pk-2', name: 'Passkey 2', createdAt: new Date(START.getTime() - 24 * 60 * MINUTE).toISOString() },
      { passkeyId: 'pk-1', name: 'Passkey 1', createdAt: new Date(START.getTime() - 48 * 60 * MINUTE).toISOString() },
    ]);
  });

  it('[RF-BKO-ACESSO-008] C01 removes the lost one with a recent passkey, tells the trail which, and counts one less', async () => {
    const api = await withTwo();
    const preview = (await api.command('bia', 'AdminRemoveMyPasskey', { passkeyId: 'pk-1', dryRun: true })).json().result;
    expect(preview).toMatchObject({ effect: 'A passkey Passkey 1 deixa de abrir o backoffice agora.', recentPasskeyRequired: false, target: { type: 'operator', id: 'bia' } });
    expect(await api.ids()).toEqual(['pk-2', 'pk-1']);
    expect((await api.confirm('bia', 'AdminRemoveMyPasskey', { passkeyId: 'pk-1' })).statusCode).toBe(200);
    expect(await api.ids()).toEqual(['pk-2']);
    expect(api.trailOf('AdminRemoveMyPasskey').at(-1)).toMatchObject({ operatorId: 'bia', recentPasskey: true, changes: [{ field: 'passkey', before: 'Passkey 1' }] });
    expect((await api.stores.activity.get('bia'))?.passkeys).toBe(1);
    expect(JSON.stringify(api.logs)).not.toContain('Passkey 1');
  });

  it.each([
    ['with the code of the authenticator', { claims: withCode }],
    ['with a passkey used more than 5 minutes ago', { signedInAgo: 6 * MINUTE }],
  ])('[RF-BKO-ACESSO-004] asks for the passkey again before removing one, %s', async (_, options) => {
    const api = await withTwo();
    const { result } = (await api.command('bia', 'AdminRemoveMyPasskey', { passkeyId: 'pk-1', dryRun: true }, options)).json();
    expect(result.recentPasskeyRequired).toBe(true);
    const refused = await api.command('bia', 'AdminRemoveMyPasskey', { passkeyId: 'pk-1', confirmationId: result.confirmationId }, options);
    expect([refused.statusCode, refused.json().code]).toEqual([401, 'reauth_required']);
    expect(await api.ids()).toEqual(['pk-2', 'pk-1']);
    // The same confirmation is good after the passkey.
    expect((await api.command('bia', 'AdminRemoveMyPasskey', { passkeyId: 'pk-1', confirmationId: result.confirmationId })).statusCode).toBe(200);
  });

  it('[RF-BKO-ACESSO-008] C04 A última passkey não sai: refuses the only one, also when two removals come together', async () => {
    const api = await withTwo();
    const confirmationOf = async (passkeyId: string) => (await api.command('bia', 'AdminRemoveMyPasskey', { passkeyId, dryRun: true })).json().result.confirmationId;
    const first = { passkeyId: 'pk-1', confirmationId: await confirmationOf('pk-1') };
    const second = { passkeyId: 'pk-2', confirmationId: await confirmationOf('pk-2') };
    const answers = await Promise.all([first, second].map((body) => api.command('bia', 'AdminRemoveMyPasskey', body)));
    expect(answers.map((a) => a.statusCode).sort()).toEqual([200, 409]);
    const [last] = await api.ids();
    const refused = await api.command('bia', 'AdminRemoveMyPasskey', { passkeyId: last, dryRun: true });
    expect([refused.statusCode, refused.json().code]).toEqual([409, 'last_passkey']);
    expect(await api.ids()).toHaveLength(1);
  });

  it('[RF-BKO-ACESSO-008] C01 says so when the passkey is no longer there', async () => {
    const api = await withTwo();
    const answer = await api.confirm('bia', 'AdminRemoveMyPasskey', { passkeyId: 'pk-9' });
    expect([answer.statusCode, answer.json().code]).toEqual([404, 'passkey_not_found']);
  });

  it('[RF-BKO-MCP-002] keeps the passkeys out of an AI client', async () => {
    const api = await withTwo();
    const claims = { client_id: LOCAL_MCP_CLIENT, origin_jti: 'bia-claude' };
    const listed = await api.query('bia', 'AdminListMyPasskeys', { claims });
    const removed = await api.command('bia', 'AdminRemoveMyPasskey', { passkeyId: 'pk-1', dryRun: true }, { claims });
    expect([listed, removed].map((a) => [a.statusCode, a.json().code])).toEqual([[403, 'dashboard_only'], [403, 'dashboard_only']]);
  });

  it('[RF-BKO-ACESSO-008] C01 puts in the trail, once, each passkey registered in the managed login', async () => {
    const api = await withTwo();
    expect(api.trailOf('AdminAddMyPasskey').map((r) => r.changes)).toEqual([[{ field: 'passkey', after: 'Passkey 2' }], [{ field: 'passkey', after: 'Passkey 1' }]]);
    api.passkeys.passkeys.unshift({ id: 'pk-3', name: 'Passkey 3', createdAt: START });
    await Promise.all([api.query('bia', 'AdminGetMyOperator'), api.query('bia', 'AdminGetMyOperator')]);
    const added = api.trailOf('AdminAddMyPasskey');
    expect(added).toHaveLength(3);
    expect(added.at(-1)).toMatchObject({ operatorId: 'bia', channel: 'web', changes: [{ field: 'passkey', after: 'Passkey 3' }] });
  });

  it('[RF-BKO-ACESSO-008] C01 does not lose the record of a new passkey when the trail is down', async () => {
    const api = await withTwo();
    api.passkeys.passkeys.unshift({ id: 'pk-3', name: 'Passkey 3', createdAt: START });
    const append = api.trail.append.bind(api.trail);
    api.trail.append = () => Promise.reject(new Error('down'));
    expect((await api.query('bia', 'AdminGetMyOperator')).statusCode).toBe(500);
    api.trail.append = append;
    await api.query('bia', 'AdminGetMyOperator');
    expect(api.trailOf('AdminAddMyPasskey').at(-1)?.changes).toEqual([{ field: 'passkey', after: 'Passkey 3' }]);
  });
});
