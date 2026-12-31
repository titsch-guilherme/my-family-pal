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
  const { readTable, writeTable, timelineTable, exports } = new IdentidadeFamiliaDataStack(app, 'svc-data', config, key, { env });
  const identity = new IdentityStack(app, 'identity', config, { env, key, readTable, writeTable, timelineTable, flags });
  const { userPool, clients, domainUrl } = identity;
  const { api, authorizer } = new ApiStack(app, 'api', config, { env, userPool, clients: Object.values(clients) });
  const operators = new BackofficeIdentityStack(app, 'operators', config, config.backoffice, { env });
  const tables = new BackofficeDataStack(app, 'tables', config, key, { env, alarms });
  const backoffice = new BackofficeStack(app, 'management', config, config.backoffice, {
    env, key, userPool: operators.userPool, webClient: operators.webClient, mcpClients: operators.mcpClients, controlTable: tables.controlTable, auditTable: tables.auditTable, exportBucket: tables.exportBucket, version: 'test',
  });
  const service = new IdentidadeFamiliaStack(app, 'svc', config, {
    env, key, writeTable, readTable, timelineTable, bus, api, authorizer, version: 'test', alarms, flags, userPool,
    webAppClient: clients['web-app'],
    managedLoginDomain: domainUrl,
    devices: { android: clients.android, ios: clients.ios, web: clients['web-app'] },
    management: withBackoffice && exports ? { ...backoffice.management, exports } : undefined,
  });
  return { service: Template.fromStack(service), management: Template.fromStack(backoffice), identity: Template.fromStack(identity) };
};

const adminFunctions = (template: Template, name = 'Admin') =>
  Object.entries(template.findResources('AWS::Lambda::Function')).filter(([id]) => id.startsWith(name)).map(([, fn]) => fn['Properties']);

interface Statement {
  readonly Action: string | string[];
  readonly Resource: unknown;
}
/** What the role of a function may do. */
const statementsOf = (template: Template, name: string): Statement[] =>
  Object.entries(template.findResources('AWS::IAM::Policy'))
    .filter(([id]) => id.startsWith(name))
    .flatMap(([, policy]) => policy['Properties'].PolicyDocument.Statement as Statement[]);
const actionsOn = (template: Template, name: string, resource: string): string[] =>
  statementsOf(template, name).filter((s) => JSON.stringify(s.Resource).includes(resource)).flatMap((s) => s.Action);

describe('management operations of the identity service', () => {
  const { service: template, management, identity } = synth(true);

  it('serves them on the API of the operators, behind their sign-in', () => {
    const routes = Object.values(management.findResources('AWS::ApiGatewayV2::Route')).map((r) => r['Properties']);
    expect(routes.filter((r) => r.RouteKey.includes('/family/')).map((r) => [r.RouteKey, r.AuthorizationType])).toEqual([
      ['POST /api/family/v1/commands/{name}', 'JWT'],
      ['GET /api/family/v1/queries/{name}', 'JWT'],
    ]);
  });

  it('reads the projections and never writes them', () => {
    const [fn] = adminFunctions(template, 'AdminQuery');
    expect(Object.keys(fn.Environment.Variables)).toEqual(expect.arrayContaining(['TABLE_NAME', 'APP_CLIENTS', 'OPERATOR_POOL_ID', 'BACKOFFICE_AUDIT_TABLE']));
    const onProjections = actionsOn(template, 'AdminQuery', 'ReadTable');
    expect(onProjections).toEqual(expect.arrayContaining(['dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:Scan']));
    expect(onProjections.filter((action) => /Put|Update|Delete|Write/.test(action))).toEqual([]);
  });

  it('[RF-BKO-ACAO-001] the actions write the state, only count the sessions and sign out of the pool of the families', () => {
    const [fn] = adminFunctions(template, 'AdminCommand');
    expect(Object.keys(fn.Environment.Variables)).toEqual(expect.arrayContaining(['TABLE_NAME', 'READ_TABLE_NAME', 'USER_POOL_ID', 'APP_CLIENTS', 'BACKOFFICE_CONTROL_TABLE']));
    expect(actionsOn(template, 'AdminCommand', 'WriteTable').sort()).toEqual(['dynamodb:BatchWriteItem', 'dynamodb:DeleteItem', 'dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:Query']);
    expect(actionsOn(template, 'AdminCommand', 'ReadTable')).toEqual(['dynamodb:Query']);
    expect(actionsOn(template, 'AdminCommand', 'identity').filter((a) => a.startsWith('cognito-idp:')).sort()).toEqual(['cognito-idp:AdminUserGlobalSignOut', 'cognito-idp:ListUsers']);
  });

  it('lets only the command of the people publish the early copy, and only the projector of the family take it (ADR-0019)', () => {
    const publishers = Object.entries(template.findResources('AWS::IAM::Policy'))
      .filter(([, policy]) => (policy['Properties'].PolicyDocument.Statement as Statement[]).some((s) => [s.Action].flat().includes('events:PutEvents')))
      .map(([id]) => id.replace(/ServiceRole.*|Role.*/, ''));
    expect(publishers.sort()).toEqual(['Command', 'OutboxPipe']);
    const onBus = Object.values(template.findResources('AWS::Lambda::Function')).map((f) => f['Properties']).filter((f) => f.Environment?.Variables?.EVENT_BUS_NAME);
    expect(onBus.map((f) => f.FunctionName)).toEqual([expect.stringMatching(/-identidade-familia-command$/)]);
    const early = Object.values(template.findResources('AWS::Events::Rule')).map((r) => r['Properties']).filter((r) => JSON.stringify(r.EventPattern ?? {}).includes('direct.'));
    expect(early.map((r) => [r.Name, r.EventPattern['detail-type']])).toEqual([
      [expect.stringMatching(/-identidade-familia-projector$/), [{ prefix: 'mfp.family.' }, { prefix: 'direct.mfp.family.' }]],
    ]);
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
    // Both writers look for the mark of a deletion in the transaction that writes the entry (DEC-1413).
    expect(actionsOn(identity, 'PreToken', 'TimelineTable').sort()).toEqual(['dynamodb:ConditionCheckItem', 'dynamodb:PutItem']);
    expect(statementsOf(template, 'Timeline').filter((s) => /tables:.*Audit/.test(JSON.stringify(s.Resource))).map((s) => s.Action)).toEqual(['dynamodb:PutItem']);
    expect(actionsOn(template, 'Timeline', 'TimelineTable').sort()).toEqual(['dynamodb:BatchWriteItem', 'dynamodb:ConditionCheckItem', 'dynamodb:PutItem', 'dynamodb:Query']);
  });

  it('has no function where the environment has no backoffice', () => {
    expect(adminFunctions(synth(false).service)).toEqual([]);
  });

  it('[RF-BKO-ACAO-007] writes only its part of an export, and only the query puts the file together', () => {
    const s3On = (name: string) => statementsOf(template, name).filter((s) => JSON.stringify(s.Action).includes('s3:')).map((s) => [s.Action, JSON.stringify(s.Resource).match(/\/[^"]*\/?[^"]*\.json|\/\*/)?.[0] ?? 'bucket']);
    expect(s3On('AdminCommand')).toEqual([['s3:PutObject', '/*/parts/family.json']]);
    expect(s3On('AdminQuery')).toEqual([['s3:GetObject', '/*'], ['s3:PutObject', '/*/file.json'], ['s3:ListBucket', 'bucket']]);
  });
});
