// The management API of the backoffice (ADR-0061, ADR-0069): apart from the families' API, behind the operators' pool, with a
// trail no function can rewrite. Needs the service bundles, as the environment synth does.
import { App, Stack } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import type { EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { BackofficeIdentityStack } from '../lib/backoffice-identity-stack.ts';
import { DataStack } from '../lib/data-stack.ts';
import { ObservabilityStack } from '../lib/observability-stack.ts';
import { BackofficeDataStack } from '../lib/services/backoffice-data-stack.ts';
import { BackofficeStack } from '../lib/services/backoffice-stack.ts';
import { McpBackofficeStack } from '../lib/services/mcp-backoffice-stack.ts';
import { serviceFunctions } from '../lib/services/cqrs-service.ts';
import { grantManagement, managementRoutes, managementVariables } from '../lib/services/management-access.ts';
import { serviceDist } from '../lib/paths.ts';

const synth = (overrides: Partial<EnvConfig> = {}, withService = false) => {
  const config: EnvConfig = { ...dev, account: '111111111111', ...overrides };
  if (!config.backoffice) throw new Error('dev has a backoffice.');
  const env = { account: config.account, region: config.region };
  const app = new App();
  const { key } = new DataStack(app, 'data', config, { env });
  const { userPool, webClient, mcpClients } = new BackofficeIdentityStack(app, 'identity', config, config.backoffice, { env });
  const tables = new BackofficeDataStack(app, 'tables', config, key, { env, alarms: new ObservabilityStack(app, 'observability', config, { env }).alarms });
  const api = new BackofficeStack(app, 'api', config, config.backoffice, {
    env, key, userPool, webClient, mcpClients, controlTable: tables.controlTable, auditTable: tables.auditTable, exportBucket: tables.exportBucket, version: 'test',
  });
  const mcp = new McpBackofficeStack(app, 'mcp', config, config.backoffice, { env, management: api.management, version: 'test' });
  // Another service with operations of its own on the same API, as the front of each module adds them.
  const service = new Stack(app, 'service', { env });
  const fn = serviceFunctions(service, 'mfp-dev-x', config, managementVariables(service, api.management));
  const code = serviceDist('backoffice', 'command-side', 'queries');
  const [command, query] = [fn('AdminCommand', code, 'index.handler', {}), fn('AdminQuery', code, 'index.handler', {})];
  grantManagement(command, 'command', api.management);
  grantManagement(query, 'query', api.management);
  if (withService) managementRoutes(api.management, 'family', { command, query });
  return { api: Template.fromStack(api), tables: Template.fromStack(tables), service: Template.fromStack(service), mcp: Template.fromStack(mcp) };
};

describe('management API of the backoffice', () => {
  const { api, tables, mcp } = synth();
  const allowed = (role: 'Command' | 'Query', service: string): string[] =>
    Object.entries(api.findResources('AWS::IAM::Policy'))
      .filter(([id]) => id.startsWith(role))
      .flatMap(([, policy]) => policy['Properties'].PolicyDocument.Statement as { Action: string | string[]; Resource: unknown }[])
      .filter((s) => s.Resource !== '*')
      .flatMap((s) => s.Action)
      .filter((action) => action.startsWith(service))
      .sort();
  const tableActions = (role: 'Command' | 'Query', table: string): string[] =>
    Object.entries(api.findResources('AWS::IAM::Policy'))
      .filter(([id]) => id.startsWith(role))
      .flatMap(([, policy]) => policy['Properties'].PolicyDocument.Statement as { Action: string | string[]; Resource: unknown }[])
      .filter((s) => JSON.stringify(s.Resource).includes(table))
      .flatMap((s) => s.Action)
      .sort();

  it('puts every route behind the authorizer of the operators, except the two of the test operators', () => {
    const routes = Object.values(api.findResources('AWS::ApiGatewayV2::Route')).map((r) => r['Properties']);
    const keys = (type: string) => routes.filter((r) => r.AuthorizationType === type).map((r) => r.RouteKey).sort();
    expect(routes).toHaveLength(4);
    expect(keys('JWT')).toEqual(['GET /api/backoffice/v1/queries/{name}', 'POST /api/backoffice/v1/commands/{name}']);
    expect(keys('NONE')).toEqual(['POST /api/backoffice/v1/commands/CreateTestOperator', 'POST /api/backoffice/v1/commands/DeleteTestOperator']);
    api.hasResourceProperties('AWS::ApiGatewayV2::Api', { Name: 'mfp-dev-backoffice-api', CorsConfiguration: Match.objectLike({ AllowOrigins: ['https://admin.dev.my-family-pal.com', 'http://localhost:3200'] }) });
  });

  it('RF-BKO-ACESSO-009 C02: only the commands read the test key, by the name of its secret', () => {
    expect(allowed('Command', 'secretsmanager:')).toContain('secretsmanager:GetSecretValue');
    const withKey = Object.entries(api.findResources('AWS::Lambda::Function')).filter(([, f]) => f['Properties'].Environment?.Variables?.TEST_OPERATORS === 'enabled');
    expect(withKey.map(([id]) => id.replace(/[0-9A-F]{8}$/, ''))).toEqual(['Command']);
    expect(withKey[0]?.[1]['Properties'].Environment.Variables.TEST_OPERATOR_KEY_ID).toBe('mfp/dev/identity/test-account-key');
    expect(JSON.stringify(api.findResources('AWS::IAM::Policy', {}))).toContain('mfp/dev/identity/test-account-key-??????');
  });

  it('RF-BKO-ACESSO-009 C06 Não existe em prod: no route, no variable and no access to the key, even with the flag on', () => {
    const prod = JSON.stringify(synth({ name: 'prod' }).api.toJSON());
    for (const trace of ['TestOperator', 'TEST_OPERATOR', 'test-account-key']) expect(prod).not.toContain(trace);
  });

  it('takes the tokens of the dashboard, by its app client, and of the MCP, by the address they were asked for', () => {
    const [authorizer] = Object.values(api.findResources('AWS::ApiGatewayV2::Authorizer'));
    const audience = authorizer!['Properties'].JwtConfiguration.Audience as unknown[];
    expect(audience).toHaveLength(2);
    expect(audience).toContain('https://admin.dev.my-family-pal.com/mcp');
    // The channel of the trail comes from the app client.
    const [fn] = Object.values(api.findResources('AWS::Lambda::Function'));
    const clients = JSON.stringify(fn!['Properties'].Environment.Variables.OPERATOR_CLIENTS);
    expect([...clients.matchAll(/:\\*"(web|mcp)\\*"/g)].map(([, channel]) => channel).sort()).toEqual(['mcp', 'mcp', 'web']);
  });

  it('serves the MCP with a function that checks the token itself and reaches no data', () => {
    const routes = Object.values(mcp.findResources('AWS::ApiGatewayV2::Route')).map((r) => [r['Properties'].RouteKey, r['Properties'].AuthorizationType ?? 'NONE']);
    expect(routes.sort()).toEqual([['ANY /mcp', 'NONE'], ['GET /.well-known/oauth-protected-resource/mcp', 'NONE']]);
    mcp.hasResourceProperties('AWS::Lambda::Function', {
      Environment: { Variables: Match.objectLike({ RESOURCE_URL: 'https://admin.dev.my-family-pal.com/mcp', DASHBOARD_URL: 'https://admin.dev.my-family-pal.com', API_BASE_URL: Match.anyValue(), USER_POOL_ID: Match.anyValue(), MCP_CLIENT_IDS: Match.anyValue() }) },
    });
    const actions = Object.values(mcp.findResources('AWS::IAM::Policy'))
      .flatMap((policy) => policy['Properties'].PolicyDocument.Statement as { Action: string | string[] }[])
      .flatMap((s) => s.Action);
    expect(actions.filter((action) => !/^(xray|secretsmanager|kms):/.test(action))).toEqual([]);
  });

  it('RF-BKO-MCP-004 C03 lets only the commands approve an action, and tells the operator which client asked', () => {
    expect(tableActions('Command', 'ControlTable')).toContain('dynamodb:UpdateItem');
    expect(tableActions('Query', 'ControlTable')).toEqual(['dynamodb:GetItem', 'dynamodb:UpdateItem', 'dynamodb:UpdateItem']);
    // The update of the queries reaches only the counters of the calls, the open sessions and the last access of each operator, never an action waiting for approval.
    const updateConditions = (side: string) =>
      Object.entries(api.findResources('AWS::IAM::Policy'))
        .filter(([id]) => id.startsWith(side))
        .flatMap(([, policy]) => policy['Properties'].PolicyDocument.Statement as { Action: string | string[]; Condition?: unknown }[])
        .filter(({ Action }) => [Action].flat().includes('dynamodb:UpdateItem'))
        .map(({ Condition }) => Condition);
    expect(updateConditions('Query')).toEqual([['CALLS#*', 'CONNECTIONS#*'], ['ACTIVITY#*']].map((keys) => ({ 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': keys } })));
    expect(updateConditions('Command')).toContain(undefined);
    const [fn] = Object.values(api.findResources('AWS::Lambda::Function'));
    const names = JSON.stringify(fn!['Properties'].Environment.Variables.MCP_CLIENTS);
    expect([...names.matchAll(/:\\*"(Claude[^"\\]*)\\*"/g)].map(([, name]) => name).sort()).toEqual(['Claude', 'Claude Code']);
  });

  it('lets only the commands change the pool', () => {
    expect(allowed('Query', 'cognito-idp:')).toEqual(['cognito-idp:AdminGetUser', 'cognito-idp:AdminListGroupsForUser', 'cognito-idp:ListUsers']);
    expect(allowed('Command', 'cognito-idp:')).toHaveLength(9);
  });

  it('lets the functions only add to the trail and read it (RN-BKO-AUDIT-004)', () => {
    for (const role of ['Command', 'Query'] as const) expect(tableActions(role, 'AuditTable'), role).toEqual(['dynamodb:PutItem', 'dynamodb:Query']);
  });

  it('RF-BKO-AUDIT-002: the exported files are private, last a day, and only the commands reach them', () => {
    tables.hasResourceProperties('AWS::S3::Bucket', {
      BucketName: 'mfp-dev-backoffice-exports-111111111111',
      PublicAccessBlockConfiguration: { BlockPublicAcls: true, BlockPublicPolicy: true, IgnorePublicAcls: true, RestrictPublicBuckets: true },
      LifecycleConfiguration: { Rules: [Match.objectLike({ ExpirationInDays: 1, Status: 'Enabled' })] },
    });
    expect(allowed('Command', 's3:')).toEqual(['s3:GetObject', 's3:PutObject']);
    expect(allowed('Query', 's3:')).toEqual([]);
  });

  it('lets another service serve its operations: the authorizer of the operators, and least access', () => {
    const { api: shared, service } = synth({}, true);
    const routes = Object.values(shared.findResources('AWS::ApiGatewayV2::Route')).map((r) => r['Properties']).filter((r) => r.RouteKey.includes('/api/family/'));
    expect(routes.map((r) => [r.RouteKey, r.AuthorizationType]).sort()).toEqual([
      ['GET /api/family/v1/queries/{name}', 'JWT'],
      ['POST /api/family/v1/commands/{name}', 'JWT'],
    ]);
    const actions = (role: string): string[] =>
      Object.entries(service.findResources('AWS::IAM::Policy'))
        .filter(([id]) => id.startsWith(role))
        .flatMap(([, policy]) => policy['Properties'].PolicyDocument.Statement as { Action: string | string[] }[])
        .flatMap((s) => s.Action)
        .filter((action) => /^(cognito-idp|dynamodb):/.test(action))
        .sort();
    const read = ['cognito-idp:AdminGetUser', 'cognito-idp:AdminListGroupsForUser'];
    expect(actions('AdminQuery')).toEqual([...read, 'dynamodb:PutItem', 'dynamodb:UpdateItem']);
    expect(actions('AdminCommand')).toEqual([...read, 'dynamodb:DeleteItem', 'dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:PutItem', 'dynamodb:UpdateItem']);
    service.hasResourceProperties('AWS::Lambda::Function', {
      Environment: { Variables: Match.objectLike({ OPERATOR_POOL_ID: Match.anyValue(), OPERATOR_CLIENTS: Match.anyValue(), BACKOFFICE_CONTROL_TABLE: Match.anyValue(), BACKOFFICE_AUDIT_TABLE: Match.anyValue() }) },
    });
  });

  it('encrypts both tables and expires their items', () => {
    tables.resourceCountIs('AWS::DynamoDB::GlobalTable', 2);
    tables.allResourcesProperties('AWS::DynamoDB::GlobalTable', {
      SSESpecification: { SSEEnabled: true, SSEType: 'KMS' },
      TimeToLiveSpecification: { AttributeName: 'expiresAt', Enabled: true },
    });
  });
});
