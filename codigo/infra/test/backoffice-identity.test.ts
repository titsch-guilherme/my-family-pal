// Operators' pool of the backoffice (ADR-0060): what the template must say for the sign-in rules of RF-BKO-ACESSO-001 to
// hold. Whether Cognito accepts a passkey as MFA in the managed login is proven in dev (ADR-0060 §8), not here.
import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import type { EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { prod } from '../envs/prod.ts';
import { BackofficeIdentityStack } from '../lib/backoffice-identity-stack.ts';

const poolOf = (firstAdminEmail: string): Template => {
  const config: EnvConfig = { ...dev, account: '111111111111' };
  if (!config.backoffice) throw new Error('dev has a backoffice.');
  const env = { account: config.account, region: config.region };
  return Template.fromStack(new BackofficeIdentityStack(new App(), 'backoffice', config, { ...config.backoffice, firstAdminEmail }, { env }));
};

describe("operators' pool (ADR-0060)", () => {
  const template = poolOf('operator@example.com');

  it('requires MFA, met by a passkey with user verification or by the authenticator code, with no SMS nor e-mail code', () => {
    template.hasResourceProperties('AWS::Cognito::UserPool', {
      MfaConfiguration: 'ON',
      EnabledMfas: ['SOFTWARE_TOKEN_MFA'],
      WebAuthnUserVerification: 'required',
      WebAuthnFactorConfiguration: 'MULTI_FACTOR_WITH_USER_VERIFICATION',
      // A prefix domain here fails the creation of the pool, which comes before its domain; unset, it is the default.
      WebAuthnRelyingPartyID: Match.absent(),
      Policies: { SignInPolicy: { AllowedFirstAuthFactors: ['PASSWORD', 'WEB_AUTHN'] } },
    });
  });

  it('has no open sign-up, no recovery by e-mail and an invitation of 72 hours', () => {
    template.hasResourceProperties('AWS::Cognito::UserPool', {
      AdminCreateUserConfig: { AllowAdminCreateUserOnly: true },
      AccountRecoverySetting: { RecoveryMechanisms: [{ Name: 'admin_only', Priority: 1 }] },
      Policies: { PasswordPolicy: Match.objectLike({ TemporaryPasswordValidityDays: 3 }) },
    });
  });

  it('keeps the e-mail and the operator id out of reach of the app clients', () => {
    template.hasResourceProperties('AWS::Cognito::UserPool', {
      Schema: Match.arrayWith([
        Match.objectLike({ Name: 'email', Required: true, Mutable: false }),
        Match.objectLike({ Name: 'operator_id', Mutable: false }),
      ]),
    });
  });

  it("is not tagged as the families' pool, so their triggers cannot manage it", () => {
    template.hasResourceProperties('AWS::Cognito::UserPool', { UserPoolTags: { 'mfp:pool': 'operators' } });
  });

  it('serves the managed login to a public client with short tokens and a session of 8 hours', () => {
    template.hasResourceProperties('AWS::Cognito::UserPoolDomain', { Domain: 'mfp-dev-backoffice', ManagedLoginVersion: 2 });
    template.hasResourceProperties('AWS::Cognito::UserPoolClient', {
      GenerateSecret: false,
      ExplicitAuthFlows: Match.arrayWith(['ALLOW_USER_AUTH']),
      AllowedOAuthFlows: ['code'],
      AccessTokenValidity: 15,
      RefreshTokenValidity: 480,
      SupportedIdentityProviders: ['COGNITO'],
    });
    // One for the dashboard and one for each AI client: without it the managed login answers with an error page.
    template.resourceCountIs('AWS::Cognito::ManagedLoginBranding', 3);
  });

  it('RF-BKO-MCP-001 C04 has one app client for each registered AI client, only with the scope of the MCP server', () => {
    template.hasResourceProperties('AWS::Cognito::UserPoolResourceServer', { Identifier: 'https://admin.dev.my-family-pal.com/mcp', Scopes: [Match.objectLike({ ScopeName: 'use' })] });
    const clients = Object.values(template.findResources('AWS::Cognito::UserPoolClient')).map((c) => c['Properties']).filter((c) => c.ClientName.startsWith('mcp-'));
    expect(clients.map((c) => [c.ClientName, c.CallbackURLs])).toEqual([
      ['mcp-claude-code', ['http://localhost:8765/callback']],
      ['mcp-claude-ai', ['https://claude.ai/api/mcp/auth_callback']],
    ]);
    for (const client of clients) {
      expect(client).toMatchObject({ GenerateSecret: false, AllowedOAuthFlows: ['code'], AccessTokenValidity: 60, RefreshTokenValidity: 480, EnableTokenRevocation: true });
      expect(client.AllowedOAuthScopes).toHaveLength(1);
      expect(JSON.stringify(client.AllowedOAuthScopes)).toContain('/use');
    }
  });

  it('has the four roles and makes the first operator a platform administrator', () => {
    const groups = Object.values(template.findResources('AWS::Cognito::UserPoolGroup')).map((g) => g['Properties'].GroupName);
    expect(groups.sort()).toEqual(['catalog-curator', 'platform-admin', 'support', 'viewer']);
    template.hasResourceProperties('AWS::Cognito::UserPoolUserToGroupAttachment', { GroupName: 'platform-admin' });
  });

  it('creates no operator while the e-mail is not set', () => {
    poolOf('').resourceCountIs('AWS::Cognito::UserPoolUser', 0);
  });

  it('has its own host, pool and copy of the trail in prod', () => {
    expect(prod.backoffice).toMatchObject({ origin: 'https://admin.my-family-pal.com', cognitoPrefix: 'mfp-prod-backoffice' });
    expect(prod.backoffice?.mcpClients).toEqual(dev.backoffice?.mcpClients);
    expect(prod.backoffice?.auditArchiveAccount).toMatch(/^\d{12}$/);
  });
});
