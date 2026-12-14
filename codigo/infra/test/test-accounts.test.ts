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

  it('(RF-IDF-SENHA-009) C04 the flag catalog deploys password sign-in on in dev and off in prod, and prod may turn it on later (ADR-0071)', () => {
    const catalog = readFlagCatalog();
    for (const key of ['auth.password-sign-in.enabled', 'auth_password_sign_in_ui_enabled']) {
      expect(flagValues(catalog, 'dev')[key]).toBe(true);
      expect(flagValues(catalog, 'prod')[key]).toBe(false);
    }
    const turnedOn = catalog.map((flag) => ({ ...flag, environments: { ...flag.environments, prod: true } }));
    expect(flagValues(turnedOn, 'prod')['auth.password-sign-in.enabled']).toBe(true);
    // The lock mechanism itself still holds for other flags.
    expect(() => flagValues([{ key: 'x', source: 'appconfig', default: false, environments: { prod: true }, locked: { prod: false } }], 'prod')).toThrow(/locked off in prod/);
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

describe('prod has no test account (RF-IDF-TESTE-003)', () => {
  const { api, identity, service } = synth('prod');

  it('(RF-IDF-TESTE-003) C01 the triggers never accept test accounts in prod', () => {
    for (const fn of ['mfp-prod-identidade-familia-presignup', 'mfp-prod-identidade-familia-pretoken']) {
      expect(variablesOf(identity, fn).TEST_ACCOUNTS).toBeUndefined();
    }
  });

  it('has no test account route, key, pool permission or purge', () => {
    expect(routeKeys(api).filter((key) => key.includes('TestAccount'))).toEqual([]);
    service.resourceCountIs('AWS::SecretsManager::Secret', 0);
    // No purge schedule; the other rules of the service exist in every environment.
    const ruleNames = Object.values(service.findResources('AWS::Events::Rule')).map((rule) => (rule as { Properties: { Name: string } }).Properties.Name);
    expect(ruleNames).not.toContain('mfp-prod-identidade-familia-test-account-purge');
    // The only pool permissions in prod are those of password sign-in (ADR-0071): sign-out and replacing an unconfirmed user.
    const actions = JSON.stringify(service.toJSON()).match(/cognito-idp:[A-Za-z]+/g) ?? [];
    expect([...new Set(actions)].sort()).toEqual(['cognito-idp:AdminDeleteUser', 'cognito-idp:AdminUserGlobalSignOut', 'cognito-idp:ListUsers']);
    const variables = variablesOf(service, 'mfp-prod-identidade-familia-command');
    expect(variables.TEST_ACCOUNTS).toBeUndefined();
    expect(variables.TEST_ACCOUNT_KEY).toBeUndefined();
    expect(variables.TEST_ACCOUNT_KEY_SECRET_ID).toBeUndefined();
  });

  it('serves the public flags query in both environments', () => {
    expect(routeKeys(api)).toContain('GET /api/family/v1/queries/GetFeatureFlags');
    expect(variablesOf(service, 'mfp-prod-identidade-familia-query').FLAGS_APPCONFIG_PROFILE).toBeDefined();
  });
});

// PQ-062, DEC-300: the web-app keeps its session across page loads through the token handler (RF-IDF-AUTH-006).
describe('web-app token handler (RF-IDF-AUTH-006)', () => {
  it('alarms when the token handler fails, and when a daily test account purge fails in dev (TRV-017)', () => {
    const alarms = (name: 'dev' | 'prod') =>
      Object.values(synth(name).service.findResources('AWS::CloudWatch::Alarm'))
        .map((a) => (a as { Properties: { AlarmName: unknown } }).Properties.AlarmName)
        .filter((n): n is string => typeof n === 'string');
    expect(alarms('dev')).toEqual(
      expect.arrayContaining([
        'mfp-dev-high-lambda-identidade-familia-tokenhandler-errors',
        'mfp-dev-high-lambda-identidade-familia-tokenhandler-throttles',
        'mfp-dev-medium-lambda-identidade-familia-testaccountpurge-errors',
      ]),
    );
    expect(alarms('prod')).toContain('mfp-prod-high-lambda-identidade-familia-tokenhandler-errors');
    expect(alarms('prod').filter((n) => n.includes('testaccountpurge'))).toEqual([]);
  });

  it('routes /api/auth/v1/* without the JWT authorizer to a function without AWS permissions', () => {
    for (const name of ['dev', 'prod'] as const) {
      const { api, service } = synth(name);
      const keys = routeKeys(api);
      for (const action of ['token', 'refresh', 'logout', 'password']) {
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

// Product e-mail and password sign-in in both environments, held by the flag (ADR-0071).
describe('e-mail and password sign-in (RF-IDF-SENHA-001 to 009)', () => {
  const pools = { dev: synth('dev').identity, prod: synth('prod').identity };

  it('(RF-IDF-SENHA-003) C01 every app client has the password flow of the API, with no SRP and managed login on Google only', () => {
    for (const identity of Object.values(pools)) {
      const clients = Object.values(identity.findResources('AWS::Cognito::UserPoolClient')) as { Properties: { ExplicitAuthFlows?: string[]; SupportedIdentityProviders: unknown[]; PreventUserExistenceErrors: string } }[];
      expect(clients).toHaveLength(3);
      for (const client of clients) {
        expect(client.Properties.ExplicitAuthFlows).toEqual(expect.arrayContaining(['ALLOW_USER_PASSWORD_AUTH', 'ALLOW_REFRESH_TOKEN_AUTH']));
        expect(client.Properties.ExplicitAuthFlows).not.toContain('ALLOW_USER_SRP_AUTH');
        expect(client.Properties.SupportedIdentityProviders).toHaveLength(1);
        // RN-IDF-SENHA-007: no error tells whether an e-mail has an account.
        expect(client.Properties.PreventUserExistenceErrors).toBe('ENABLED');
      }
    }
  });

  it('(RF-IDF-SENHA-001) C02 (RF-IDF-SENHA-002) self sign-up waits for an e-mailed code; (RF-IDF-SENHA-005) C01 10+ characters, no composition rule', () => {
    for (const identity of Object.values(pools)) {
      identity.hasResourceProperties('AWS::Cognito::UserPool', {
        AdminCreateUserConfig: { AllowAdminCreateUserOnly: false },
        AutoVerifiedAttributes: ['email'],
        VerificationMessageTemplate: Match.objectLike({ DefaultEmailOption: 'CONFIRM_WITH_CODE' }),
        Policies: { PasswordPolicy: Match.objectLike({ MinimumLength: 10, RequireLowercase: false, RequireUppercase: false, RequireNumbers: false, RequireSymbols: false }) },
        AccountRecoverySetting: { RecoveryMechanisms: [{ Name: 'verified_email', Priority: 1 }] },
        // RN-IDF-SENHA-009: an e-mail change waits for its code, so the e-mail of a user is always a verified one.
        UserAttributeUpdateSettings: { AttributesRequireVerificationBeforeUpdate: ['email'] },
      });
    }
  });

  it('(RF-IDF-SENHA-002) codes come from the Cognito sender in dev and from no-reply@my-family-pal.com through SES in prod', () => {
    pools.dev.hasResourceProperties('AWS::Cognito::UserPool', { EmailConfiguration: { EmailSendingAccount: 'COGNITO_DEFAULT' } });
    pools.prod.hasResourceProperties('AWS::Cognito::UserPool', {
      EmailConfiguration: Match.objectLike({ EmailSendingAccount: 'DEVELOPER', From: 'My Family Pal <no-reply@my-family-pal.com>' }),
    });
  });

  it('(RF-IDF-SENHA-009) C02 the triggers read the flag in both environments; pre sign-up verifies the service signature', () => {
    for (const [name, identity] of Object.entries(pools)) {
      for (const fn of [`mfp-${name}-identidade-familia-presignup`, `mfp-${name}-identidade-familia-pretoken`]) {
        expect(variablesOf(identity, fn).FLAGS_APPCONFIG_APPLICATION).toBeDefined();
      }
      identity.hasResourceProperties('AWS::SecretsManager::Secret', { Name: `mfp/${name}/identity/sign-up-signing-key`, GenerateSecretString: Match.objectLike({ PasswordLength: 64 }) });
      const variables = variablesOf(identity, `mfp-${name}-identidade-familia-presignup`);
      expect(JSON.stringify(variables.SIGN_UP_KEY_SECRET_ID)).toContain('SignUpKey');
      expect(variablesOf(identity, `mfp-${name}-identidade-familia-pretoken`).SIGN_UP_KEY_SECRET_ID).toBeUndefined();
    }
  });

  it('(RF-IDF-SENHA-009) C02 pre authentication and custom message triggers hold every password path to the flag', () => {
    for (const [name, identity] of Object.entries(pools)) {
      identity.hasResourceProperties('AWS::Cognito::UserPool', {
        LambdaConfig: Match.objectLike({ PreAuthentication: Match.anyValue(), CustomMessage: Match.anyValue(), PreSignUp: Match.anyValue() }),
      });
      for (const fn of ['preauth', 'custommessage']) {
        expect(variablesOf(identity, `mfp-${name}-identidade-familia-${fn}`).FLAGS_APPCONFIG_APPLICATION).toBeDefined();
      }
      // The custom message trigger checks the service's signature of resend and reset codes (DEC-353).
      expect(JSON.stringify(variablesOf(identity, `mfp-${name}-identidade-familia-custommessage`).SIGN_UP_KEY_SECRET_ID)).toContain('SignUpKey');
      expect(variablesOf(identity, `mfp-${name}-identidade-familia-preauth`).SIGN_UP_KEY_SECRET_ID).toBeUndefined();
    }
  });

  it('(RF-IDF-SENHA-008) C01 only pre sign-up may list, link and delete users, and only in user pools', () => {
    for (const identity of Object.values(pools)) {
      identity.hasResourceProperties('AWS::IAM::Policy', {
        PolicyDocument: {
          Statement: Match.arrayWith([
            Match.objectLike({ Action: ['cognito-idp:ListUsers', 'cognito-idp:AdminLinkProviderForUser', 'cognito-idp:AdminDeleteUser'], Resource: Match.not('*') }),
          ]),
        },
      });
    }
  });

  it('keeps the pre sign-up trigger to the families pool by its tag, never another pool of the account (BKO-003)', () => {
    for (const identity of Object.values(pools)) {
      identity.hasResourceProperties('AWS::IAM::Policy', {
        PolicyDocument: {
          Statement: Match.arrayWith([
            Match.objectLike({
              Action: ['cognito-idp:ListUsers', 'cognito-idp:AdminLinkProviderForUser', 'cognito-idp:AdminDeleteUser'],
              Condition: { StringEquals: { 'aws:ResourceTag/mfp:pool': 'users' } },
            }),
          ]),
        },
      });
      identity.hasResourceProperties('AWS::Cognito::UserPool', { UserPoolTags: Match.objectLike({ 'mfp:pool': 'users' }) });
    }
  });
});

// Commands of e-mail and password sign-in in both environments (ADR-0071).
describe('password sign-in commands (RF-IDF-SENHA-001, -004, -007, -009)', () => {
  for (const name of ['dev', 'prod'] as const) {
    const { api, service } = synth(name);

    it(`(RF-IDF-SENHA-001) ${name}: sign-up and the new password with the code are public routes; change password needs the JWT`, () => {
      const routes = Object.values(api.findResources('AWS::ApiGatewayV2::Route')) as { Properties: { RouteKey: string; AuthorizationType?: string } }[];
      for (const command of ['SignUpWithPassword', 'ConfirmPasswordReset', 'ResendSignUpCode', 'RequestPasswordCode']) {
        const route = routes.find((r) => r.Properties.RouteKey === `POST /api/family/v1/commands/${command}`);
        expect(route, command).toBeDefined();
        expect(route?.Properties.AuthorizationType ?? 'NONE').toBe('NONE');
      }
      expect(routes.find((r) => r.Properties.RouteKey === 'POST /api/family/v1/commands/ChangePassword')).toBeUndefined();
    });

    it(`(RF-IDF-SENHA-009) ${name}: the command function reads the flag, the signing key by name, may sign users out and replace an unconfirmed user`, () => {
      const variables = variablesOf(service, `mfp-${name}-identidade-familia-command`);
      expect(variables.SIGN_UP_KEY_SECRET_ID).toBe(`mfp/${name}/identity/sign-up-signing-key`);
      expect(variables.PASSWORD_APP_CLIENT_ID).toBeDefined();
      expect(variables.USER_POOL_ID).toBeDefined();
      expect(variables.FLAGS_APPCONFIG_APPLICATION).toBeDefined();
      service.hasResourceProperties('AWS::IAM::Policy', {
        PolicyDocument: { Statement: Match.arrayWith([Match.objectLike({ Action: ['cognito-idp:ListUsers', 'cognito-idp:AdminUserGlobalSignOut', 'cognito-idp:AdminDeleteUser'] })]) },
      });
    });

    it(`(RF-IDF-SENHA-002) ${name}: a daily schedule purges unconfirmed password accounts, with list and delete only`, () => {
      service.hasResourceProperties('AWS::Events::Rule', { Name: `mfp-${name}-identidade-familia-unconfirmed-purge`, ScheduleExpression: 'rate(1 day)' });
      const variables = variablesOf(service, `mfp-${name}-identidade-familia-unconfirmedpurge`);
      expect(variables.USER_POOL_ID).toBeDefined();
      expect(variables.TEST_ACCOUNTS).toBeUndefined();
      service.hasResourceProperties('AWS::IAM::Policy', {
        PolicyDocument: { Statement: Match.arrayWith([Match.objectLike({ Action: ['cognito-idp:ListUsers', 'cognito-idp:AdminDeleteUser'] })]) },
      });
    });

    it(`(RF-IDF-SENHA-001) ${name}: the command function sends the "you already have an account" e-mail only from the environment's domain`, () => {
      const domain = name === 'prod' ? 'my-family-pal.com' : 'dev.my-family-pal.com';
      expect(variablesOf(service, `mfp-${name}-identidade-familia-command`).MAIL_FROM).toContain(`@${domain}>`);
      const policies = JSON.stringify(service.findResources('AWS::IAM::Policy'));
      expect(policies).toContain(`:identity/${domain}`);
      expect(policies.match(/"ses:SendEmail"/g)).toHaveLength(1);
    });
  }
});

describe('account erasure (RF-IDF-AUTH-010, cr01 IDF-001)', () => {
  it('in every environment, UserAccountDeleted reaches a function that may only list and delete users of the pool', () => {
    for (const name of ['dev', 'prod'] as const) {
      const { service } = synth(name);
      expect(variablesOf(service, `mfp-${name}-identidade-familia-accounterasure`)).toHaveProperty('USER_POOL_ID');
      service.hasResourceProperties('AWS::Events::Rule', {
        Name: `mfp-${name}-identidade-familia-account-erasure`,
        EventPattern: { 'detail-type': [{ prefix: 'mfp.family.UserAccountDeleted.' }] },
      });
      service.hasResourceProperties('AWS::SQS::Queue', { QueueName: `mfp-${name}-identidade-familia-account-erasure-dlq` });
      service.hasResourceProperties('AWS::IAM::Policy', {
        PolicyDocument: {
          Statement: Match.arrayWith([Match.objectLike({ Action: ['cognito-idp:ListUsers', 'cognito-idp:AdminDeleteUser'] })]),
        },
      });
    }
  });
});

describe('invite expiry (RF-IDF-CONVITE-005, cr01 IDF-007)', () => {
  it('in every environment, a schedule runs the sweep every 6 hours', () => {
    for (const name of ['dev', 'prod'] as const) {
      const { service } = synth(name);
      expect(variablesOf(service, `mfp-${name}-identidade-familia-inviteexpiry`)).toHaveProperty('TABLE_NAME');
      service.hasResourceProperties('AWS::Events::Rule', { Name: `mfp-${name}-identidade-familia-invite-expiry`, ScheduleExpression: 'rate(6 hours)' });
    }
  });
});
