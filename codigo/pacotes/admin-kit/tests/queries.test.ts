// Queries of a service through the kit, from the contracts themselves (ADR-0061, DEC-437, RN-BKO-API-001, RN-BKO-AUDIT-001).
import AdminGetAssistantUsage from '@mfp/contracts/agent/admin/queries/AdminGetAssistantUsage.v1.json' with { type: 'json' };
import AdminGetUser from '@mfp/contracts/family/admin/queries/AdminGetUser.v1.json' with { type: 'json' };
import AdminSearchAccounts from '@mfp/contracts/family/admin/queries/AdminSearchAccounts.v1.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';
import { LOCAL_OPERATORS } from '../src/local/index.ts';
import { REASON, encoded, makeSide } from './helpers.ts';

const makeQueries = (...options: [Parameters<typeof makeSide>[1]?]) => {
  const side = makeSide('query', ...options);
  const seen: unknown[] = [];
  side.admin.query(AdminSearchAccounts, async (query: { term: string }) => { seen.push(query); return { items: [], nextCursor: null }; }, ({ term }) => ({ term }));
  side.admin.query(
    AdminGetUser,
    async (query: { userId: string }) => { seen.push(query); return { userId: query.userId, name: 'Marina', familyId: 'fam-1' }; },
    ({ userId }, user) => ({ target: { type: 'user', id: userId, ...(user ? { label: user.name } : {}) }, familyId: user?.familyId }),
  );
  return { ...side, seen };
};

describe('parameters of a query in the header', () => {
  it('reads the search term from the header, records it in the trail and keeps it out of the logs (RN-BKO-VISAO-001)', async () => {
    const api = makeQueries();
    const answer = await api.query('bia', 'AdminSearchAccounts', '?kind=user', encoded({ term: 'márina@example.com' }));
    expect(answer.statusCode).toBe(200);
    expect(api.seen).toEqual([{ kind: 'user', term: 'márina@example.com' }]);
    expect(api.trail.records).toMatchObject([{ operation: 'AdminSearchAccounts', operatorId: 'bia', channel: 'web', term: 'márina@example.com', result: 'done' }]);
    expect(api.logs.length).toBeGreaterThan(0);
    expect(api.logs.join('')).not.toContain('example.com');
  });

  it.each([
    ['AdminSearchAccounts', '?term=marina', { term: 'marina' }],
    ['AdminGetUser', '?userId=u-1&reason=x', { reason: REASON }],
  ])('refuses it in the URL of %s, without recording its value', async (name, search, params) => {
    const api = makeQueries();
    const answer = await api.query('bia', name, search, encoded(params));
    expect([answer.statusCode, answer.json().code]).toEqual([400, 'sensitive_param_in_url']);
    expect(api.seen).toEqual([]);
    expect(api.trail.records).toMatchObject([{ operation: name, result: 'refused', code: 'sensitive_param_in_url' }]);
    expect(JSON.stringify(api.trail.records)).not.toContain('marina');
  });

  it.each([
    ['a value that is not JSON', { 'x-mfp-admin-params': '%%%' }],
    ['a missing term', {}],
    ['a term shorter than the contract allows', encoded({ term: 'ma' })],
    ['a field the contract does not put there', encoded({ term: 'marina', kind: 'user' })],
    ['a value that is not an object', encoded(null)],
  ])('refuses %s', async (_case, headers) => {
    const api = makeQueries();
    const answer = await api.query('bia', 'AdminSearchAccounts', '', headers);
    expect([answer.statusCode, answer.json().code]).toEqual([400, 'validation-failed']);
    expect(api.seen).toEqual([]);
  });

  it('asks for the reason with a code of its own, and records it with the target and the family', async () => {
    const api = makeQueries();
    const bare = await api.query('bia', 'AdminGetUser', '?userId=u-1');
    expect([bare.statusCode, bare.json().code]).toEqual([400, 'reason_required']);
    expect((await api.query('bia', 'AdminGetUser', '?userId=u-1', encoded({ reason: { ...REASON, category: 'curiosity' } }))).json().code).toBe('validation-failed');
    expect((await api.query('bia', 'AdminGetUser', '?userId=u-1', encoded({ reason: REASON }))).statusCode).toBe(200);
    expect(api.trail.records.at(0)).toMatchObject({ target: { type: 'user', id: 'u-1' }, result: 'refused', code: 'reason_required' });
    expect(api.trail.records.at(-1)).toMatchObject({ target: { type: 'user', id: 'u-1', label: 'Marina' }, familyId: 'fam-1', reason: REASON, result: 'done' });
    expect(api.logs.join('')).not.toMatch(/Caso 4821|Marina/);
  });
});

describe('a reason only some parameters need', () => {
  it('is asked for the usage of one family and not for the whole platform (DEC-437)', async () => {
    const api = makeSide('query');
    api.admin.query(AdminGetAssistantUsage, async () => ({}));
    expect((await api.query('bia', 'AdminGetAssistantUsage')).statusCode).toBe(200);
    expect((await api.query('bia', 'AdminGetAssistantUsage', '?familyId=fam-1')).json().code).toBe('reason_required');
    expect((await api.query('bia', 'AdminGetAssistantUsage', '?familyId=fam-1', encoded({ reason: REASON }))).statusCode).toBe(200);
  });
});

describe('who may call', () => {
  it('refuses a role the contract does not name, and records it', async () => {
    const api = makeQueries();
    const answer = await api.query('caio', 'AdminSearchAccounts', '', encoded({ term: 'marina' }));
    expect([answer.statusCode, answer.json().code]).toEqual([403, 'role_not_allowed']);
    expect(api.trail.records).toMatchObject([{ operatorId: 'caio', roles: ['catalog-curator'], result: 'refused', code: 'role_not_allowed' }]);
  });

  it('refuses a token of the families, and has no other route', async () => {
    const api = makeQueries();
    expect((await api.app.inject({ method: 'GET', url: '/api/family/v1/queries/AdminSearchAccounts' })).statusCode).toBe(401);
    const family = { 'x-dev-operator-claims': JSON.stringify({ sub: 'u-1', client_id: 'web-app', token_use: 'access', auth_time: '1798113600' }) };
    expect((await api.query('bia', 'AdminSearchAccounts', '', family)).statusCode).toBe(401);
    expect((await api.query('bia', 'GetFamily')).statusCode).toBe(404);
  });

  it('gives nothing while the trail is down', async () => {
    const api = makeQueries();
    api.trail.append = () => Promise.reject(new Error('down'));
    expect((await api.query('bia', 'AdminSearchAccounts', '', encoded({ term: 'marina' }))).statusCode).toBe(500);
  });

  it('marks what a test operator does (RN-BKO-ACESSO-011)', async () => {
    const tester = { ...LOCAL_OPERATORS[1]!, email: 'e2e-1@my-family-pal.com' };
    const api = makeQueries({ ofAccount: () => Promise.resolve(tester) });
    await api.query('bia', 'AdminSearchAccounts', '', encoded({ term: 'marina' }));
    expect(api.trail.records).toMatchObject([{ test: true }]);
  });
});
