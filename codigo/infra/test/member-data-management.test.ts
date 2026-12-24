// What a member has in each module, for the operators (RF-BKO-VISAO-004, ADR-0061): one more function in the nutrition and in
// the health service, that only reads the projections. Needs the service bundles, as the environment synth does.
// The queries of the nutrition service also read the shared catalog, so nutrition-management.test.ts covers their access.
import { App, type Stack } from 'aws-cdk-lib';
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
import { AlimentacaoDataStack } from '../lib/services/alimentacao-data-stack.ts';
import { AlimentacaoStack } from '../lib/services/alimentacao-stack.ts';
import { BackofficeDataStack } from '../lib/services/backoffice-data-stack.ts';
import { BackofficeStack } from '../lib/services/backoffice-stack.ts';
import { IdentidadeFamiliaDataStack } from '../lib/services/identidade-familia-data-stack.ts';
import { SaudeDataStack } from '../lib/services/saude-data-stack.ts';
import { SaudeStack } from '../lib/services/saude-stack.ts';

const config: EnvConfig = { ...dev, account: '111111111111' };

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
  const tables = new BackofficeDataStack(app, 'tables', config, key, { env });
  const backoffice = new BackofficeStack(app, 'management', config, config.backoffice, {
    env, key, userPool: operators.userPool, webClient: operators.webClient, mcpClients: operators.mcpClients, controlTable: tables.controlTable, auditTable: tables.auditTable, exportBucket: tables.exportBucket, version: 'test',
  });
  const common = { env, key, bus, api, authorizer, version: 'test', alarms, management: withBackoffice ? backoffice.management : undefined };
  const nutritionData = new AlimentacaoDataStack(app, 'nutrition-data', config, key, { env });
  const healthData = new SaudeDataStack(app, 'health-data', config, key, { env });
  const services: Record<string, Stack> = {
    health: new SaudeStack(app, 'health', config, { ...common, writeTable: healthData.writeTable, readTable: healthData.readTable }),
    nutrition: new AlimentacaoStack(app, 'nutrition', config, { ...common, writeTable: nutritionData.writeTable, readTable: nutritionData.readTable }),
  };
  return {
    of: (slug: string) => Template.fromStack(services[slug] as Stack),
    management: Template.fromStack(backoffice),
    healthData: Template.fromStack(healthData),
  };
};

const adminFunctions = (template: Template) => Object.keys(template.findResources('AWS::Lambda::Function')).filter((id) => id.startsWith('Admin'));

describe('management queries of the nutrition and health services', () => {
  const { of, management, healthData } = synth(true);

  it.each(['health'])('reads the projections of %s behind the sign-in of the operators, and writes nothing there', (slug) => {
    const routes = Object.values(management.findResources('AWS::ApiGatewayV2::Route')).map((r) => r['Properties']);
    // Only the generic route: the exact ones belong to other functions, as the base catalog's (nutrition-management.test.ts).
    expect(routes.filter((r) => r.RouteKey.includes(`/${slug}/v1/queries/{`)).map((r) => [r.RouteKey, r.AuthorizationType])).toEqual([[`GET /api/${slug}/v1/queries/{name}`, 'JWT']]);
    expect(adminFunctions(of(slug)).filter((id) => id.startsWith('AdminQuery'))).toHaveLength(1);
    const onTables = Object.entries(of(slug).findResources('AWS::IAM::Policy'))
      .filter(([id]) => id.startsWith('AdminQuery'))
      .flatMap(([, policy]) => policy['Properties'].PolicyDocument.Statement as { Action: string | string[]; Resource: unknown }[])
      .filter((s) => JSON.stringify(s.Resource).includes(`${slug}-data`));
    expect(JSON.stringify(onTables)).toContain('ReadTable');
    expect(JSON.stringify(onTables)).not.toContain('WriteTable');
    expect(onTables.flatMap((s) => s.Action).filter((action) => /Put|Update|Delete|BatchWrite/.test(action))).toEqual([]);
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
    const without = synth(false);
    for (const slug of ['nutrition', 'health']) expect(adminFunctions(without.of(slug))).toEqual([]);
  });
});
