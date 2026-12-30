// Login of the member MCP server in the families' pool (ADR-0084, ADR-0093): the server is a resource of the pool, and any AI
// client registers itself (DCR, RFC 7591). Cognito asks for PKCE of a client with no secret, and not of one that registered
// with a secret. None of them is in `IdentityStack.clients`: the authorizers of `/api` and `/agent` never accept them, and the
// trigger of the tokens takes every client that is not an app for one of these.
import { CfnOutput, Duration } from 'aws-cdk-lib';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as wafv2 from 'aws-cdk-lib/aws-wafv2';
import { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';

const SCOPE_NAME = 'use';

/** Address of the server, which is also its identifier in the pool and the audience of its tokens. */
export const memberMcpUrl = (config: EnvConfig): string => `${config.domain.origin}/mcp`;
/** Public routes of the server: the origin of the environment sends both to the API. */
export const MEMBER_MCP_PATHS = ['/mcp', '/.well-known/oauth-protected-resource/mcp'] as const;
export const memberMcpScope = (config: EnvConfig): string => `${memberMcpUrl(config)}/${SCOPE_NAME}`;
/** Holds the ids of the clients of the apps, separated by commas; read by the pre token trigger. */
export const appClientsParameter = (config: EnvConfig): string => `/mfp/${config.name}/auth/app-client-ids`;
/** Holds the id of the app client of the E2E; read by the pre token trigger and by the server. */
export const memberMcpTestClientParameter = (config: EnvConfig): string => `/mfp/${config.name}/auth/mcp-test-client-id`;

export interface MemberMcpLoginProps {
  readonly config: EnvConfig;
  readonly memberMcp: NonNullable<EnvConfig['auth']['memberMcp']>;
  readonly userPool: cognito.UserPool;
  /** The clients of the apps, the only ones whose tokens say something of the person. */
  readonly apps: readonly cognito.UserPoolClient[];
}

export class MemberMcpLogin extends Construct {
  constructor(scope: Construct, id: string, { config, memberMcp, userPool, apps }: MemberMcpLoginProps) {
    super(scope, id);
    const use = new cognito.ResourceServerScope({ scopeName: SCOPE_NAME, scopeDescription: 'Use My Family Pal as the person who signs in' });
    // Cognito writes the audience only when the scope is of the resource asked for, so its identifier is the address.
    const server = userPool.addResourceServer('MemberMcp', { userPoolResourceServerName: 'mcp-members', identifier: memberMcpUrl(config), scopes: [use] });

    // By name in the trigger, which the pool these clients are of points to.
    new ssm.StringParameter(this, 'AppClients', {
      parameterName: appClientsParameter(config),
      description: 'App clients of the apps: a token of any other client of the pool has no personal data (RN-IA-MCP-003).',
      stringValue: apps.map(({ userPoolClientId }) => userPoolClientId).join(','),
    });

    // Not in the L2 construct of this version of the CDK. Cognito replaces the whole configuration by this one.
    (userPool.node.defaultChild as cognito.CfnUserPool).addPropertyOverride('DcrConfiguration', {
      EnableStatus: 'Enabled',
      OpenDcrEnabled: true,
      // Never `client_credentials`: every token is of a person who signed in. `code` is how Cognito names it here, as in an
      // app client; only the client says `authorization_code` when it registers itself.
      OpenDcrGrantTypes: ['code'],
      AllowedScopes: [memberMcpScope(config)],
    });

    if (memberMcp.registrationsPerAddress) this.limitRegistrations(config, userPool, memberMcp.registrationsPerAddress);

    // RF-IA-MCP-009: a client apart, with the password of a test account. `validate` keeps it out of prod; this is the second lock.
    if (memberMcp.testClientCallbacks && config.name !== 'prod') {
      const test = userPool.addClient('mcp-e2e', {
        userPoolClientName: 'mcp-e2e',
        generateSecret: false,
        authFlows: { userSrp: true },
        oAuth: { flows: { authorizationCodeGrant: true }, scopes: [cognito.OAuthScope.resourceServer(server, use)], callbackUrls: [...memberMcp.testClientCallbacks] },
        supportedIdentityProviders: [cognito.UserPoolClientIdentityProvider.COGNITO],
        accessTokenValidity: Duration.hours(1),
        idTokenValidity: Duration.hours(1),
        refreshTokenValidity: Duration.days(30),
        enableTokenRevocation: true,
        preventUserExistenceErrors: true,
      });
      // Managed login answers with an error page for an app client that has no style. The ones that register themselves have the default one.
      new cognito.CfnManagedLoginBranding(this, 'TestLoginStyle', { userPoolId: userPool.userPoolId, clientId: test.userPoolClientId, useCognitoProvidedValues: true });
      new ssm.StringParameter(this, 'TestClientId', {
        parameterName: memberMcpTestClientParameter(config),
        description: 'App client of the E2E of the member MCP: only takes test accounts (RF-IA-MCP-009).',
        stringValue: test.userPoolClientId,
      });
      // In the log of the deploy, for who runs the E2E without access to the account. It is not a secret.
      new CfnOutput(this, 'McpTestClientId', { value: test.userPoolClientId });
    }
  }

  /** The registration is open to the internet, and the pool takes 10,000 clients (ADR-0093). The rest of the login has no limit here. */
  private limitRegistrations(config: EnvConfig, userPool: cognito.UserPool, limit: number): void {
    const visibility = (metricName: string): wafv2.CfnWebACL.VisibilityConfigProperty => ({ cloudWatchMetricsEnabled: true, metricName, sampledRequestsEnabled: false });
    const acl = new wafv2.CfnWebACL(this, 'LoginAcl', {
      name: `mfp-${config.name}-login`,
      description: 'Limits the registration of AI clients in the pool of the families.',
      scope: 'REGIONAL',
      defaultAction: { allow: {} },
      visibilityConfig: visibility(`mfp-${config.name}-login`),
      customResponseBodies: { busy: { contentType: 'APPLICATION_JSON', content: '{"error":"temporarily_unavailable"}' } },
      rules: [
        {
          name: 'registrations-per-address',
          priority: 0,
          // As Cognito answers when it is the one that limits: the clients know they may try later.
          action: { block: { customResponse: { responseCode: 429, customResponseBodyKey: 'busy' } } },
          visibilityConfig: visibility(`mfp-${config.name}-login-registrations`),
          statement: {
            rateBasedStatement: {
              limit,
              evaluationWindowSec: 600,
              aggregateKeyType: 'IP',
              scopeDownStatement: {
                byteMatchStatement: {
                  fieldToMatch: { uriPath: {} },
                  positionalConstraint: 'STARTS_WITH',
                  searchString: '/oauth2/register',
                  textTransformations: ['URL_DECODE', 'NORMALIZE_PATH', 'LOWERCASE'].map((type, priority) => ({ type, priority })),
                },
              },
            },
          },
        },
      ],
    });
    new wafv2.CfnWebACLAssociation(this, 'LoginAclAssociation', { resourceArn: userPool.userPoolArn, webAclArn: acl.attrArn });
  }
}
