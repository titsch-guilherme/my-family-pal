// Token of an AI client connected to the member MCP server (RN-IA-MCP-003, RN-IA-MCP-012).
import awsLambdaFastify from '@fastify/aws-lambda';
import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import { describe, expect, it, vi } from 'vitest';
import { createPreTokenHandler, GoogleOnlyClientError, NotInvitedError, TestClientOnlyError, type MemberMcpLogin, type PreTokenEvent } from '../src/adapters/inbound/cognito/triggers.ts';
import { MemoryReadModel } from '../src/adapters/outbound/memory/memory-read-model.ts';
import { makeHarness, queryUrl } from './helpers.ts';

const SCOPE = 'https://dev.my-family-pal.com/mcp/use';
/** One that registered itself. */
const CLAUDE = 'dcr_1example23456789';
const GOOGLE = { sub: 'u-gui', email: 'gui@example.com', name: 'Guilherme', picture: 'https://example.com/g.png', identities: '[{"providerName":"Google","userId":"1"}]' };

const TEST_CLIENT = 'test-client-id';
const TEST_ACCOUNT = { sub: 'u-test', email: 'e2e-0123456789ab@e2e.my-family-pal.test' };

const open = async () => undefined;
const login: MemberMcpLogin = { isApp: async (_, clientId) => ['web-client-id', 'android-client-id', 'ios-client-id'].includes(clientId), testClientId: async () => TEST_CLIENT };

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
    ['with the scope of the server', event(CLAUDE, GOOGLE, { scopes: [SCOPE] })],
    ['when the event has no scopes', event(CLAUDE, GOOGLE)],
    ['when it asks for the profile and not for the server', event(CLAUDE, GOOGLE, { scopes: ['openid', 'email', 'profile'] })],
    ['when the event does not say the client', { ...event(CLAUDE, GOOGLE), callerContext: {} }],
    ['on a renewal', event(CLAUDE, GOOGLE, { triggerSource: 'TokenGeneration_RefreshTokens' })],
  ])('[RF-IA-MCP-002] O token não leva dados pessoais: %s', async (_, sent) => {
    const recorded = vi.fn(async () => {});
    const out = await createPreTokenHandler(views(), open, undefined, undefined, recorded, login)(sent);
    expect(added(out)).toEqual({ claims: {}, scopes: [] });
    const { accessTokenGeneration, idTokenGeneration } = out.response.claimsAndScopeOverrideDetails ?? {};
    expect(accessTokenGeneration?.claimsToSuppress).toEqual(['cognito:groups']);
    // With `openid` it would read the profile, and with the last one it would change the account.
    expect(accessTokenGeneration?.scopesToSuppress).toEqual(['openid', 'email', 'profile', 'phone', 'aws.cognito.signin.user.admin']);
    expect(idTokenGeneration?.claimsToSuppress).toEqual(expect.arrayContaining(['email', 'name', 'picture', 'identities']));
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

  it('[RF-IA-MCP-002] Conta de e-mail e senha: with a password and no Google, an AI client gets no token, and the app does', async () => {
    const handler = createPreTokenHandler(views(), open, undefined, async () => true, undefined, login);
    const passwordOnly = { sub: 'u-gui', email: 'gui@example.com', 'cognito:user_status': 'CONFIRMED' };
    for (const triggerSource of ['TokenGeneration_HostedAuth', 'TokenGeneration_Authentication', 'TokenGeneration_RefreshTokens']) {
      await expect(handler(event(CLAUDE, passwordOnly, { triggerSource }))).rejects.toBeInstanceOf(GoogleOnlyClientError);
    }
    expect(added(await handler(event('web-client-id', passwordOnly))).claims).toMatchObject({ 'mfp:uid': 'u-gui' });
  });

  it('[RF-IA-MCP-002] O token não leva dados pessoais: with the ids of the apps unreadable, nobody gets a token', async () => {
    const blind = { ...login, isApp: () => Promise.reject(new Error('ssm')) };
    for (const clientId of [CLAUDE, 'web-client-id']) await expect(createPreTokenHandler(views(), open, undefined, undefined, undefined, blind)(event(clientId, GOOGLE))).rejects.toThrow('ssm');
  });

  it('[RF-IA-MCP-002] O token do cliente não abre o resto: the API refuses it even with no authorizer in front', async () => {
    const { app } = await makeHarness();
    const handler = awsLambdaFastify(app);
    const path = queryUrl('GetMyContext');
    const call = (claims: Record<string, string>) =>
      handler(
        {
          version: '2.0',
          routeKey: `GET ${path}`,
          rawPath: path,
          rawQueryString: '',
          headers: {},
          requestContext: { requestId: 'r', http: { method: 'GET', path, sourceIp: '203.0.113.9', protocol: 'HTTP/1.1', userAgent: 't' }, authorizer: { jwt: { claims, scopes: [] } } },
          isBase64Encoded: false,
        } as unknown as APIGatewayProxyEventV2,
        { awsRequestId: 'aws' } as Context,
      ) as Promise<{ statusCode: number }>;
    expect((await call({ sub: 'u-gui', client_id: CLAUDE, aud: 'https://dev.my-family-pal.com/mcp', scope: SCOPE })).statusCode).toBe(401);
    // The same request with the token of an app goes past the authentication.
    expect((await call({ sub: 'u-gui', 'mfp:uid': 'u-gui' })).statusCode).not.toBe(401);
  });
});

describe('test client of the member MCP (RF-IA-MCP-009)', () => {
  const handler = createPreTokenHandler(views(), open, async () => true, undefined, undefined, login);

  it('[RF-IA-MCP-009] C03 Pessoa de verdade não entra pelo cliente de teste', async () => {
    for (const triggerSource of ['TokenGeneration_HostedAuth', 'TokenGeneration_RefreshTokens']) {
      for (const scopes of [[SCOPE], []]) await expect(handler(event(TEST_CLIENT, GOOGLE, { triggerSource, scopes }))).rejects.toBeInstanceOf(TestClientOnlyError);
    }
  });

  it('a test account comes in, with the same token as a member, also when the event has no scopes', async () => {
    expect(added(await handler(event(TEST_CLIENT, TEST_ACCOUNT, { scopes: [SCOPE] })))).toEqual({ claims: {}, scopes: [] });
    expect(added(await handler(event(TEST_CLIENT, TEST_ACCOUNT)))).toEqual({ claims: {}, scopes: [] });
  });

  it('[RF-IA-MCP-009] C04 Prod não tem a entrada de teste: with no test client, its id is one like any other', async () => {
    const prod = createPreTokenHandler(views(), open, undefined, undefined, undefined, { ...login, testClientId: async () => undefined });
    expect(added(await prod(event(TEST_CLIENT, GOOGLE, { scopes: [SCOPE] })))).toEqual({ claims: {}, scopes: [] });
  });
});
