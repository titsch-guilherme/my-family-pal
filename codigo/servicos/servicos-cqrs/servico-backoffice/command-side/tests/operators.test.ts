// Operators of the backoffice over HTTP, with the pool in memory (RF-BKO-ACESSO-003, -004, -005, -006, -007, -008).
import AdminGetMyOperator from '@mfp/contracts/backoffice/admin/queries/AdminGetMyOperator.v1.json' with { type: 'json' };
import AdminListOperators from '@mfp/contracts/backoffice/admin/queries/AdminListOperators.v1.json' with { type: 'json' };
import { LOCAL_MCP_CLIENT } from '@mfp/admin-kit/local';
import { describe, expect, it } from 'vitest';
import { MINUTE, REASON, START, makeApi } from './helpers.ts';

const HOUR = 60 * MINUTE;
const invitation = { email: 'dani@my-family-pal.com', name: 'Dani', roles: ['read-only'], reason: REASON };

describe('managing operators (RF-BKO-ACESSO-006)', () => {
  it('C01 invites an operator with a role; the invitation is good for 72 hours', async () => {
    const api = await makeApi();
    const answer = await api.confirm('rafa', 'AdminInviteOperator', invitation);
    expect(answer.statusCode).toBe(200);
    const { operatorId, inviteExpiresAt } = answer.json().result;
    expect(inviteExpiresAt).toBe(new Date(START.getTime() + 72 * HOUR).toISOString());
    expect(await api.operator(operatorId)).toMatchObject({ email: 'dani@my-family-pal.com', roles: ['read-only'], status: 'invited' });
  });

  it('refuses an e-mail outside the team domain and one that is already an operator', async () => {
    const api = await makeApi();
    expect((await api.confirm('rafa', 'AdminInviteOperator', { ...invitation, email: 'dani@example.com' })).json().code).toBe('validation-failed');
    const taken = await api.confirm('rafa', 'AdminInviteOperator', { ...invitation, email: 'Bia@my-family-pal.com' });
    expect([taken.statusCode, taken.json().code]).toEqual([409, 'operator_already_exists']);
  });

  it('brings a deactivated operator back with a new invitation, as the same operator (DEC-1018)', async () => {
    const api = await makeApi();
    await api.query('bia', 'AdminGetMyOperator');
    await api.confirm('rafa', 'AdminDeactivateOperator', { operatorId: 'bia', reason: REASON });
    const body = { ...invitation, email: 'Bia@my-family-pal.com', name: 'Bia', roles: ['read-only'] };
    expect((await api.command('rafa', 'AdminInviteOperator', { ...body, dryRun: true })).json().result.target).toEqual({ type: 'operator', id: 'bia', label: 'Bia' });
    expect((await api.confirm('rafa', 'AdminInviteOperator', body)).json().result.operatorId).toBe('bia');
    expect(await api.operator('bia')).toMatchObject({ status: 'invited', roles: ['read-only'] });
    // The trail tells who came back, and the list no longer shows the passkey of the account that was replaced.
    expect(api.trail.records.at(-1)).toMatchObject({ operation: 'AdminInviteOperator', result: 'done', target: { type: 'operator', id: 'bia' } });
    const listed = (await api.query('rafa', 'AdminListOperators', { search: '?status=invited' })).json().items;
    expect(listed).toMatchObject([{ operatorId: 'bia', factors: { passkeys: 0, totp: false }, lastAccessAt: START.toISOString() }]);
  });

  it('C02 changes the role, and the open session has it on the next call', async () => {
    const api = await makeApi();
    expect((await api.query('bia', 'AdminListOperators')).statusCode).toBe(403);
    const answer = await api.confirm('rafa', 'AdminChangeOperatorRoles', { operatorId: 'bia', roles: ['support', 'platform-admin'], reason: REASON });
    expect(answer.json().result).toEqual({ previous: ['support'], current: ['support', 'platform-admin'] });
    expect(api.trail.records.at(-1)).toMatchObject({ result: 'done', recentPasskey: true, changes: [{ field: 'roles', before: ['support'], after: ['support', 'platform-admin'] }] });
    expect((await api.query('bia', 'AdminListOperators')).statusCode).toBe(200);
  });

  it('C03 deactivates an operator: the token still valid stops at once, and the trail stays', async () => {
    const api = await makeApi();
    expect((await api.query('bia', 'AdminGetMyOperator')).statusCode).toBe(200);
    const before = api.trail.records.filter((r) => r.operatorId === 'bia').length;
    expect((await api.confirm('rafa', 'AdminDeactivateOperator', { operatorId: 'bia', reason: REASON })).json().result).toEqual({ revokedClients: 1 });
    expect(api.operators.signedOut).toEqual(['bia']);
    const refused = await api.query('bia', 'AdminGetMyOperator');
    expect([refused.statusCode, refused.json().code]).toEqual([403, 'operator_inactive']);
    expect(api.trail.records.filter((r) => r.operatorId === 'bia').length).toBeGreaterThan(before);
  });

  it('C04 keeps an active platform administrator', async () => {
    const api = await makeApi();
    for (const [name, body] of [
      ['AdminDeactivateOperator', { operatorId: 'rafa', reason: REASON }],
      ['AdminResetOperatorFactors', { operatorId: 'rafa', reason: REASON }],
      ['AdminChangeOperatorRoles', { operatorId: 'rafa', roles: ['support'], reason: REASON }],
    ] as const) {
      const answer = await api.confirm('rafa', name, body);
      expect([answer.statusCode, answer.json().code, answer.json().detail]).toEqual([422, 'last_platform_admin', 'É preciso manter um administrador da plataforma ativo.']);
    }
  });

  it('C04 holds when two administrators remove each other at the same time', async () => {
    const api = await makeApi();
    await api.confirm('rafa', 'AdminChangeOperatorRoles', { operatorId: 'bia', roles: ['platform-admin'], reason: REASON });
    const step = async (as: string, operatorId: string) => {
      const body = { operatorId, reason: REASON };
      const preview = await api.command(as, 'AdminDeactivateOperator', { ...body, dryRun: true });
      return () => api.command(as, 'AdminDeactivateOperator', { ...body, confirmationId: preview.json().result.confirmationId });
    };
    const [first, second] = [await step('rafa', 'bia'), await step('bia', 'rafa')];
    const answers = await Promise.all([first(), second()]);
    expect(answers.map((a) => a.statusCode).sort()).toEqual([200, 422]);
  });

  it('C05 refuses every management operation to the other roles, and records the refusal', async () => {
    const api = await makeApi();
    for (const as of ['bia', 'caio']) {
      const answers = [await api.query(as, 'AdminListOperators'), await api.command(as, 'AdminInviteOperator', { ...invitation, dryRun: true })];
      expect(answers.map((a) => [a.statusCode, a.json().code])).toEqual([[403, 'role_not_allowed'], [403, 'role_not_allowed']]);
    }
    expect(api.trail.records).toHaveLength(4);
    expect(api.trail.records[0]).toMatchObject({ operatorId: 'bia', roles: ['support'], operation: 'AdminListOperators', result: 'refused', code: 'role_not_allowed' });
  });

  it('lists the operators in the shape of the contract, by status and by page', async () => {
    const api = await makeApi();
    await api.confirm('rafa', 'AdminInviteOperator', invitation);
    await api.query('bia', 'AdminGetMyOperator');
    const all = (await api.query('rafa', 'AdminListOperators')).json();
    const item = AdminListOperators.properties.result.properties.items.items;
    for (const operator of all.items) {
      expect(Object.keys(operator).every((k) => k in item.properties)).toBe(true);
      expect(item.required.every((k) => k in operator)).toBe(true);
    }
    expect(all.items.find((o: { name: string }) => o.name === 'Bia')).toMatchObject({ factors: { passkeys: 1, totp: true }, lastAccessAt: START.toISOString(), invitedAt: null });
    expect((await api.query('rafa', 'AdminListOperators', { search: '?status=invited' })).json().items.map((o: { name: string }) => o.name)).toEqual(['Dani']);

    for (let i = 0; i < 60; i++) await api.operators.invite({ email: `p${i}@my-family-pal.com`, name: `P${i}`, roles: ['support'] });
    const first = (await api.query('rafa', 'AdminListOperators')).json();
    const second = (await api.query('rafa', 'AdminListOperators', { search: `?cursor=${first.nextCursor}` })).json();
    expect([first.items.length, second.items.length, second.nextCursor]).toEqual([50, 14, null]);
    expect(new Set([...first.items, ...second.items].map((o: { operatorId: string }) => o.operatorId)).size).toBe(64);
  });
});

