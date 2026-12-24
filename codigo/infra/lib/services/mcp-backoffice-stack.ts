// `mfp-<env>-mcp-backoffice`: the MCP server of the backoffice (ADR-0062), on two routes of the management API. It checks the
// token itself, because the 401 has to say where to sign in, and calls the API with the token of the operator: it has no
// access of its own to tables, to the pool or to the bus.
import { Stack, type StackProps } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { mcpUrl } from '../backoffice-identity-stack.ts';
import { mcpBackofficeDist } from '../paths.ts';
import { pseudonymSecretAccess, serviceFunctions } from './cqrs-service.ts';
import type { ManagementAccess } from './management-access.ts';

export interface McpBackofficeStackProps extends StackProps {
  readonly management: ManagementAccess;
  readonly version: string;
}

/** API Gateway gives up after 30 seconds; the server answers before that, with an error the AI client understands. */
const TIMEOUT_SECONDS = 29;

export class McpBackofficeStack extends Stack {
  constructor(scope: Construct, id: string, config: EnvConfig, backoffice: NonNullable<EnvConfig['backoffice']>, props: McpBackofficeStackProps) {
    super(scope, id, props);
    const { api, key, userPool, mcpClients } = props.management;
    const pseudonym = pseudonymSecretAccess(this, config, key);
    const fn = serviceFunctions(this, `mfp-${config.name}-mcp-backoffice`, config, {
      SERVICE_ENV: config.name,
      SERVICE_VERSION: props.version,
      NODE_OPTIONS: '--enable-source-maps',
      ...pseudonym.variables,
    });
    const server = fn(
      'Server',
      mcpBackofficeDist(),
      'index.handler',
      {
        RESOURCE_URL: mcpUrl(backoffice),
        DASHBOARD_URL: backoffice.origin,
        API_BASE_URL: api.apiEndpoint,
        USER_POOL_ID: userPool.userPoolId,
        MCP_CLIENT_IDS: Object.values(mcpClients).map((client) => client.userPoolClientId).join(','),
      },
      TIMEOUT_SECONDS,
    );
    pseudonym.grantRead(server);

    const integration = new HttpLambdaIntegration('ServerIntegration', server);
    // Created here and not by `api.addRoutes`, which would put them in the stack of the API and close a cycle.
    const route = (name: string, method: apigw.HttpMethod, path: string) =>
      new apigw.HttpRoute(this, name, { httpApi: api, routeKey: apigw.HttpRouteKey.with(path, method), integration });
    // GET and DELETE too: the server answers them with the 405 of the protocol.
    route('Mcp', apigw.HttpMethod.ANY, '/mcp');
    route('Metadata', apigw.HttpMethod.GET, '/.well-known/oauth-protected-resource/mcp');
  }
}
