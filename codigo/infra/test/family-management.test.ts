// Search, records and reveal of the backoffice in the identity service (RF-BKO-VISAO, RF-BKO-API-002, ADR-0061): functions of their
// own on the API of the operators; the queries only read the projections. Needs the service bundles, as the environment synth does.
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
import { IdentidadeFamiliaStack } from '../lib/services/identidade-familia-stack.ts';

const config: EnvConfig = { ...dev, account: '111111111111' };

const synth = (withBackoffice: boolean): { service: Template; management: Template; identity: Template } => {
  if (!config.backoffice) throw new Error('dev has a backoffice.');
  const env = { account: config.account, region: config.region };
  const app = new App();
  const { key } = new DataStack(app, 'data', config, { env });
  const { bus } = new MessagingStack(app, 'messaging', config, { env });
  const { alarms } = new ObservabilityStack(app, 'observability', config, { env });
  const flags = new FlagsStack(app, 'flags', config, { env });
  const { readTable, writeTable, timelineTable } = new IdentidadeFamiliaDataStack(app, 'svc-data', config, key, { env });
  const identity = new IdentityStack(app, 'identity', config, { env, key, readTable, writeTable, timelineTable, flags });
  const { userPool, clients, domainUrl } = identity;
  const { api, authorizer } = new ApiStack(app, 'api', config, { env, userPool, clients: Object.values(clients) });
  const operators = new BackofficeIdentityStack(app, 'operators', config, config.backoffice, { env });
  const tables = new BackofficeDataStack(app, 'tables', config, key, { env });
  const backoffice = new BackofficeStack(app, 'management', config, config.backoffice, {
    env, key, userPool: operators.userPool, webClient: operators.webClient, mcpClients: operators.mcpClients, controlTable: tables.controlTable, auditTable: tables.auditTable, exportBucket: tables.exportBucket, version: 'test',
  });
  const service = new IdentidadeFamiliaStack(app, 'svc', config, {
    env, key, writeTable, readTable, timelineTable, bus, api, authorizer, version: 'test', alarms, flags, userPool,
    webAppClient: clients['web-app'],
    managedLoginDomain: domainUrl,
    devices: { android: clients.android, ios: clients.ios, web: clients['web-app'] },
    management: withBackoffice ? backoffice.management : undefined,
  });
  return { service: Template.fromStack(service), management: Template.fromStack(backoffice), identity: Template.fromStack(identity) };
};

const adminFunctions = (template: Template) =>
  Object.entries(template.findResources('AWS::Lambda::Function')).filter(([id]) => /^Admin(Query|Command)/.test(id)).map(([id, fn]) => ({ id, ...fn['Properties'] }));

/** What the role of a function may do on the tables of the service. */
const tableActions = (template: Template, fn: 'AdminQuery' | 'AdminCommand'): string[] =>
  Object.entries(template.findResources('AWS::IAM::Policy'))
    .filter(([id]) => id.startsWith(fn))
    .flatMap(([, policy]) => policy['Properties'].PolicyDocument.Statement as { Action: string | string[]; Resource: unknown }[])
    .filter((s) => JSON.stringify(s.Resource).includes('svc-data'))
    .flatMap((s) => s.Action);

describe('management operations of the identity service', () => {
  const { service: template, management, identity } = synth(true);

  it('serves them on the API of the operators, behind their sign-in', () => {
    const routes = Object.values(management.findResources('AWS::ApiGatewayV2::Route')).map((r) => r['Properties']);
    expect(routes.filter((r) => r.RouteKey.includes('/family/')).map((r) => [r.RouteKey, r.AuthorizationType])).toEqual(
      expect.arrayContaining([['GET /api/family/v1/queries/{name}', 'JWT'], ['POST /api/family/v1/commands/{name}', 'JWT']]),
    );
  });

  it('reads the projections and never writes them', () => {
    const fn = adminFunctions(template).find(({ id }) => id.startsWith('AdminQuery'));
    expect(Object.keys(fn.Environment.Variables)).toEqual(expect.arrayContaining(['TABLE_NAME', 'APP_CLIENTS', 'OPERATOR_POOL_ID', 'BACKOFFICE_AUDIT_TABLE']));
    const onProjections = tableActions(template, 'AdminQuery');
    expect(onProjections).toEqual(expect.arrayContaining(['dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:Scan']));
    expect(onProjections.filter((action) => /Put|Update|Delete|Write/.test(action))).toEqual([]);
  });

  it('writes a reveal in the table of the service, and deletes nothing there', () => {
    expect(tableActions(template, 'AdminCommand')).toEqual(['dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:PutItem']);
  });

  it('keeps the timeline from the events of the three services, and reads the trail only by family or account', () => {
    const rules = Object.values(template.findResources('AWS::Events::Rule')).map((r) => r['Properties']);
    expect(rules.filter((r) => String(r.Name).includes('-timeline-')).map((r) => r.EventPattern['detail-type'][0].prefix).sort()).toEqual(['mfp.family.', 'mfp.health.', 'mfp.nutrition.']);
    const onTrail = Object.entries(template.findResources('AWS::IAM::Policy'))
      .filter(([id]) => id.startsWith('AdminQuery'))
      .flatMap(([, policy]) => policy['Properties'].PolicyDocument.Statement as { Action: string | string[]; Resource: unknown }[])
      .filter((s) => /tables:.*Audit/.test(JSON.stringify(s.Resource)));
    expect(onTrail.filter((s) => s.Action !== 'dynamodb:PutItem').map((s) => [s.Action, JSON.stringify(s.Resource).includes('/index/about')])).toEqual([['dynamodb:Query', true]]);
    const triggers = Object.values(identity.findResources('AWS::Lambda::Function')).map((f) => f['Properties']);
    expect(triggers.filter((f) => f.Environment?.Variables.TIMELINE_TABLE).map((f) => f.Handler)).toEqual(['index.preTokenGeneration']);
  });

  it('has no function where the environment has no backoffice', () => {
    expect(adminFunctions(synth(false).service)).toEqual([]);
  });
});
