// Test operators of the E2E journeys (RF-BKO-ACESSO-009, DEC-1205).
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/main/app.ts';
import { loadConfig } from '../src/main/config.ts';
import { createLocalContainer } from '../src/main/local.ts';
import { MINUTE, REASON, makeApi, testConfig } from './helpers.ts';

const HOUR = 60 * MINUTE;
const body = { password: 'Aa1!'.repeat(5), name: 'Rafa Teste', roles: ['platform-admin'] };
type Api = Awaited<ReturnType<typeof makeApi>>;
const create = async (api: Api, roles: ReadonlyArray<string> = body.roles) =>
  (await api.test('CreateTestOperator', { ...body, roles })).json().result as { email: string; operatorId: string };

describe('test operators (RF-BKO-ACESSO-009)', () => {
  it('C01 Criado pelo pré-voo: the server picks the e-mail, and the password never reaches the logs', async () => {
    const api = await makeApi();
    const created = await create(api);
    expect(created.email).toMatch(/^e2e-[a-z0-9]+@my-family-pal\.com$/);
    expect(await api.operator(created.operatorId)).toMatchObject({ email: created.email, name: 'Rafa Teste', roles: ['platform-admin'] });
    expect(api.logs.join('')).not.toContain(body.password);
    expect((await api.test('CreateTestOperator', { ...body, email: 'x@my-family-pal.com' })).json().code).toBe('validation-failed');
  });

  it('C02 Chave ausente ou errada: 401 before anything else, and nothing changes', async () => {
    const api = await makeApi();
    const { email } = await create(api);
    for (const key of ['', 'wrong'.repeat(10)]) {
      expect((await api.test('CreateTestOperator', {}, key)).statusCode).toBe(401);
      expect((await api.test('DeleteTestOperator', { email }, key)).statusCode).toBe(401);
    }
    expect(await api.operators.listTest()).toHaveLength(1);
  });

  it('C03 Grupos separados: a test administrator neither sees nor reaches a real operator', async () => {
    const api = await makeApi();
    const { operatorId, email } = await create(api);
    const listed = (await api.query(operatorId, 'AdminListOperators')).json().items;
    expect(listed.map((o: { email: string }) => o.email)).toEqual([email]);
    for (const [name, extra] of [['AdminChangeOperatorRoles', { roles: ['support'] }], ['AdminDeactivateOperator', {}], ['AdminResetOperatorFactors', {}]] as const) {
      expect((await api.confirm(operatorId, name, { operatorId: 'bia', reason: REASON, ...extra })).json().code).toBe('operator_not_found');
    }
    const invite = (as: string, address: string) => api.confirm(as, 'AdminInviteOperator', { email: address, name: 'Dani', roles: ['support'], reason: REASON });
    expect((await invite(operatorId, 'dani@my-family-pal.com')).statusCode).toBe(400);
    expect((await invite(operatorId, 'e2e-dani@my-family-pal.com')).statusCode).toBe(200);
  });

  it('C03 Grupos separados: a real administrator neither sees, invites nor counts the test ones', async () => {
    const api = await makeApi();
    const { operatorId } = await create(api);
    const listed = (await api.query('rafa', 'AdminListOperators')).json().items;
    expect(listed.map((o: { operatorId: string }) => o.operatorId)).toEqual(['bia', 'caio', 'rafa']);
    expect((await api.confirm('rafa', 'AdminDeactivateOperator', { operatorId, reason: REASON })).json().code).toBe('operator_not_found');
    expect((await api.confirm('rafa', 'AdminInviteOperator', { email: 'e2e-x@my-family-pal.com', name: 'X', roles: ['support'], reason: REASON })).statusCode).toBe(400);
    // A test administrator does not keep the real team administered, nor the other way round.
    expect((await api.confirm('rafa', 'AdminDeactivateOperator', { operatorId: 'rafa', reason: REASON })).json().code).toBe('last_platform_admin');
    expect((await api.confirm(operatorId, 'AdminDeactivateOperator', { operatorId, reason: REASON })).json().code).toBe('last_platform_admin');
  });

  it('C03 Grupos separados: the whole prefix is reserved, also what the pattern does not take (RN-BKO-ACESSO-010)', async () => {
    const api = await makeApi();
    const { operatorId } = await create(api);
    for (const as of ['rafa', operatorId]) {
      const answer = await api.confirm(as, 'AdminInviteOperator', { email: 'E2E-a.b@my-family-pal.com', name: 'X', roles: ['support'], reason: REASON });
      expect([answer.statusCode, answer.json().code]).toEqual([400, 'validation-failed']);
    }
  });

  it('C04 Apagar no fim: the account and its access end; repeating is harmless; a real e-mail is refused', async () => {
    const api = await makeApi();
    const { operatorId, email } = await create(api);
    expect((await api.test('DeleteTestOperator', { email })).json().result).toEqual({ deleted: true });
    expect((await api.query(operatorId, 'AdminGetMyOperator')).statusCode).toBe(403);
    expect((await api.test('DeleteTestOperator', { email })).json().result).toEqual({ deleted: false });
    expect((await api.test('DeleteTestOperator', { email: 'bia@my-family-pal.com' })).json().code).toBe('validation-failed');
  });

  it('C05 Teto e limpeza: at most 20, and what is over 24 hours old goes first', async () => {
    const api = await makeApi();
    for (let i = 0; i < 20; i += 1) await create(api);
    expect((await api.test('CreateTestOperator', body)).statusCode).toBe(429);
    api.clock.advance(24 * HOUR + 1);
    expect((await api.test('CreateTestOperator', body)).statusCode).toBe(200);
    expect(await api.operators.listTest()).toHaveLength(1);
    expect(await api.operator('bia')).toBeDefined();
  });

  it('C05 Teto e limpeza: who a test administrator invites counts too', async () => {
    const api = await makeApi();
    const { operatorId } = await create(api);
    for (let i = 1; i < 20; i += 1) await create(api);
    const invite = () => api.confirm(operatorId, 'AdminInviteOperator', { email: 'e2e-dani@my-family-pal.com', name: 'Dani', roles: ['support'], reason: REASON });
    const refused = await invite();
    expect([refused.statusCode, refused.json().code]).toEqual([429, 'test-operator-limit']);
    await api.test('DeleteTestOperator', { email: (await api.operators.listTest()).at(-1)?.email });
    expect((await invite()).statusCode).toBe(200);
  });

  it('C06 Não existe em prod: the configuration is refused, and without it there is no route', async () => {
    const vars = { OPERATOR_POOL_ID: 'p', BACKOFFICE_CONTROL_TABLE: 'c', BACKOFFICE_AUDIT_TABLE: 'a', EXPORT_BUCKET: 'e', OPERATOR_CLIENTS: '{}', TEST_OPERATORS: 'enabled', TEST_OPERATOR_KEY: 'k'.repeat(48) };
    expect(() => loadConfig({ ...vars, SERVICE_ENV: 'prod' })).toThrow('refused in prod');
    expect(loadConfig({ ...vars, SERVICE_ENV: 'dev' }).testOperatorKey).toHaveLength(48);
    expect(() => loadConfig({ ...vars, SERVICE_ENV: 'dev', TEST_OPERATOR_KEY: 'short' })).toThrow('at least 32');
    expect(loadConfig({ ...vars, SERVICE_ENV: 'dev', TEST_OPERATORS: undefined }).testOperatorKey).toBeUndefined();
    const app = buildApp(await createLocalContainer({ ...testConfig, testOperatorKey: undefined }), 'command');
    expect((await app.inject({ method: 'POST', url: '/api/backoffice/v1/commands/CreateTestOperator', payload: body, headers: { 'x-mfp-test-key': 'k'.repeat(48) } })).statusCode).toBe(404);
  });
});
