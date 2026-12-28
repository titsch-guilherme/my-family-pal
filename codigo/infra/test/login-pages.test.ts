// Login pages of the families' pool (ADR-0084, DEC-947): dev serves the managed login, which the member MCP needs to accept
// the clients' metadata documents and to write the token audience; prod stays on the classic pages until it is approved.
import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import type { EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { prod } from '../envs/prod.ts';
import { DataStack } from '../lib/data-stack.ts';
import { FlagsStack } from '../lib/flags-stack.ts';
import { IdentityStack } from '../lib/identity-stack.ts';
import { IdentidadeFamiliaDataStack } from '../lib/services/identidade-familia-data-stack.ts';

const ACCOUNT = '111111111111';

const identityOf = (base: EnvConfig): Template => {
  const config: EnvConfig = { ...base, account: ACCOUNT };
  const env = { account: ACCOUNT, region: config.region };
  const app = new App();
  const data = new DataStack(app, 'data', config, { env });
  const flags = new FlagsStack(app, 'flags', config, { env });
  const svcData = new IdentidadeFamiliaDataStack(app, 'svc-data', config, data.key, { env });
  return Template.fromStack(new IdentityStack(app, 'identity', config, { env, key: data.key, readTable: svcData.readTable, writeTable: svcData.writeTable, flags }));
};

describe('login pages of the families\' pool (ADR-0084)', () => {
  it('dev serves the managed login, with a style for every app client', () => {
    const template = identityOf(dev);
    template.hasResourceProperties('AWS::Cognito::UserPoolDomain', { Domain: 'mfp-dev-auth', ManagedLoginVersion: 2 });
    const clients = Object.keys(template.findResources('AWS::Cognito::UserPoolClient'));
    expect(clients).toHaveLength(5);
    template.resourceCountIs('AWS::Cognito::ManagedLoginBranding', clients.length);
    for (const client of clients) {
      template.hasResourceProperties('AWS::Cognito::ManagedLoginBranding', { ClientId: { Ref: client }, UseCognitoProvidedValues: true, UserPoolId: Match.anyValue() });
    }
  });

  it('stays on the classic pages where the environment asks for them', () => {
    const template = identityOf({ ...prod, auth: { ...prod.auth, loginPages: 'classic', memberMcp: undefined } });
    template.hasResourceProperties('AWS::Cognito::UserPoolDomain', { Domain: 'mfp-prod-auth', ManagedLoginVersion: 1 });
    template.resourceCountIs('AWS::Cognito::ManagedLoginBranding', 0);
  });
});
