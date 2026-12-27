import { LOCAL_MCP_CLIENT } from '@mfp/admin-kit/local';
import AdminListConnectedClients from '@mfp/contracts/backoffice/admin/queries/AdminListConnectedClients.v1.json' with { type: 'json' };
import AdminRevokeConnectedClient from '@mfp/contracts/backoffice/admin/commands/AdminRevokeConnectedClient.v1.json' with { type: 'json' };
import { commandOperation, queryOperation } from '@mfp/admin-kit';
import { describe, expect, it } from 'vitest';
import { MINUTE, REASON, START, makeApi } from './helpers.ts';

const HOUR = 60 * MINUTE;
/** Claims of the token an MCP client has for `as`. */
const claude = (as: string) => ({ client_id: LOCAL_MCP_CLIENT, origin_jti: `${as}-claude` });

/** Rafa and Bia in the dashboard, and Bia in Claude Code too. */
const connected = async () => {
  const api = await makeApi();
  await api.query('rafa', 'AdminGetMyOperator');
  await api.query('bia', 'AdminGetMyOperator');
  await api.query('bia', 'AdminGetMyOperator', { claims: claude('bia') });
  const ids = async (as: string, search = '') => (await api.query(as, 'AdminListConnectedClients', { search })).json().items.map((c: { connectionId: string }) => c.connectionId);
  return { ...api, ids };
};

describe('connected clients (RF-BKO-MCP-007)', () => {
  it('C01 Lista de clientes: shows each connection of the operator, when it began and its last use', async () => {
    const api = await connected();
    api.clock.advance(10 * MINUTE);
    await api.query('bia', 'AdminGetMyOperator', { claims: claude('bia'), signedInAgo: 10 * MINUTE });
    const { items, registeredClients, nextCursor } = (await api.query('bia', 'AdminListConnectedClients', { signedInAgo: 10 * MINUTE })).json();
    const now = new Date(START.getTime() + 10 * MINUTE).toISOString();
    const bia = { operatorId: 'bia', operatorName: 'Bia', device: null, connectedAt: START.toISOString(), lastUsedAt: now };
    expect(items).toEqual([
      { ...bia, connectionId: 'bia-claude', client: 'Claude Code', kind: 'mcp', current: false },
      { ...bia, connectionId: 'bia-web', client: 'Painel', kind: 'frontend', current: true },
    ]);
    expect(registeredClients).toEqual([{ client: 'Claude Code', kind: 'mcp', redirect: 'http://localhost:8765/callback' }]);
    expect(nextCursor).toBeNull();
  });

  it('C01 shows the whole team to a platform administrator, and to the others only their own', async () => {
    const { ids, query } = await connected();
    expect(await ids('rafa')).toEqual(['bia-claude', 'bia-web', 'rafa-web']);
    expect(await ids('rafa', '?operatorId=bia')).toEqual(['bia-claude', 'bia-web']);
    expect(await ids('bia', '?operatorId=bia')).toEqual(['bia-claude', 'bia-web']);
    const refused = await query('bia', 'AdminListConnectedClients', { search: '?operatorId=rafa' });
    expect([refused.statusCode, refused.json().code]).toEqual([403, 'role_not_allowed']);
  });

  it('C01 pages the connections of a large team', async () => {
    const api = await makeApi();
    for (let i = 0; i < 101; i += 1) {
      await api.stores.connections.use({ id: `c${1000 + i}`, operatorId: 'bia', clientId: LOCAL_MCP_CLIENT, channel: 'mcp', connectedAt: START, lastUsedAt: START });
    }
    const first = (await api.query('rafa', 'AdminListConnectedClients', { search: '?operatorId=bia' })).json();
    const second = (await api.query('rafa', 'AdminListConnectedClients', { search: `?operatorId=bia&cursor=${first.nextCursor}` })).json();
    expect([first.items.length, second.items.map((c: { connectionId: string }) => c.connectionId), second.nextCursor]).toEqual([100, ['c1100'], null]);
  });

  it('C01 leaves out a session that is over', async () => {
    const api = await connected();
    api.clock.advance(8 * HOUR);
    expect(await api.ids('rafa')).toEqual(['rafa-web']);
  });

  it('C02 Desconectar: the token of that client stops at once, and the other sessions stay', async () => {
    const api = await connected();
    const preview = (await api.command('bia', 'AdminRevokeConnectedClient', { connectionId: 'bia-claude', dryRun: true })).json().result;
    expect(preview).toMatchObject({ effect: 'Claude Code perde agora o acesso com o login de Bia. Para voltar, é preciso entrar de novo.', target: { type: 'client', id: 'bia-claude', label: 'Claude Code' } });
    expect((await api.confirm('bia', 'AdminRevokeConnectedClient', { connectionId: 'bia-claude' })).statusCode).toBe(200);
    // Also with a token renewed from the same sign-in.
    expect((await api.query('bia', 'AdminGetMyOperator', { claims: claude('bia') })).statusCode).toBe(401);
    expect((await api.query('bia', 'AdminGetMyOperator')).statusCode).toBe(200);
    expect((await api.query('bia', 'AdminGetMyOperator', { claims: { ...claude('bia'), origin_jti: 'bia-claude-2' } })).statusCode).toBe(200);
    expect(api.trail.records.filter((r) => r.operation === 'AdminRevokeConnectedClient' && r.result === 'done')).toMatchObject([{ operatorId: 'bia', target: { type: 'client', id: 'bia-claude' } }]);
    const again = await api.confirm('bia', 'AdminRevokeConnectedClient', { connectionId: 'bia-claude' });
    expect([again.statusCode, again.json().code]).toEqual([404, 'connection_not_found']);
  });

  it('C02 lets an administrator cut the client of another operator, and nobody else', async () => {
    const api = await connected();
    const refused = await api.confirm('caio', 'AdminRevokeConnectedClient', { connectionId: 'bia-claude' });
    expect([refused.statusCode, refused.json().code]).toEqual([404, 'connection_not_found']);
    expect((await api.confirm('rafa', 'AdminRevokeConnectedClient', { connectionId: 'bia-claude' })).statusCode).toBe(200);
    expect(await api.ids('rafa', '?operatorId=bia')).toEqual(['bia-web']);
  });

  it('C03 Desconectar de outro operador: deactivating an operator cuts every client', async () => {
    const api = await connected();
    expect((await api.confirm('rafa', 'AdminDeactivateOperator', { operatorId: 'bia', reason: REASON })).json().result).toEqual({ revokedClients: 2 });
    const refused = await api.query('bia', 'AdminGetMyOperator', { claims: claude('bia') });
    expect([refused.statusCode, refused.json().code]).toEqual([403, 'operator_inactive']);
    expect(await api.ids('rafa')).toEqual(['rafa-web']);
  });

  it('refuses a token that does not tell its sign-in', async () => {
    const api = await makeApi();
    for (const origin_jti of [undefined, '', 'a b', 'x'.repeat(65)]) expect((await api.query('bia', 'AdminGetMyOperator', { claims: { origin_jti } })).statusCode).toBe(401);
  });

  it('keeps both operations open to every role, as in the contract', () => {
    const roles = ['platform-admin', 'support', 'catalog-curator', 'read-only'];
    expect([queryOperation(AdminListConnectedClients).roles, commandOperation(AdminRevokeConnectedClient).roles]).toEqual([roles, roles]);
  });
});
