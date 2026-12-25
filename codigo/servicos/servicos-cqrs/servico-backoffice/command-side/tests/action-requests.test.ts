// The approval of one action of an MCP client with the passkey (RF-BKO-MCP-004, RN-BKO-MCP-004, DEC-1460).
import AdminApproveActionRequest from '@mfp/contracts/backoffice/admin/commands/AdminApproveActionRequest.v1.json' with { type: 'json' };
import AdminGetActionRequest from '@mfp/contracts/backoffice/admin/queries/AdminGetActionRequest.v1.json' with { type: 'json' };
import { LOCAL_MCP_CLIENT } from '@mfp/admin-kit/local';
import { describe, expect, it } from 'vitest';
import { MINUTE, REASON, makeApi } from './helpers.ts';

const MCP = { claims: { client_id: LOCAL_MCP_CLIENT } };
const BODY = { operatorId: 'bia', reason: REASON };

/** Rafa's AI client asked to deactivate Bia, and holds the preview. */
const asked = async () => {
  const api = await makeApi();
  const { confirmationId: requestId } = (await api.command('rafa', 'AdminDeactivateOperator', { ...BODY, dryRun: true }, MCP)).json().result;
  return {
    ...api,
    requestId,
    read: (as = 'rafa', options = {}) => api.query(as, 'AdminGetActionRequest', { search: `?requestId=${requestId}`, ...options }),
    approve: (as = 'rafa', options = {}) => api.command(as, 'AdminApproveActionRequest', { requestId }, options),
    // The same key every time, as the MCP server does.
    confirm: () => api.command('rafa', 'AdminDeactivateOperator', { ...BODY, confirmationId: requestId }, { ...MCP, idempotencyKey: `mcp-${requestId}` }),
  };
};

describe('approving an action of the MCP', () => {
  it('[RF-BKO-MCP-004] C03 shows who asked, for what and why, and the approved action is executed once', async () => {
    const api = await asked();
    expect((await api.confirm()).json().code).toBe('reauth_required');

    const shown = (await api.read()).json();
    expect(shown).toEqual({
      requestId: api.requestId,
      client: 'Claude Code',
      operation: 'AdminDeactivateOperator',
      target: { label: 'Bia' },
      effect: expect.stringContaining('As sessões de Bia'),
      reason: REASON,
      approved: false,
      expiresAt: expect.any(String),
    });
    expect(Object.keys(shown).toSorted()).toEqual(AdminGetActionRequest.properties.result.required.toSorted());

    const { result } = (await api.approve()).json();
    expect(result).toEqual({ client: 'Claude Code', expiresAt: shown.expiresAt });
    expect(Object.keys(result).toSorted()).toEqual(AdminApproveActionRequest['x-result'].required.toSorted());
    expect((await api.read()).json().approved).toBe(true);
    // Approving does nothing by itself.
    expect((await api.operator('bia')).status).toBe('active');
    expect((await api.confirm()).statusCode).toBe(200);
    expect((await api.operator('bia')).status).toBe('deactivated');
    expect(api.trail.records.at(-1)).toMatchObject({ operation: 'AdminDeactivateOperator', channel: 'mcp', result: 'done', recentPasskey: true });
    expect((await api.read()).statusCode).toBe(404);
  });

  it('[RF-BKO-MCP-004] C03 asks for a passkey used after the request, even with a sign-in of the last 5 minutes', async () => {
    const api = await asked();
    api.clock.advance(MINUTE);
    const before = await api.approve('rafa', { signedInAgo: 2 * MINUTE });
    expect([before.statusCode, before.json().code]).toEqual([401, 'reauth_required']);
    expect((await api.confirm()).json().code).toBe('reauth_required');
    expect((await api.approve('rafa', { signedInAgo: MINUTE / 2 })).statusCode).toBe(200);
  });

  it('[RF-BKO-MCP-004] C03 does not take the password with the code for the passkey (RN-BKO-ACESSO-005)', async () => {
    const api = await asked();
    const answer = await api.approve('rafa', { claims: { amr: '[pwd otp mfa]' } });
    expect([answer.statusCode, answer.json().code]).toEqual([401, 'reauth_required']);
    expect((await api.read()).json().approved).toBe(false);
    expect((await api.approve()).statusCode).toBe(200);
  });

  it('[RF-BKO-MCP-004] C05 does not exist for another operator nor after 5 minutes', async () => {
    const api = await asked();
    for (const answer of [await api.read('bia'), await api.approve('bia')]) expect([answer.statusCode, answer.json().code]).toEqual([404, 'action_request_not_found']);
    api.clock.advance(5 * MINUTE);
    for (const answer of [await api.read(), await api.approve()]) expect([answer.statusCode, answer.json().code]).toEqual([404, 'action_request_not_found']);
    expect((await api.operator('bia')).status).toBe('active');
  });

  it('[RF-BKO-MCP-002] C01 refuses an AI client that tries to read or approve its own request', async () => {
    const api = await asked();
    for (const answer of [await api.read('rafa', MCP), await api.approve('rafa', MCP)]) expect([answer.statusCode, answer.json().code]).toEqual([403, 'dashboard_only']);
    expect(api.trail.records.at(-1)).toMatchObject({ operation: 'AdminApproveActionRequest', channel: 'mcp', result: 'refused', code: 'dashboard_only' });
    expect((await api.confirm()).json().code).toBe('reauth_required');
  });

  it('does not take the confirmation of the dashboard for a request', async () => {
    const api = await makeApi();
    const { confirmationId } = (await api.command('rafa', 'AdminDeactivateOperator', { ...BODY, dryRun: true })).json().result;
    expect((await api.query('rafa', 'AdminGetActionRequest', { search: `?requestId=${confirmationId}` })).statusCode).toBe(404);
  });
});
