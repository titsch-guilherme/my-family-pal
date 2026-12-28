// Login of the member MCP server in the families' pool (ADR-0084 item 4, DEC-947): the server is a resource of the pool, and
// one app client answers for every accepted AI client, which Cognito knows by the address of its metadata document (CIMD).
// These clients are not in `IdentityStack.clients`: the authorizers of `/api` and `/agent` never accept them (RN-IA-MCP-003).
import { CfnResource, Duration } from 'aws-cdk-lib';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';

const SCOPE_NAME = 'use';

/** Address of the server, which is also its identifier in the pool and the audience of its tokens. */
export const memberMcpUrl = (config: EnvConfig): string => `${config.domain.origin}/mcp`;
export const memberMcpScope = (config: EnvConfig): string => `${memberMcpUrl(config)}/${SCOPE_NAME}`;
/** Holds the id of the app client of the E2E; read by the pre token trigger. */
export const memberMcpTestClientParameter = (config: EnvConfig): string => `/mfp/${config.name}/auth/mcp-test-client-id`;

export interface MemberMcpLoginProps {
  readonly config: EnvConfig;
  readonly memberMcp: NonNullable<EnvConfig['auth']['memberMcp']>;
  readonly userPool: cognito.UserPool;
  readonly google: cognito.UserPoolIdentityProviderGoogle;
}

export class MemberMcpLogin extends Construct {
  constructor(scope: Construct, id: string, { config, memberMcp, userPool, google }: MemberMcpLoginProps) {
    super(scope, id);
    const use = new cognito.ResourceServerScope({ scopeName: SCOPE_NAME, scopeDescription: 'Use My Family Pal as the person who signs in' });
    // Cognito writes the audience only when the scope is of the resource asked for, so its identifier is the address.
    const server = userPool.addResourceServer('MemberMcp', { userPoolResourceServerName: 'mcp-members', identifier: memberMcpUrl(config), scopes: [use] });

    const client = (name: string, callbackUrls: readonly string[], provider: cognito.UserPoolClientIdentityProvider, authFlows: cognito.AuthFlow) => {
      const appClient = userPool.addClient(name, {
        userPoolClientName: name,
        generateSecret: false,
        authFlows,
        // Only this scope: the token of an AI client reads no profile and changes nothing in the account.
        oAuth: { flows: { authorizationCodeGrant: true }, scopes: [cognito.OAuthScope.resourceServer(server, use)], callbackUrls: [...callbackUrls] },
        supportedIdentityProviders: [provider],
        accessTokenValidity: Duration.hours(1),
        idTokenValidity: Duration.hours(1),
        refreshTokenValidity: Duration.days(30),
        enableTokenRevocation: true,
        preventUserExistenceErrors: true,
      });
      // Managed login answers with an error page for an app client that has no style.
      new cognito.CfnManagedLoginBranding(this, `${name}LoginStyle`, { userPoolId: userPool.userPoolId, clientId: appClient.userPoolClientId, useCognitoProvidedValues: true });
      return appClient;
    };

    // Google only (DEC-948), with no sign-in flow of the API (`custom: false` leaves only the renewal). The accepted clients
    // take their callbacks from their own document; this one is required by Cognito and nothing answers a code there.
    const members = client('mcp-members', [memberMcpUrl(config)], cognito.UserPoolClientIdentityProvider.GOOGLE, { custom: false });
    members.node.addDependency(google);
    // No L1 construct in this version of the CDK.
    new CfnResource(this, 'AcceptedClients', {
      type: 'AWS::Cognito::CIMDPolicy',
      properties: { UserPoolId: userPool.userPoolId, ClientId: members.userPoolClientId, PolicyName: 'mcp-members', URLPatterns: [...memberMcp.clientDocuments] },
    });

    // RF-IA-MCP-009: a client apart, with the password of a test account. `validate` keeps it out of prod.
    if (memberMcp.testClientCallbacks && config.name !== 'prod') {
      const test = client('mcp-e2e', memberMcp.testClientCallbacks, cognito.UserPoolClientIdentityProvider.COGNITO, { userSrp: true });
      new ssm.StringParameter(this, 'TestClientId', {
        parameterName: memberMcpTestClientParameter(config),
        description: 'App client of the E2E of the member MCP: only takes test accounts (RF-IA-MCP-009).',
        stringValue: test.userPoolClientId,
      });
    }
  }
}
