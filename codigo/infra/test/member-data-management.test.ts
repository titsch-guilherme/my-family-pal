// What a member has in each module, for the operators (RF-BKO-VISAO-004, ADR-0061): one more function in the nutrition and in
// the health service, that only reads the projections. Needs the service bundles, as the environment synth does.
// In the health service they answer the management of its data too (RF-BKO-API-009), and a second function has the commands; the ones of
// nutrition are in nutrition-management.test.ts.
import { App } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import type { EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { ApiStack } from '../lib/api-stack.ts';
import { BackofficeIdentityStack } from '../lib/backoffice-identity-stack.ts';
import { DataStack } from '../lib/data-stack.ts';
import { FlagsStack } from '../lib/flags-stack.ts';
import { IdentityStack } from '../lib/identity-stack.ts';
import { MessagingStack } from '../lib/messaging-stack.ts';
import { ObservabilityStack } from '../lib/observability-stack.ts';
import { BackofficeDataStack } from '../lib/services/backoffice-data-stack.ts';
import { BackofficeStack } from '../lib/services/backoffice-stack.ts';
import { IdentidadeFamiliaDataStack } from '../lib/services/identidade-familia-data-stack.ts';
import { SaudeDataStack } from '../lib/services/saude-data-stack.ts';
import { SaudeStack } from '../lib/services/saude-stack.ts';

const config: EnvConfig = { ...dev, account: '111111111111' };

interface Statement {
  readonly Action: string | string[];
  readonly Resource: unknown;
  readonly Condition?: Record<string, Record<string, string[]>>;
}

const synth = (withBackoffice: boolean) => {
  if (!config.backoffice) throw new Error('dev has a backoffice.');
  const env = { account: config.account, region: config.region };
  const app = new App();
  const { key } = new DataStack(app, 'data', config, { env });
  const { bus } = new MessagingStack(app, 'messaging', config, { env });
  const { alarms } = new ObservabilityStack(app, 'observability', config, { env });
  const flags = new FlagsStack(app, 'flags', config, { env });
  const family = new IdentidadeFamiliaDataStack(app, 'family-data', config, key, { env });
  const { userPool, clients } = new IdentityStack(app, 'identity', config, { env, key, readTable: family.readTable, writeTable: family.writeTable, flags });
  const { api, authorizer } = new ApiStack(app, 'api', config, { env, userPool, clients: Object.values(clients) });
  const operators = new BackofficeIdentityStack(app, 'operators', config, config.backoffice, { env });
  const tables = new BackofficeDataStack(app, 'tables', config, key, { env, alarms });
  const backoffice = new BackofficeStack(app, 'management', config, config.backoffice, {
    env, key, userPool: operators.userPool, webClient: operators.webClient, mcpClients: operators.mcpClients, controlTable: tables.controlTable, auditTable: tables.auditTable, exportBucket: tables.exportBucket, version: 'test',
  });
  const common = { env, key, bus, api, authorizer, version: 'test', alarms, management: withBackoffice ? backoffice.management : undefined };
  const healthData = new SaudeDataStack(app, 'health-data', config, key, { env });
  const health = new SaudeStack(app, 'health', config, { ...common, writeTable: healthData.writeTable, readTable: healthData.readTable });
  return {
    health: Template.fromStack(health),
    management: Template.fromStack(backoffice),
    healthData: Template.fromStack(healthData),
  };
};

const adminFunctions = (template: Template) => Object.keys(template.findResources('AWS::Lambda::Function')).filter((id) => id.startsWith('Admin'));

describe('management functions of the health service', () => {
  const { health, management, healthData } = synth(true);

  it('answers behind the sign-in of the operators, one function on each side', () => {
    const routes = Object.values(management.findResources('AWS::ApiGatewayV2::Route')).map((r) => r['Properties']);
    expect(routes.filter((r) => r.RouteKey.includes('/health/')).map((r) => `${r.RouteKey} ${r.AuthorizationType}`).sort()).toEqual([
      'GET /api/health/v1/queries/{name} JWT',
      'POST /api/health/v1/commands/{name} JWT',
    ]);
    expect(adminFunctions(health)).toHaveLength(2);
  });

  it('writes the records of a family only, and the queries read the projections alone', () => {
    const accessOf = (role: string, table: string) =>
      Object.entries(health.findResources('AWS::IAM::Policy'))
        .filter(([id]) => id.startsWith(role))
        .flatMap(([, policy]) => policy['Properties'].PolicyDocument.Statement as Statement[])
        .filter(({ Resource }) => JSON.stringify(Resource).includes(table))
        .map(({ Action, Condition }) => ({ actions: [Action].flat(), keys: Condition?.['ForAllValues:StringLike']?.['dynamodb:LeadingKeys'] }));
    expect(accessOf('AdminCommand', 'WriteTable')).toEqual([{ actions: ['dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:PutItem', 'dynamodb:DeleteItem'], keys: ['FAMILY#*', 'IDEMP#*'] }]);
    expect(accessOf('AdminCommand', 'ReadTable')).toEqual([{ actions: ['dynamodb:GetItem'], keys: ['FAMILY#*'] }]);
    expect(accessOf('AdminQuery', 'WriteTable')).toEqual([]);
    expect(accessOf('AdminQuery', 'ReadTable').flatMap(({ actions }) => actions).filter((action) => /Put|Update|Delete|BatchWrite/.test(action))).toEqual([]);
  });

  it('lets the browser send the time zone of the operator, which says what "today" is (DEC-1410)', () => {
    const [api] = Object.values(management.findResources('AWS::ApiGatewayV2::Api'));
    expect(api?.['Properties'].CorsConfiguration.AllowHeaders).toEqual(expect.arrayContaining(['x-time-zone', 'x-mfp-admin-params']));
  });

  it('lets a reveal leave the projections of the health service by itself', () => {
    const tables = Object.values(healthData.findResources('AWS::DynamoDB::GlobalTable')).map((t) => t['Properties']);
    expect(tables.find((t) => t.TableName.endsWith('-read'))?.TimeToLiveSpecification).toEqual({ AttributeName: 'expiresAt', Enabled: true });
  });

  it('has no function where the environment has no backoffice', () => {
    expect(adminFunctions(synth(false).health)).toEqual([]);
  });
});