describe('session', () => {
  it('[RF-BKO-ACESSO-002] C01 Configuração obrigatória: tells the dashboard who still has no passkey', async () => {
    const api = await makeApi({ passkeys: 0 });
    expect((await api.query('caio', 'AdminGetMyOperator')).json().operator.factors).toEqual({ passkeys: 0, totp: true });
  });

  it('RF-BKO-ACESSO-003 tells the operator of the token, the channel and the ends of the session', async () => {
    const api = await makeApi();
    const answer = (await api.query('caio', 'AdminGetMyOperator', { signedInAgo: 2 * MINUTE })).json();
    expect(answer).toMatchObject({
      operator: { operatorId: 'caio', roles: ['catalog-curator'] },
      channel: 'web',
      recentPasskeyUntil: new Date(START.getTime() + 3 * MINUTE).toISOString(),
      sessionExpiresAt: new Date(START.getTime() + 8 * HOUR - 2 * MINUTE).toISOString(),
    });
    expect(Object.keys(answer).sort()).toEqual([...AdminGetMyOperator.properties.result.required].sort());
  });

  it('tells an AI client the passkeys the dashboard counted, and no recent sign-in', async () => {
    const api = await makeApi();
    const claims = { client_id: LOCAL_MCP_CLIENT };
    const mine = async (options = {}) => (await api.query('bia', 'AdminGetMyOperator', options)).json();
    expect(await mine({ claims })).toMatchObject({ channel: 'mcp', recentPasskeyUntil: null, operator: { factors: { passkeys: 0 } } });
    expect((await mine()).operator.factors.passkeys).toBe(1);
    expect((await mine({ claims })).operator.factors.passkeys).toBe(1);

    // The dashboard counts between the read and the write of the AI client: the count stays.
    const { get } = api.stores.activity;
    api.stores.activity.get = async () => ({ lastAccessAt: START, passkeys: 0 });
    await mine({ claims });
    api.stores.activity.get = get;
    expect((await mine({ claims })).operator.factors.passkeys).toBe(1);
  });

  it.each([
    ['AdminResetOperatorFactors', { operatorId: 'bia', reason: REASON }],
    ['AdminInviteOperator', { ...invitation, email: 'bia@my-family-pal.com', name: 'Bia' }],
  ])('[RF-BKO-ACESSO-002] C01 forgets the passkeys of the account replaced by %s: the AI client waits for a new one (DEC-1210)', async (command, body) => {
    const api = await makeApi();
    await api.query('bia', 'AdminGetMyOperator');
    if (command === 'AdminInviteOperator') await api.confirm('rafa', 'AdminDeactivateOperator', { operatorId: 'bia', reason: REASON });
    expect((await api.confirm('rafa', command, body)).statusCode).toBe(200);
    api.clock.advance(MINUTE);
    // First access with the password and the code, skipping the passkey, and straight to the AI client.
    const invited = await api.operator('bia');
    api.operators.ofAccount = async () => ({ ...invited, status: 'active', totp: true });
    const { operator } = (await api.query('bia', 'AdminGetMyOperator', { claims: { client_id: LOCAL_MCP_CLIENT, amr: '[pwd otp mfa]', origin_jti: 'bia-new-account' } })).json();
    expect(operator).toMatchObject({ status: 'active', factors: { passkeys: 0 } });
  });

  it('RF-BKO-ACESSO-005 C02 asks for a new sign-in after 8 hours', async () => {
    const api = await makeApi();
    expect((await api.query('bia', 'AdminGetMyOperator', { signedInAgo: 8 * HOUR - 1000 })).statusCode).toBe(200);
    expect((await api.query('bia', 'AdminGetMyOperator', { signedInAgo: 8 * HOUR })).statusCode).toBe(401);
  });

  it('refuses no token, an id token, an unknown client and someone who is not an operator', async () => {
    const api = await makeApi();
    expect((await api.queries.inject({ method: 'GET', url: '/api/backoffice/v1/queries/AdminGetMyOperator' })).statusCode).toBe(401);
    for (const claims of [{ token_use: 'id' }, { client_id: 'web-app' }, { client_id: 'constructor' }, { auth_time: 'x' }]) {
      expect((await api.query('bia', 'AdminGetMyOperator', { claims })).statusCode, JSON.stringify(claims)).toBe(401);
    }
    expect((await api.query('bia', 'AdminGetMyOperator', { claims: { sub: 'marina' } })).statusCode).toBe(403);
  });

  it('RF-BKO-ACESSO-003 C04 signs the operator out of every device and client', async () => {
    const api = await makeApi();
    expect((await api.confirm('bia', 'AdminSignOutEverywhere', {})).json().result).toEqual({ revokedClients: 1 });
    expect(api.operators.signedOut).toEqual(['bia']);
    // The access token still has minutes left, and no longer opens the session.
    expect((await api.query('bia', 'AdminGetMyOperator')).statusCode).toBe(401);
  });

  it('RF-BKO-ACESSO-003 C04 also ends a sign-in that has not called yet, and not the next one', async () => {
    const api = await makeApi();
    api.clock.advance(MINUTE);
    await api.confirm('bia', 'AdminSignOutEverywhere', {});
    const claude = { claims: { client_id: LOCAL_MCP_CLIENT, origin_jti: 'bia-claude' } };
    expect((await api.query('bia', 'AdminGetMyOperator', { ...claude, signedInAgo: MINUTE })).statusCode).toBe(401);
    api.clock.advance(MINUTE);
    expect((await api.query('bia', 'AdminGetMyOperator', claude)).statusCode).toBe(200);
  });
});

