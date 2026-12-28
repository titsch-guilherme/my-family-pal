// Login of the member MCP server (ADR-0084, DEC-947, RF-IA-MCP-002): which AI clients may authorize and what they
// can ask for.
import { App } from 'aws-cdk-lib';
import { HttpUrlIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import { validate, type EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { prod } from '../envs/prod.ts';
import { ApiStack } from '../lib/api-stack.ts';
import { DataStack } from '../lib/data-stack.ts';
import { FlagsStack } from '../lib/flags-stack.ts';
import { IdentityStack } from '../lib/identity-stack.ts';
import { memberMcpClients, memberMcpDocuments } from '../lib/member-mcp-login.ts';
import { IdentidadeFamiliaDataStack } from '../lib/services/identidade-familia-data-stack.ts';

const ACCOUNT = '111111111111';
const MCP = 'https://dev.my-family-pal.com/mcp';
const devConfig: EnvConfig = { ...dev, account: ACCOUNT };
const prodConfig: EnvConfig = { ...prod, account: ACCOUNT, apexZone: { name: 'my-family-pal.com', writerRoleArn: `arn:aws:iam::${ACCOUNT}:role/mfp-dns-prod-writer` } };
const memberMcp = dev.auth.memberMcp!;

const synth = (config: EnvConfig) => {
  const env = { account: ACCOUNT, region: config.region };
  const app = new App();
  const data = new DataStack(app, 'data', config, { env });
  const flags = new FlagsStack(app, 'flags', config, { env });
  const svcData = new IdentidadeFamiliaDataStack(app, 'svc-data', config, data.key, { env });
  const identity = new IdentityStack(app, 'identity', config, { env, key: data.key, readTable: svcData.readTable, writeTable: svcData.writeTable, flags });
  const api = new ApiStack(app, 'api', config, { env, userPool: identity.userPool, clients: Object.values(identity.clients) });
  // The authorizer only exists in the template with a route that uses it.
  api.api.addRoutes({ path: '/api/probe', integration: new HttpUrlIntegration('Probe', 'https://example.com'), authorizer: api.authorizer });
  return { identity: Template.fromStack(identity), api: Template.fromStack(api) };
};

/** Logical id of the app client with this name. */
const clientId = (template: Template, name: string): string => {
  const [id, ...others] = Object.keys(template.findResources('AWS::Cognito::UserPoolClient', { Properties: { ClientName: name } }));
  expect(others).toHaveLength(0);
  return id as string;
};

describe('login of the member MCP server', () => {
  it('[RF-IA-MCP-002] Cliente fora da lista: only the documents of Claude and the one of Muse are accepted, with no wildcard', () => {
    const { identity } = synth(devConfig);
    identity.resourceCountIs('AWS::Cognito::CIMDPolicy', 1);
    identity.hasResourceProperties('AWS::Cognito::CIMDPolicy', {
      ClientId: { Ref: clientId(identity, 'mcp-members') },
      URLPatterns: ['https://claude.ai/oauth/mcp-oauth-client-metadata', 'https://claude.ai/oauth/claude-code-client-metadata', 'https://dev.my-family-pal.com/mcp-clients/muse.json'],
    });
    const accepting = (url: string) => () => validate({ ...devConfig, auth: { ...devConfig.auth, memberMcp: { clients: { [url]: 'Claude' } } } });
    expect(accepting('https://claude.ai/oauth/*')).toThrow(/no wildcard/);
    expect(accepting('http://claude.ai/oauth/x')).toThrow(/https/);
  });

  it('publishes the document of Muse, whose address is its client id and which only answers to Meta (DEC-2458)', () => {
    expect(memberMcpDocuments(prodConfig)).toEqual({
      'mcp-clients/muse.json': {
        client_id: 'https://my-family-pal.com/mcp-clients/muse.json',
        client_name: 'Muse',
        redirect_uris: ['https://agent.meta.ai/api/hatch/oauth/callback'],
        grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'],
        token_endpoint_auth_method: 'none',
      },
    });
    expect(memberMcpClients(prodConfig)).toEqual({
      ...Object.fromEntries(Object.entries(memberMcp.clients).map(([url, name]) => [url, { name, site: 'claude.ai' }])),
      'https://my-family-pal.com/mcp-clients/muse.json': { name: 'Muse', site: 'agent.meta.ai' },
    });
    const hosting = (file: string, callback: string) => () =>
      validate({ ...devConfig, auth: { ...devConfig.auth, memberMcp: { clients: memberMcp.clients, hostedClients: { [file]: { name: 'X', callbacks: [callback] } } } } });
    expect(hosting('x', 'https://example.com/callback')).not.toThrow();
    expect(hosting('x', 'https://example.com/*')).toThrow(/exact https callbacks/);
    expect(hosting('x', 'http://example.com/callback')).toThrow(/exact https callbacks/);
    expect(hosting('../x', 'https://example.com/callback')).toThrow(/simple file name/);
  });

  it('[RF-IA-MCP-002] Conta de e-mail e senha: members sign in with Google only, and the token only opens this server', () => {
    const { identity } = synth(devConfig);
    identity.hasResourceProperties('AWS::Cognito::UserPoolResourceServer', { Identifier: MCP, Scopes: [Match.objectLike({ ScopeName: 'use' })] });
    identity.hasResourceProperties('AWS::Cognito::UserPoolClient', {
      ClientName: 'mcp-members',
      SupportedIdentityProviders: ['Google'],
      ExplicitAuthFlows: ['ALLOW_REFRESH_TOKEN_AUTH'],
      AllowedOAuthFlows: ['code'],
      AllowedOAuthScopes: [{ 'Fn::Join': ['', [Match.anyValue(), '/use']] }],
      GenerateSecret: false,
    });
  });

  it('[RF-IA-MCP-002] O token do cliente não abre o resto: the authorizer of /api only accepts the three apps', () => {
    const { api } = synth(devConfig);
    const [authorizer] = Object.values(api.findResources('AWS::ApiGatewayV2::Authorizer')) as [{ Properties: { JwtConfiguration: { Audience: unknown[] } } }];
    expect(authorizer.Properties.JwtConfiguration.Audience).toHaveLength(3);
    expect(JSON.stringify(authorizer)).not.toMatch(/mcp/i);
  });

  it('tells the trigger which scope is of an AI client, so that its token has no personal data', () => {
    const { identity } = synth(devConfig);
    identity.hasResourceProperties('AWS::Lambda::Function', {
      FunctionName: 'mfp-dev-identidade-familia-pretoken',
      Environment: { Variables: Match.objectLike({ MCP_SCOPE: `${MCP}/use` }) },
    });
  });

  it('prod trusts the same AI clients as dev, and only with the managed pages (DEC-947)', () => {
    const { identity } = synth(prodConfig);
    identity.resourceCountIs('AWS::Cognito::CIMDPolicy', 1);
    expect(prodConfig.auth.memberMcp).toEqual({ clients: memberMcp.clients, hostedClients: memberMcp.hostedClients });
    expect(() => validate({ ...prodConfig, auth: { ...prodConfig.auth, loginPages: 'classic' } })).toThrow(/managed login/);
  });

  it('[RF-IA-MCP-009] C03 Pessoa de verdade não entra pelo cliente de teste: a client apart, with password only, that the trigger and the server know', () => {
    const { identity } = synth(devConfig);
    identity.hasResourceProperties('AWS::Cognito::UserPoolClient', { ClientName: 'mcp-e2e', SupportedIdentityProviders: ['COGNITO'], CallbackURLs: ['http://localhost:4180/callback'], AllowedOAuthFlows: ['code'], GenerateSecret: false });
    identity.hasResourceProperties('AWS::SSM::Parameter', { Name: '/mfp/dev/auth/mcp-test-client-id', Value: { Ref: clientId(identity, 'mcp-e2e') } });
    identity.hasResourceProperties('AWS::Lambda::Function', { FunctionName: 'mfp-dev-identidade-familia-pretoken', Environment: { Variables: Match.objectLike({ MCP_TEST_CLIENT_PARAMETER: '/mfp/dev/auth/mcp-test-client-id' }) } });
  });

  it('[RF-IA-MCP-009] C04 Prod não tem a entrada de teste: the synth fails if someone turns it on', () => {
    expect(JSON.stringify(synth(prodConfig).identity.toJSON())).not.toMatch(/mcp-e2e|mcp-test-client/);
    expect(() => validate({ ...prodConfig, auth: { ...prodConfig.auth, loginPages: 'managed', memberMcp } })).toThrow(/RF-IA-MCP-009/);
    expect(() => validate({ ...devConfig, auth: { ...devConfig.auth, testAccounts: false } })).toThrow(/test accounts, which are off/);
  });
});
