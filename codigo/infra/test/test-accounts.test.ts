// E2E test accounts and feature flags (ADR-0066, ADR-0013): dev has the password flow, the test account API, its key
// and the purge; prod has none of it and its configuration cannot turn it on. Needs the service bundles, as the
// environment synth does. Covers the infrastructure side of RF-IDF-TESTE-001 (routes and key), RF-IDF-TESTE-002 and
// RF-IDF-TESTE-003 (prod has no password path) and RF-IDF-TESTE-004 (daily purge).
import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import { validate, type EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { prod } from '../envs/prod.ts';
import { ApiStack } from '../lib/api-stack.ts';
import { DataStack } from '../lib/data-stack.ts';
import { FlagsStack, flagValues, readFlagCatalog } from '../lib/flags-stack.ts';
import { IdentityStack } from '../lib/identity-stack.ts';
import { MessagingStack } from '../lib/messaging-stack.ts';
import { ObservabilityStack } from '../lib/observability-stack.ts';
import { IdentidadeFamiliaDataStack } from '../lib/services/identidade-familia-data-stack.ts';
import { IdentidadeFamiliaStack } from '../lib/services/identidade-familia-stack.ts';

const ACCOUNT = '111111111111';
const configs: Record<'dev' | 'prod', EnvConfig> = {
  dev: { ...dev, account: ACCOUNT },
  prod: { ...prod, account: ACCOUNT, apexZone: { name: 'my-family-pal.com', writerRoleArn: `arn:aws:iam::${ACCOUNT}:role/mfp-dns-prod-writer` } },
};

const synth = (name: 'dev' | 'prod') => {
  const config = configs[name];
  const env = { account: ACCOUNT, region: config.region };
  const app = new App();
  const data = new DataStack(app, 'data', config, { env });
  const messaging = new MessagingStack(app, 'messaging', config, { env });
  const observability = new ObservabilityStack(app, 'observability', config, { env });
  const flags = new FlagsStack(app, 'flags', config, { env });
  const svcData = new IdentidadeFamiliaDataStack(app, 'svc-data', config, data.key, { env });
  const identity = new IdentityStack(app, 'identity', config, { env, key: data.key, readTable: svcData.readTable, writeTable: svcData.writeTable, flags });
  const api = new ApiStack(app, 'api', config, { env, userPool: identity.userPool, clients: Object.values(identity.clients) });
  const service = new IdentidadeFamiliaStack(app, 'svc', config, {
    env,
    key: data.key,
    writeTable: svcData.writeTable,
    readTable: svcData.readTable,
    bus: messaging.bus,
    api: api.api,
    authorizer: api.authorizer,
    version: 'test',
    alarms: observability.alarms,
    flags,
    userPool: identity.userPool,
    webAppClient: identity.clients['web-app'],
    managedLoginDomain: identity.domainUrl,
  });
  return { api: Template.fromStack(api), flags: Template.fromStack(flags), identity: Template.fromStack(identity), service: Template.fromStack(service) };
};

const variablesOf = (template: Template, functionName: string): Record<string, unknown> => {
  const found = Object.values(template.findResources('AWS::Lambda::Function', { Properties: { FunctionName: functionName } }));
  expect(found, functionName).toHaveLength(1);
  return (found[0] as { Properties: { Environment: { Variables: Record<string, unknown> } } }).Properties.Environment.Variables;
};
const routeKeys = (template: Template): string[] =>
  Object.values(template.findResources('AWS::ApiGatewayV2::Route')).map((route) => (route as { Properties: { RouteKey: string } }).Properties.RouteKey);

describe('environment config (RF-IDF-TESTE-003)', () => {
  it('dev has test accounts, prod does not, and prod cannot turn them on', () => {
    expect(dev.auth.testAccounts).toBe(true);
    expect(prod.auth.testAccounts).toBe(false);
    expect(() => validate({ ...configs.prod, auth: { ...configs.prod.auth, testAccounts: true } })).toThrow(/never has E2E test accounts/);
  });

  it('the flag catalog deploys password sign-in on in dev and off in prod, and its lock forbids prod', () => {
    const catalog = readFlagCatalog();
    expect(flagValues(catalog, 'dev')['auth.password-sign-in.enabled']).toBe(true);
    expect(flagValues(catalog, 'prod')['auth.password-sign-in.enabled']).toBe(false);
    const forced = catalog.map((flag) => ({ ...flag, environments: { ...flag.environments, prod: true } }));
    expect(() => flagValues(forced, 'prod')).toThrow(/locked off in prod/);
  });
});

describe('mfp-<env>-flags (ADR-0013)', () => {
  it('hosts the AppConfig feature flags of the catalog with the value of the environment', () => {
    for (const [name, enabled] of [['dev', true], ['prod', false]] as const) {
      const { flags } = synth(name);
      flags.hasResourceProperties('AWS::AppConfig::ConfigurationProfile', { Type: 'AWS.AppConfig.FeatureFlags', LocationUri: 'hosted' });
      const versions = Object.values(flags.findResources('AWS::AppConfig::HostedConfigurationVersion'));
      const content = JSON.parse((versions[0] as { Properties: { Content: string } }).Properties.Content) as { values: Record<string, { enabled: boolean }> };
      expect(content.values).toEqual({ auth_password_sign_in_enabled: { enabled } });
      flags.resourceCountIs('AWS::AppConfig::Deployment', 1);
    }
  });
});

describe('E2E test accounts in dev (RF-IDF-TESTE-001 to 004)', () => {
  const { api, identity, service } = synth('dev');

  it('allows the password flow on the app clients and tells the triggers that test accounts exist', () => {
    const clients = Object.values(identity.findResources('AWS::Cognito::UserPoolClient')) as { Properties: { ExplicitAuthFlows?: string[]; SupportedIdentityProviders: unknown[] } }[];
    expect(clients).toHaveLength(3);
    for (const client of clients) {
      expect(client.Properties.ExplicitAuthFlows).toContain('ALLOW_USER_PASSWORD_AUTH');
      // Managed login stays Google only: no password form there.
      expect(client.Properties.SupportedIdentityProviders).toHaveLength(1);
    }
    for (const fn of ['mfp-dev-identidade-familia-presignup', 'mfp-dev-identidade-familia-pretoken']) {
      const variables = variablesOf(identity, fn);
      expect(variables.TEST_ACCOUNTS).toBe('enabled');
      expect(variables.FLAGS_APPCONFIG_APPLICATION).toBeDefined();
    }
    identity.hasResourceProperties('AWS::Cognito::UserPool', { AdminCreateUserConfig: { AllowAdminCreateUserOnly: true } });
  });

  it('exposes the test account commands without the JWT authorizer, with the key from Secrets Manager', () => {
    expect(routeKeys(api)).toEqual(expect.arrayContaining(['POST /api/family/v1/commands/CreateTestAccount', 'POST /api/family/v1/commands/DeleteTestAccount']));
    api.hasResourceProperties('AWS::ApiGatewayV2::Route', { RouteKey: 'POST /api/family/v1/commands/CreateTestAccount', AuthorizationType: 'NONE' });
    service.hasResourceProperties('AWS::SecretsManager::Secret', { Name: 'mfp/dev/identity/test-account-key' });
    const variables = variablesOf(service, 'mfp-dev-identidade-familia-command');
    expect(variables.TEST_ACCOUNTS).toBe('enabled');
    // The key itself is never a variable of the function: only the id of the secret, read at the cold start.
    expect(variables.TEST_ACCOUNT_KEY).toBeUndefined();
    expect(JSON.stringify(variables.TEST_ACCOUNT_KEY_SECRET_ID)).toContain('TestAccountKey');
    expect(JSON.stringify(service.toJSON())).not.toContain('resolve:secretsmanager:mfp/dev/identity/test-account-key');
    service.hasResourceProperties('AWS::IAM::Policy', {
      PolicyDocument: { Statement: Match.arrayWith([Match.objectLike({ Action: 'secretsmanager:GetSecretValue' })]) },
    });
    // The secret uses the AWS managed key of Secrets Manager, not the key of the family data.
    service.hasResourceProperties('AWS::SecretsManager::Secret', { Name: 'mfp/dev/identity/test-account-key', KmsKeyId: Match.absent() });
    expect(variables.USER_POOL_ID).toBeDefined();
  });

  it('lets the service manage users only in its own pool, and purges old test accounts every day', () => {
    service.hasResourceProperties('AWS::IAM::Policy', {
      PolicyDocument: {
        Statement: Match.arrayWith([
          Match.objectLike({ Action: ['cognito-idp:AdminCreateUser', 'cognito-idp:AdminSetUserPassword', 'cognito-idp:AdminDeleteUser', 'cognito-idp:ListUsers'], Resource: Match.not('*') }),
        ]),
      },
    });
    service.hasResourceProperties('AWS::Events::Rule', { Name: 'mfp-dev-identidade-familia-test-account-purge', ScheduleExpression: 'rate(1 day)' });
    expect(variablesOf(service, 'mfp-dev-identidade-familia-testaccountpurge').TEST_ACCOUNTS).toBe('enabled');
  });
});

describe('prod has no test account and no password sign-in (RF-IDF-TESTE-003)', () => {
  const { api, identity, service } = synth('prod');

  it('keeps the app clients on Google only and the triggers closed', () => {
    for (const client of Object.values(identity.findResources('AWS::Cognito::UserPoolClient')) as { Properties: { ExplicitAuthFlows?: string[] } }[]) {
      expect(client.Properties.ExplicitAuthFlows ?? []).not.toContain('ALLOW_USER_PASSWORD_AUTH');
      expect(client.Properties.ExplicitAuthFlows ?? []).not.toContain('ALLOW_USER_SRP_AUTH');
    }
    for (const fn of ['mfp-prod-identidade-familia-presignup', 'mfp-prod-identidade-familia-pretoken']) {
      expect(variablesOf(identity, fn).TEST_ACCOUNTS).toBeUndefined();
    }
  });

  it('has no test account route, key, pool permission or purge', () => {
    expect(routeKeys(api).filter((key) => key.includes('TestAccount'))).toEqual([]);
    service.resourceCountIs('AWS::SecretsManager::Secret', 0);
    service.resourceCountIs('AWS::Events::Rule', 1);
    expect(JSON.stringify(service.toJSON())).not.toContain('cognito-idp:');
    const variables = variablesOf(service, 'mfp-prod-identidade-familia-command');
    expect(variables.TEST_ACCOUNTS).toBeUndefined();
    expect(variables.TEST_ACCOUNT_KEY).toBeUndefined();
    expect(variables.USER_POOL_ID).toBeUndefined();
  });

  it('serves the public flags query in both environments', () => {
    expect(routeKeys(api)).toContain('GET /api/family/v1/queries/GetFeatureFlags');
    expect(variablesOf(service, 'mfp-prod-identidade-familia-query').FLAGS_APPCONFIG_PROFILE).toBeDefined();
  });
});

// PQ-062, DEC-300: the web-app keeps its session across page loads through the token handler (RF-IDF-AUTH-006).
describe('web-app token handler (RF-IDF-AUTH-006)', () => {
  it('routes /api/auth/v1/* without the JWT authorizer to a function without AWS permissions', () => {
    for (const name of ['dev', 'prod'] as const) {
      const { api, service } = synth(name);
      const keys = routeKeys(api);
      for (const action of ['token', 'refresh', 'logout']) {
        expect(keys).toContain(`POST /api/auth/v1/${action}`);
        api.hasResourceProperties('AWS::ApiGatewayV2::Route', { RouteKey: `POST /api/auth/v1/${action}`, AuthorizationType: 'NONE' });
      }
      // Importing the refresh token of a password sign-in exists only where test accounts exist.
      expect(keys.includes('POST /api/auth/v1/session')).toBe(name === 'dev');
      const variables = variablesOf(service, `mfp-${name}-identidade-familia-tokenhandler`);
      expect(variables.REDIRECT_URIS).toBe(configs[name].auth.callbacks.web.join(','));
      expect(variables.REDIRECT_URIS).toContain(`${configs[name].domain.origin}/app/auth/callback`);
      expect(variables.TEST_ACCOUNTS).toBe(name === 'dev' ? 'enabled' : undefined);
    }
  });
});