describe('two steps, recent sign-in and reason (RF-BKO-ACESSO-004, DEC-181)', () => {
  const deactivate = { operatorId: 'bia', reason: REASON };

  it('C01 and C02 ask for the passkey again 5 minutes after the sign-in, and keep the confirmation for it', async () => {
    const api = await makeApi();
    const preview = (await api.command('rafa', 'AdminDeactivateOperator', { ...deactivate, dryRun: true }, { signedInAgo: 40 * MINUTE })).json().result;
    expect(preview).toMatchObject({ target: { type: 'operator', id: 'bia', label: 'Bia' }, recentPasskeyRequired: true, expiresAt: new Date(START.getTime() + 5 * MINUTE).toISOString() });
    const body = { ...deactivate, confirmationId: preview.confirmationId };
    const old = await api.command('rafa', 'AdminDeactivateOperator', body, { signedInAgo: 40 * MINUTE });
    expect([old.statusCode, old.json().code]).toEqual([401, 'reauth_required']);
    expect((await api.command('rafa', 'AdminDeactivateOperator', body, { signedInAgo: 3 * MINUTE })).statusCode).toBe(200);
  });

  it.each([
    ['AdminInviteOperator', { email: 'dani@my-family-pal.com', name: 'Dani', roles: ['support'], reason: REASON }],
    ['AdminChangeOperatorRoles', { operatorId: 'bia', roles: ['platform-admin'], reason: REASON }],
  ])('asks for it when the action gives access to the backoffice: %s (RN-BKO-ACESSO-005)', async (command, params) => {
    const api = await makeApi();
    const old = await api.confirm('rafa', command, params, { signedInAgo: 40 * MINUTE });
    expect([old.statusCode, old.json().code]).toEqual([401, 'reauth_required']);
    expect((await api.confirm('rafa', command, params, { signedInAgo: 3 * MINUTE })).statusCode).toBeLessThan(300);
  });

  it('C03 does not ask for it in the other actions', async () => {
    const api = await makeApi();
    expect((await api.confirm('bia', 'AdminSignOutEverywhere', {}, { signedInAgo: 40 * MINUTE })).statusCode).toBe(200);
  });

  it('changes nothing in the preview nor without the confirmation', async () => {
    const api = await makeApi();
    await api.command('rafa', 'AdminDeactivateOperator', { ...deactivate, dryRun: true });
    const bare = await api.command('rafa', 'AdminDeactivateOperator', deactivate);
    expect([bare.statusCode, bare.json().code]).toEqual([400, 'confirmation_required']);
    expect((await api.operator('bia')).status).toBe('active');
  });

  it('spends a confirmation once, by who asked, with the same parameters, within 5 minutes', async () => {
    const api = await makeApi();
    await api.confirm('rafa', 'AdminChangeOperatorRoles', { operatorId: 'caio', roles: ['platform-admin'], reason: REASON });
    const ask = async () => (await api.command('rafa', 'AdminDeactivateOperator', { ...deactivate, dryRun: true })).json().result.confirmationId as string;
    const mismatch = [409, 'confirmation_mismatch'];
    const run = async (as: string, body: object) => {
      const answer = await api.command(as, 'AdminDeactivateOperator', body);
      return [answer.statusCode, answer.json().code];
    };
    const id = await ask();
    expect(await run('caio', { ...deactivate, confirmationId: id })).toEqual(mismatch);
    expect(await run('rafa', { ...deactivate, operatorId: 'caio', confirmationId: id })).toEqual(mismatch);
    expect(await run('rafa', { ...deactivate, confirmationId: id })).toEqual([200, undefined]);
    expect(await run('rafa', { ...deactivate, confirmationId: id })).toEqual(mismatch);
    const late = await ask();
    api.clock.advance(5 * MINUTE);
    expect(await run('rafa', { ...deactivate, confirmationId: late })).toEqual(mismatch);
  });

  it('asks for a reason', async () => {
    const api = await makeApi();
    const answer = await api.command('rafa', 'AdminDeactivateOperator', { operatorId: 'bia', dryRun: true });
    expect([answer.statusCode, answer.json().code]).toEqual([400, 'reason_required']);
  });

  it('answers a repeated click with the first answer, without doing it again', async () => {
    const api = await makeApi();
    const preview = (await api.command('rafa', 'AdminInviteOperator', { ...invitation, dryRun: true })).json().result;
    const body = { ...invitation, confirmationId: preview.confirmationId };
    const first = await api.command('rafa', 'AdminInviteOperator', body, { idempotencyKey: 'same-click' });
    const again = await api.command('rafa', 'AdminInviteOperator', body, { idempotencyKey: 'same-click' });
    expect(again.json()).toEqual(first.json());
    expect(await api.operators.list()).toHaveLength(4);
  });
});

