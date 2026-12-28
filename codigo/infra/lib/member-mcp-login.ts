// Login of the member MCP server in the families' pool (ADR-0084 item 4, DEC-947): the server is a resource of the pool, and
// one app client answers for every accepted AI client, which Cognito knows by the address of its metadata document (CIMD).
// These clients are not in `IdentityStack.clients`: the authorizers of `/api` and `/agent` never accept them (RN-IA-MCP-003).
import { CfnOutput, CfnResource, Duration } from 'aws-cdk-lib';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';

const SCOPE_NAME = 'use';

/** Address of the server, which is also its identifier in the pool and the audience of its tokens. */
export const memberMcpUrl = (config: EnvConfig): string => `${config.domain.origin}/mcp`;
/** Public routes of the server: the origin of the environment sends both to the API. */
export const MEMBER_MCP_PATHS = ['/mcp', '/.well-known/oauth-protected-resource/mcp'] as const;
export const memberMcpScope = (config: EnvConfig): string => `${memberMcpUrl(config)}/${SCOPE_NAME}`;
/** Folder of the documents this environment publishes for the clients that have none (DEC-2458). */
const DOCUMENTS = 'mcp-clients';

/** The documents, by their path in the site. The id of a client is the address of its own (CIMD). */
export const memberMcpDocuments = (config: EnvConfig): Readonly<Record<string, object>> =>
  Object.fromEntries(
    Object.entries(config.auth.memberMcp?.hostedClients ?? {}).map(([file, { name, callbacks }]) => {
      const path = `${DOCUMENTS}/${file}.json`;
      return [
        path,
        {
          client_id: `${config.domain.origin}/${path}`,
          client_name: name,
          redirect_uris: callbacks,
          grant_types: ['authorization_code', 'refresh_token'],
          response_types: ['code'],
          token_endpoint_auth_method: 'none',
        },
      ];
    }),
  );

/** Every accepted client, by the address of its document: the name the person reads, and the domain where its login goes back to. */
export const memberMcpClients = (config: EnvConfig): Readonly<Record<string, { readonly name: string; readonly site: string }>> => ({
  ...Object.fromEntries(Object.entries(config.auth.memberMcp?.clients ?? {}).map(([url, name]) => [url, { name, site: new URL(url).hostname }])),
  ...Object.fromEntries(Object.entries(config.auth.memberMcp?.hostedClients ?? {}).map(([file, { name, callbacks }]) => [`${config.domain.origin}/${DOCUMENTS}/${file}.json`, { name, site: new URL(callbacks[0] as string).hostname }])),
});

/** Holds the id of the app client of the E2E; read by the pre token trigger and by the server. */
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

    const client = (name: string, id: string, callbackUrls: readonly string[], provider: cognito.UserPoolClientIdentityProvider, authFlows: cognito.AuthFlow) => {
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
      new cognito.CfnManagedLoginBranding(this, id, { userPoolId: userPool.userPoolId, clientId: appClient.userPoolClientId, useCognitoProvidedValues: true });
      return appClient;
    };

    // Google only: who signs in with e-mail and password comes in with the Google of the same e-mail (DEC-948). No sign-in flow
    // of the API: `custom: false` leaves only the renewal, where no flow at all would leave Cognito's default ones. The accepted
    // clients take their callbacks from their own document; Cognito requires this one, and nothing answers a code there.
    const members = client('mcp-members', 'LoginStyle', [memberMcpUrl(config)], cognito.UserPoolClientIdentityProvider.GOOGLE, { custom: false });
    members.node.addDependency(google);
    // No L1 construct in this version of the CDK.
    new CfnResource(this, 'AcceptedClients', {
      type: 'AWS::Cognito::CIMDPolicy',
      properties: { UserPoolId: userPool.userPoolId, ClientId: members.userPoolClientId, PolicyName: 'mcp-members', URLPatterns: Object.keys(memberMcpClients(config)) },
    });

    // RF-IA-MCP-009: a client apart, with the password of a test account. `validate` keeps it out of prod; this is the second lock.
    if (memberMcp.testClientCallbacks && config.name !== 'prod') {
      const test = client('mcp-e2e', 'TestLoginStyle', memberMcp.testClientCallbacks, cognito.UserPoolClientIdentityProvider.COGNITO, { userSrp: true });
      new ssm.StringParameter(this, 'TestClientId', {
        parameterName: memberMcpTestClientParameter(config),
        description: 'App client of the E2E of the member MCP: only takes test accounts (RF-IA-MCP-009).',
        stringValue: test.userPoolClientId,
      });
      // In the log of the deploy, for who runs the E2E without access to the account. It is not a secret.
      new CfnOutput(this, 'McpTestClientId', { value: test.userPoolClientId });
    }
  }
}
