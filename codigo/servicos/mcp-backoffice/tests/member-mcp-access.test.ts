// The access of the members to their own MCP, from the MCP of the operators (CAP-BKO-MCPMEM).
import { describe, expect, it } from 'vitest';
import { REASON, accepted, call, connect, fakeApi, preview, problem, testApp, textOf } from './helpers.ts';

const MEMBER = { familyId: 'f1', memberId: 'guilherme', reason: REASON };
const RAFA = { operator: 'rafa' };

describe('[RF-BKO-MCPMEM-001] grant from the MCP', () => {
  it('[RF-BKO-MCPMEM-001] C01 Liberar: previews, waits for the passkey in the dashboard, and only then grants', async () => {
    let approved = false;
    const effect = 'Guilherme passa a ver no app como conectar um cliente de IA.';
    const api = fakeApi({
      AdminGrantMemberMcpAccess: ({ body }) => (body?.dryRun ? preview(effect) : approved ? accepted({ grantedAt: '2026-12-28T12:00:00.000Z' }) : problem(401, 'reauth_required')),
    });
    const client = await connect(testApp({ api: api.client }), RAFA);
    expect((await call(client, 'grant_member_mcp_access', MEMBER)).structuredContent).toMatchObject({ kind: 'preview', data: { effect } });
    const confirmed = { ...MEMBER, confirmationId: 'conf-1' };
    expect(textOf(await call(client, 'grant_member_mcp_access', confirmed))).toMatchObject({ code: 'reauth_required', nextStep: 'ask-operator', approvalUrl: expect.stringContaining('/approve/conf-1') });
    approved = true;
    expect((await call(client, 'grant_member_mcp_access', confirmed)).structuredContent).toMatchObject({ kind: 'result', data: { grantedAt: '2026-12-28T12:00:00.000Z' } });
  });

  it('[RF-BKO-MCPMEM-001] C04 Dependente: passes on why the service refused', async () => {
    const api = fakeApi({ AdminGrantMemberMcpAccess: () => problem(422, 'mcp-access-not-allowed', 'Only an active adult with an account can use the MCP.') });
    const result = await call(await connect(testApp({ api: api.client }), RAFA), 'grant_member_mcp_access', { ...MEMBER, memberId: 'lia' });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toMatchObject({ code: 'mcp-access-not-allowed' });
  });

  it('[RF-BKO-MCPMEM-001] C05 Suporte não libera: sees who has it, without the tools that change it', async () => {
    const namesOf = async (operator: string) => (await (await connect(testApp(), { operator })).listTools()).tools.map(({ name }) => name).filter((name) => name.includes('member_mcp_access')).sort();
    expect(await namesOf('rafa')).toEqual(['grant_member_mcp_access', 'list_member_mcp_access', 'revoke_member_mcp_access']);
    expect(await namesOf('bia')).toEqual(['list_member_mcp_access']);
    expect(await namesOf('caio')).toEqual([]);
  });
});

describe('[RF-BKO-MCPMEM-002] revoke from the MCP', () => {
  it('[RF-BKO-MCPMEM-002] C01 Retirar: two steps, and says how many clients it disconnected', async () => {
    const api = fakeApi({ AdminRevokeMemberMcpAccess: ({ body }) => (body?.dryRun ? preview('Os clientes de IA conectados param na próxima chamada.') : accepted({ disconnectedClients: 2 })) });
    const client = await connect(testApp({ api: api.client }), RAFA);
    expect((await call(client, 'revoke_member_mcp_access', MEMBER)).structuredContent).toMatchObject({ kind: 'preview' });
    expect((await call(client, 'revoke_member_mcp_access', { ...MEMBER, confirmationId: 'conf-1' })).structuredContent).toMatchObject({ kind: 'result', data: { disconnectedClients: 2 } });
    expect(api.received.map(({ body }) => body)).toEqual([{ ...MEMBER, dryRun: true }, { ...MEMBER, confirmationId: 'conf-1' }]);
  });
});

describe('[RF-BKO-MCPMEM-003] list from the MCP', () => {
  it('[RF-BKO-MCPMEM-003] C01 Lista: who has it, and the cursor of the next page', async () => {
    const item = { familyId: 'f1', familyName: 'Família de Guilherme', memberId: 'guilherme', userId: 'u1', memberName: 'Guilherme', status: 'granted', grantedBy: 'Rafa', grantedAt: '2026-12-05T10:55:00.000Z', lastUsedAt: null, connectedClients: 0 };
    const api = fakeApi({ AdminListMemberMcpAccess: () => ({ body: { items: [item], nextCursor: 'page-2' } }) });
    const client = await connect(testApp({ api: api.client }));
    expect((await call(client, 'list_member_mcp_access')).structuredContent).toMatchObject({ kind: 'result', data: { items: [item], nextCursor: 'page-2' } });
    await call(client, 'list_member_mcp_access', { cursor: 'page-2' });
    expect(api.received.at(-1)?.url.searchParams.get('cursor')).toBe('page-2');
  });
});
