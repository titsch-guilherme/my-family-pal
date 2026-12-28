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
  it.each([['dev', devConfig, MCP], ['prod', prodConfig, 'https://my-family-pal.com/mcp']] as const)('[RF-IA-MCP-002] Qualquer cliente de IA: in %s any of them registers itself, only for a person who signs in and only for this server', (_, config, server) => {
    const { identity } = synth(config);
    identity.hasResourceProperties('AWS::Cognito::UserPool', {
      DcrConfiguration: { EnableStatus: 'Enabled', OpenDcrEnabled: true, OpenDcrGrantTypes: ['authorization_code'], AllowedScopes: [`${server}/use`] },
    });
    identity.hasResourceProperties('AWS::Cognito::UserPoolResourceServer', { Identifier: server, Scopes: [Match.objectLike({ ScopeName: 'use' })] });
    // With a policy of these, the clients would be told to use it, and one that is not in the list would be refused.
    identity.resourceCountIs('AWS::Cognito::CIMDPolicy', 0);
  });

  it('[RF-IA-MCP-002] O token do cliente não abre o resto: the authorizer of /api only accepts the three apps', () => {
    const { api } = synth(devConfig);
    const [authorizer] = Object.values(api.findResources('AWS::ApiGatewayV2::Authorizer')) as [{ Properties: { JwtConfiguration: { Audience: unknown[] } } }];
    expect(authorizer.Properties.JwtConfiguration.Audience).toHaveLength(3);
    expect(JSON.stringify(authorizer)).not.toMatch(/mcp/i);
  });

  it('[RF-IA-MCP-002] O token não leva dados pessoais: the trigger knows the three apps, and takes any other client for an AI one', () => {
    const { identity } = synth(devConfig);
    identity.hasResourceProperties('AWS::SSM::Parameter', {
      Name: '/mfp/dev/auth/app-client-ids',
      Value: { 'Fn::Join': ['', [{ Ref: clientId(identity, 'web-app') }, ',', { Ref: clientId(identity, 'android') }, ',', { Ref: clientId(identity, 'ios') }]] },
    });
    identity.hasResourceProperties('AWS::Lambda::Function', {
      FunctionName: 'mfp-dev-identidade-familia-pretoken',
      Environment: { Variables: Match.objectLike({ APP_CLIENTS_PARAMETER: '/mfp/dev/auth/app-client-ids' }) },
    });
  });

  it('prod has it as dev, and only with the managed pages (DEC-947)', () => {
    expect(prodConfig.auth.memberMcp).toEqual({ registrationsPerAddress: 20 });
    expect(() => validate({ ...prodConfig, auth: { ...prodConfig.auth, loginPages: 'classic' } })).toThrow(/managed login/);
  });

  it('prod limits who registers clients by address, and nothing else of the login (ADR-0093)', () => {
    const { identity } = synth(prodConfig);
    const [acl] = Object.values(identity.findResources('AWS::WAFv2::WebACL')) as [{ Properties: { DefaultAction: unknown; Rules: Array<{ Statement: unknown; Action: unknown }> } }];
    expect(acl.Properties.DefaultAction).toEqual({ Allow: {} });
    expect(acl.Properties.Rules).toHaveLength(1);
    expect(acl.Properties.Rules[0]).toMatchObject({
      Action: { Block: { CustomResponse: { ResponseCode: 429 } } },
      Statement: { RateBasedStatement: { Limit: 20, EvaluationWindowSec: 600, AggregateKeyType: 'IP', ScopeDownStatement: { ByteMatchStatement: { SearchString: '/oauth2/register' } } } },
    });
    identity.resourceCountIs('AWS::WAFv2::WebACLAssociation', 1);
    expect(() => validate({ ...prodConfig, auth: { ...prodConfig.auth, memberMcp: {} } })).toThrow(/registrationsPerAddress/);
    // It is paid: only prod has it.
    synth(devConfig).identity.resourceCountIs('AWS::WAFv2::WebACL', 0);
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
