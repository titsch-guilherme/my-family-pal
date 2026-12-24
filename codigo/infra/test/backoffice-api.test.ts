// The management API of the backoffice (ADR-0061, ADR-0069): apart from the families' API, behind the operators' pool, with a
// trail no function can rewrite. Needs the service bundles, as the environment synth does.
import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import type { EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { BackofficeIdentityStack } from '../lib/backoffice-identity-stack.ts';
import { DataStack } from '../lib/data-stack.ts';
import { BackofficeDataStack } from '../lib/services/backoffice-data-stack.ts';
import { BackofficeStack } from '../lib/services/backoffice-stack.ts';

const synth = (overrides: Partial<EnvConfig> = {}) => {
  const config: EnvConfig = { ...dev, account: '111111111111', ...overrides };
  if (!config.backoffice) throw new Error('dev has a backoffice.');
  const env = { account: config.account, region: config.region };
  const app = new App();
  const { key } = new DataStack(app, 'data', config, { env });
  const { userPool, webClient } = new BackofficeIdentityStack(app, 'identity', config, config.backoffice, { env });
  const tables = new BackofficeDataStack(app, 'tables', config, key, { env });
  const api = new BackofficeStack(app, 'api', config, config.backoffice, {
    env, key, userPool, webClient, controlTable: tables.controlTable, auditTable: tables.auditTable, exportBucket: tables.exportBucket, version: 'test',
  });
  return { api: Template.fromStack(api), tables: Template.fromStack(tables) };
};

describe('management API of the backoffice', () => {
  const { api, tables } = synth();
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

  it('encrypts both tables and expires their items', () => {
    tables.resourceCountIs('AWS::DynamoDB::GlobalTable', 2);
    tables.allResourcesProperties('AWS::DynamoDB::GlobalTable', {
      SSESpecification: { SSEEnabled: true, SSEType: 'KMS' },
      TimeToLiveSpecification: { AttributeName: 'expiresAt', Enabled: true },
    });
  });
});
