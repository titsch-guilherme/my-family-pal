// Token of an AI client connected to the member MCP server (RN-IA-MCP-003, RN-IA-MCP-012).
import { describe, expect, it, vi } from 'vitest';
import { createPreTokenHandler, NotInvitedError, TestClientOnlyError, type MemberMcpLogin, type PreTokenEvent } from '../src/adapters/inbound/cognito/triggers.ts';
import { MemoryReadModel } from '../src/adapters/outbound/memory/memory-read-model.ts';

const SCOPE = 'https://dev.my-family-pal.com/mcp/use';
const CLAUDE = 'https://claude.ai/oauth/mcp-oauth-client-metadata';
const TEST_CLIENT = 'test-client-id';
const GOOGLE = { sub: 'u-gui', email: 'gui@example.com', name: 'Guilherme', picture: 'https://example.com/g.png', identities: '[{"providerName":"Google","userId":"1"}]' };
const TEST_ACCOUNT = { sub: 'u-test', email: 'e2e-0123456789ab@e2e.my-family-pal.test' };

const open = async () => undefined;
const on = async () => true;
const login: MemberMcpLogin = { scope: SCOPE, testClientId: async () => TEST_CLIENT };

const event = (clientId: string, userAttributes: Record<string, string>, over: Partial<PreTokenEvent> & { scopes?: string[] } = {}): PreTokenEvent => ({
  triggerSource: over.triggerSource ?? 'TokenGeneration_HostedAuth',
  callerContext: { clientId },
  request: { userAttributes, ...(over.scopes ? { scopes: over.scopes } : {}) },
  response: {},
});

const views = () => {
  const model = new MemoryReadModel();
  model.users.set('u-gui', { userId: 'u-gui', email: 'gui@example.com', displayName: 'Guilherme', termsAcceptedVersion: 'v1', familyId: 'f-1', memberId: 'm-gui', version: 1 });
  model.families.set('f-1', {
    familyId: 'f-1',
    name: 'Família',
    version: 1,
    invites: [],
    members: [{ memberId: 'm-gui', displayName: 'Guilherme', kind: 'adult', role: 'admin', status: 'active', accountLink: 'none', userId: 'u-gui', createdAt: '2026-12-01T00:00:00Z' }],
  });
  return model;
};
/** Everything the trigger puts in the token. */
const added = ({ response }: PreTokenEvent) => {
  const { accessTokenGeneration, idTokenGeneration } = response.claimsAndScopeOverrideDetails ?? {};
  return { claims: { ...accessTokenGeneration?.claimsToAddOrOverride, ...idTokenGeneration?.claimsToAddOrOverride }, scopes: accessTokenGeneration?.scopesToAdd ?? [] };
};

describe('token of the member MCP (RF-IA-MCP-002)', () => {
  it.each([
    ['by the address of its document', event(CLAUDE, GOOGLE, { scopes: [SCOPE] })],
    ['when the event has no scopes', event(CLAUDE, GOOGLE)],
    ['when the event has the id of the app client', event('member-client-id', GOOGLE, { scopes: [SCOPE] })],
    ['on a renewal', event(CLAUDE, GOOGLE, { triggerSource: 'TokenGeneration_RefreshTokens' })],
  ])('[RF-IA-MCP-002] O token não leva dados pessoais: %s', async (_, sent) => {
    const recorded = vi.fn(async () => {});
    const out = await createPreTokenHandler(views(), open, undefined, undefined, recorded, login)(sent);
    expect(added(out)).toEqual({ claims: {}, scopes: [] });
    expect(out.response.claimsAndScopeOverrideDetails?.accessTokenGeneration?.claimsToSuppress).toEqual(['cognito:groups']);
    // The apps' last use says nothing of an AI client: its connection has its own.
    expect(recorded).not.toHaveBeenCalled();
  });

  it('[RF-IA-MCP-002] O token não leva dados pessoais: the apps keep theirs', async () => {
    const out = await createPreTokenHandler(views(), open, undefined, undefined, undefined, login)(event('web-client-id', GOOGLE, { scopes: ['openid', 'email', 'profile'] }));
    expect(added(out)).toMatchObject({ claims: { 'mfp:memberships': 'f-1:admin', email: 'gui@example.com' }, scopes: ['mfp-agent/chat'] });
  });

  it('[RF-IA-MCP-002] Conta de e-mail e senha: with Google linked, the token is of the same account; another e-mail follows the usual rules', async () => {
    const linked = { ...GOOGLE, 'cognito:user_status': 'CONFIRMED' };
    const out = await createPreTokenHandler(views(), open, undefined, undefined, undefined, login)(event(CLAUDE, linked));
    expect(out.request.userAttributes.sub).toBe('u-gui');
    expect(added(out).claims).toEqual({});
    const invited = async () => new Set(['gui@example.com']);
    await expect(createPreTokenHandler(views(), invited, undefined, undefined, undefined, login)(event(CLAUDE, { ...GOOGLE, email: 'other@example.com' }))).rejects.toBeInstanceOf(NotInvitedError);
  });
});

describe('test client of the member MCP (RF-IA-MCP-009)', () => {
  const handler = createPreTokenHandler(views(), open, on, undefined, undefined, login);

  it('[RF-IA-MCP-009] Pessoa de verdade não entra pelo cliente de teste', async () => {
    for (const triggerSource of ['TokenGeneration_HostedAuth', 'TokenGeneration_RefreshTokens']) {
      await expect(handler(event(TEST_CLIENT, GOOGLE, { triggerSource, scopes: [SCOPE] }))).rejects.toBeInstanceOf(TestClientOnlyError);
    }
  });

  it('[RF-IA-MCP-009] Pessoa de verdade não entra pelo cliente de teste: a test account does, with the same token as a member', async () => {
    expect(added(await handler(event(TEST_CLIENT, TEST_ACCOUNT, { scopes: [SCOPE] })))).toEqual({ claims: {}, scopes: [] });
  });
});