describe('recovering access (RF-BKO-ACESSO-008)', () => {
  it('C02 resets the factors of an operator who lost both: new invitation, same operator', async () => {
    const api = await makeApi();
    await api.query('bia', 'AdminGetMyOperator');
    const clients = async () => (await api.query('rafa', 'AdminListConnectedClients', { search: '?operatorId=bia' })).json().items;
    const before = await clients();
    const answer = await api.confirm('rafa', 'AdminResetOperatorFactors', { operatorId: 'bia', reason: REASON });
    expect(answer.json().result).toEqual({ inviteExpiresAt: new Date(START.getTime() + 72 * HOUR).toISOString() });
    expect(await api.operator('bia')).toMatchObject({ status: 'invited', totp: false, roles: ['support'] });
    // The clients of the old account leave the list at once (RF-BKO-MCP-007).
    expect(before).toHaveLength(1);
    expect(await clients()).toEqual([]);
    const refused = await api.query('bia', 'AdminGetMyOperator');
    expect([refused.statusCode, refused.json().code]).toEqual([403, 'operator_inactive']);
  });

  it('does not bring back a deactivated operator', async () => {
    const api = await makeApi();
    await api.confirm('rafa', 'AdminDeactivateOperator', { operatorId: 'bia', reason: REASON });
    expect((await api.confirm('rafa', 'AdminResetOperatorFactors', { operatorId: 'bia', reason: REASON })).json().code).toBe('operator_deactivated');
  });
});

