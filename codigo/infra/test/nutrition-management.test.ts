// The data of a family for the operators (RF-BKO-API-004, ADR-0061): two functions in the nutrition service, with the
// least access to its tables. Needs the service bundles, as the environment synth does.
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
import { AlimentacaoDataStack } from '../lib/services/alimentacao-data-stack.ts';
import { AlimentacaoStack } from '../lib/services/alimentacao-stack.ts';
import { BackofficeDataStack } from '../lib/services/backoffice-data-stack.ts';
import { BackofficeStack } from '../lib/services/backoffice-stack.ts';
import { IdentidadeFamiliaDataStack } from '../lib/services/identidade-familia-data-stack.ts';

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
  const families = new ApiStack(app, 'api', config, { env, userPool, clients: Object.values(clients) });
  const { api, authorizer } = families;
  const operators = new BackofficeIdentityStack(app, 'operators', config, config.backoffice, { env });
  const { controlTable, auditTable, exportBucket } = new BackofficeDataStack(app, 'tables', config, key, { env, alarms });
  const backoffice = new BackofficeStack(app, 'management', config, config.backoffice, { env, key, userPool: operators.userPool, webClient: operators.webClient, mcpClients: operators.mcpClients, controlTable, auditTable, exportBucket, version: 'test' });
  const { writeTable, readTable } = new AlimentacaoDataStack(app, 'nutrition-data', config, key, { env });
  const nutrition = new AlimentacaoStack(app, 'nutrition', config, { env, key, bus, api, authorizer, version: 'test', alarms, writeTable, readTable, management: withBackoffice ? backoffice.management : undefined });
  return { nutrition: Template.fromStack(nutrition), management: Template.fromStack(backoffice), families: Template.fromStack(families) };
};

const adminFunctions = (template: Template) => Object.keys(template.findResources('AWS::Lambda::Function')).filter((id) => id.startsWith('Admin'));

describe('management functions of the nutrition service', () => {
  const { nutrition, management, families } = synth(true);
  const accessOf = (role: string, table: string) =>
    Object.entries(nutrition.findResources('AWS::IAM::Policy'))
      .filter(([id]) => id.startsWith(role))
      .flatMap(([, policy]) => policy['Properties'].PolicyDocument.Statement as Statement[])
      .filter(({ Resource }) => JSON.stringify(Resource).includes(table))
      .map(({ Action, Condition }) => ({ actions: [Action].flat(), keys: Condition?.['ForAllValues:StringLike']?.['dynamodb:LeadingKeys'] }));

  it('sends the preview of a day of the menu, a query by POST, to the side that generates it (ADR-0092)', () => {
    const targetOf = (key: string) => {
      const [route] = Object.values(families.findResources('AWS::ApiGatewayV2::Route', { Properties: { RouteKey: key } }));
      expect(route!['Properties'].AuthorizationType).toBe('JWT');
      return route!['Properties'].Target;
    };
    expect(targetOf('POST /api/nutrition/v1/queries/PreviewMenuDay')).toEqual(targetOf('POST /api/nutrition/v1/commands/{name}'));
  });

  it('answers behind the sign-in of the operators, with exact routes beside the generic ones', () => {
    const routes = Object.values(management.findResources('AWS::ApiGatewayV2::Route')).map((r) => r['Properties']);
    expect(routes.filter((r) => r.RouteKey.includes('/nutrition/')).map((r) => `${r.RouteKey} ${r.AuthorizationType}`).sort()).toEqual([
      'GET /api/nutrition/v1/queries/AdminGetBaseFood JWT',
      'GET /api/nutrition/v1/queries/AdminGetCatalogBatch JWT',
      'GET /api/nutrition/v1/queries/AdminListCatalogBatches JWT',
      'GET /api/nutrition/v1/queries/AdminListFoodSuggestions JWT',
      'GET /api/nutrition/v1/queries/AdminSearchBaseFoods JWT',
      'GET /api/nutrition/v1/queries/{name} JWT',
      'POST /api/nutrition/v1/commands/AdminApplyCatalogBatch JWT',
      'POST /api/nutrition/v1/commands/AdminCreateCatalogBatchUpload JWT',
      'POST /api/nutrition/v1/commands/AdminExportBaseFoods JWT',
      'POST /api/nutrition/v1/commands/AdminReviewFoodSuggestions JWT',
      'POST /api/nutrition/v1/commands/AdminSubmitCatalogBatch JWT',
      'POST /api/nutrition/v1/commands/AdminUndoCatalogBatch JWT',
      'POST /api/nutrition/v1/commands/AdminUpdateBaseFood JWT',
      'POST /api/nutrition/v1/commands/{name} JWT',
    ]);
    expect(adminFunctions(nutrition)).toHaveLength(2);
  });

  it('lets the commands write the records of a family only, and read the shared catalog', () => {
    expect(accessOf('AdminCommand', 'WriteTable')).toEqual([
      { actions: ['dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:PutItem', 'dynamodb:DeleteItem'], keys: ['FAMILY#*', 'IDEMP#*'] },
      { actions: ['dynamodb:GetItem'], keys: ['CATALOG#*'] },
    ]);
    expect(accessOf('AdminCommand', 'ReadTable')).toEqual([{ actions: ['dynamodb:GetItem'], keys: ['FAMILY#*'] }]);
  });

  it('lets the queries only read the projections and the shared catalog', () => {
    expect(accessOf('AdminQuery', 'WriteTable')).toEqual([{ actions: ['dynamodb:GetItem', 'dynamodb:BatchGetItem', 'dynamodb:Query'], keys: ['CATALOG#*'] }]);
    expect(accessOf('AdminQuery', 'ReadTable').flatMap(({ actions }) => actions).filter((action) => /Put|Update|Delete|BatchWrite/.test(action))).toEqual([]);
  });

  it('has no function where the environment has no backoffice', () => {
    expect(adminFunctions(synth(false).nutrition)).toEqual([]);
  });
});
