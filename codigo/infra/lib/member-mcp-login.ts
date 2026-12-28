// Login of the member MCP server in the families' pool (ADR-0084 item 4, DEC-947): the server is a resource of the pool, and
// one app client answers for every accepted AI client, which Cognito knows by the address of its metadata document (CIMD).
// These clients are not in `IdentityStack.clients`: the authorizers of `/api` and `/agent` never accept them (RN-IA-MCP-003).
import { CfnResource, Duration } from 'aws-cdk-lib';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';

const SCOPE_NAME = 'use';

/** Address of the server, which is also its identifier in the pool and the audience of its tokens. */
export const memberMcpUrl = (config: EnvConfig): string => `${config.domain.origin}/mcp`;
/** Public routes of the server: the origin of the environment sends both to the API. */
export const MEMBER_MCP_PATHS = ['/mcp', '/.well-known/oauth-protected-resource/mcp'] as const;
export const memberMcpScope = (config: EnvConfig): string => `${memberMcpUrl(config)}/${SCOPE_NAME}`;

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

    const members = userPool.addClient('mcp-members', {
      userPoolClientName: 'mcp-members',
      generateSecret: false,
      // No sign-in flow of the API: `custom: false` leaves only the renewal, where no flow at all would leave Cognito's default ones.
      authFlows: { custom: false },
      oAuth: {
        flows: { authorizationCodeGrant: true },
        // Only this scope: the token of an AI client reads no profile and changes nothing in the account.
        scopes: [cognito.OAuthScope.resourceServer(server, use)],
        // Cognito requires one; the accepted clients take theirs from their own document, and nothing answers a code here.
        callbackUrls: [memberMcpUrl(config)],
      },
      // DEC-948: who signs in with e-mail and password comes in with the Google of the same e-mail.
      supportedIdentityProviders: [cognito.UserPoolClientIdentityProvider.GOOGLE],
      accessTokenValidity: Duration.hours(1),
      idTokenValidity: Duration.hours(1),
      refreshTokenValidity: Duration.days(30),
      enableTokenRevocation: true,
      preventUserExistenceErrors: true,
    });
    members.node.addDependency(google);
    // Managed login answers with an error page for an app client that has no style.
    new cognito.CfnManagedLoginBranding(this, 'LoginStyle', { userPoolId: userPool.userPoolId, clientId: members.userPoolClientId, useCognitoProvidedValues: true });
    // No L1 construct in this version of the CDK.
    new CfnResource(this, 'AcceptedClients', {
      type: 'AWS::Cognito::CIMDPolicy',
      properties: { UserPoolId: userPool.userPoolId, ClientId: members.userPoolClientId, PolicyName: 'mcp-members', URLPatterns: Object.keys(memberMcp.clients) },
    });
  }
}