describe('audit trail (RN-BKO-ACESSO-009, RN-BKO-AUDIT-002)', () => {
  it('records a command before and after it takes effect, with who, how, on whom and why', async () => {
    const api = await makeApi();
    await api.confirm('rafa', 'AdminDeactivateOperator', { operatorId: 'bia', reason: REASON });
    const common = { operatorId: 'rafa', roles: ['platform-admin'], channel: 'web', operation: 'AdminDeactivateOperator', target: { type: 'operator', id: 'bia' }, reason: REASON };
    expect(api.trail.records).toMatchObject([{ ...common, result: 'requested' }, { ...common, result: 'done' }]);
  });

  it('changes nothing and shows nothing while the trail is down', async () => {
    const api = await makeApi();
    const preview = (await api.command('rafa', 'AdminDeactivateOperator', { operatorId: 'bia', reason: REASON, dryRun: true })).json().result;
    api.trail.append = () => Promise.reject(new Error('down'));
    expect((await api.command('rafa', 'AdminDeactivateOperator', { operatorId: 'bia', reason: REASON, confirmationId: preview.confirmationId })).statusCode).toBe(500);
    expect((await api.operator('bia')).status).toBe('active');
    expect((await api.query('rafa', 'AdminListOperators')).statusCode).toBe(500);
  });

  it('keeps the reason, the names and the e-mails out of the logs', async () => {
    const api = await makeApi();
    await api.confirm('rafa', 'AdminInviteOperator', invitation);
    await api.query('rafa', 'AdminListOperators');
    expect(api.logs.length).toBeGreaterThan(0);
    expect(api.logs.join('')).not.toMatch(/Mudou de time|Dani|@my-family-pal/);
  });
});
