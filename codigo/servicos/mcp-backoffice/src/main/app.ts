import { createServiceApp, type ServiceApp } from '@mfp/service-kit';
import { createBackofficeMcp } from '../adapters/inbound/http/mcp-server.ts';
import { registerMcpRoutes } from '../adapters/inbound/http/routes.ts';
import { CognitoOperatorAuthenticator } from '../adapters/outbound/auth/cognito-operator-authenticator.ts';
import { ApiOperatorPasskeys } from '../adapters/outbound/http/api-operator-passkeys.ts';
import { ManagementApiClient } from '../adapters/outbound/http/management-api-client.ts';
import { createCallTool } from '../application/call-tool.ts';
import { createListTools } from '../application/list-tools.ts';
import { CallBudget } from '../domain/call-budget.ts';
import type { AdminContract } from '../domain/contract.ts';
import { toolsFrom } from '../domain/tool.ts';
import { CONTRACTS } from '../generated/contracts.ts';
import type { ManagementApi } from '../ports/management-api.ts';
import type { OperatorAuthenticator } from '../ports/operator-authenticator.ts';
import type { OperatorPasskeys } from '../ports/operator-passkeys.ts';
import type { Config } from './config.ts';

const SERVICE_NAME = 'mcp-backoffice';
/**
 * Scope of the operators' pool that a token for this server carries. Cognito writes the audience in the token only when the
 * scope belongs to the resource the client asked for, so the resource server is named by the address (DEC-1463).
 */
export const mcpScope = (resourceUrl: string): string => `${resourceUrl}/use`;
const CALLS_PER_SECOND = 20;
/** A catalog batch may come in the call itself; a Lambda does not take more than 6 MB. */
const BODY_LIMIT = 5 * 1024 * 1024;

export interface AppParts {
  /** Operations some service already has (`family/AdminGetUser`); all of them by default. */
  readonly operations?: readonly string[];
  readonly authenticator?: OperatorAuthenticator;
  readonly api?: ManagementApi;
  readonly passkeys?: OperatorPasskeys;
  readonly now?: () => number;
  readonly logStream?: { write(message: string): void };
}

export const buildApp = (config: Config, parts: AppParts = {}): ServiceApp => {
  const { operations, api = new ManagementApiClient(config.apiBaseUrl) } = parts;
  const app = createServiceApp({
    service: SERVICE_NAME,
    side: 'agent',
    env: config.env,
    version: config.version,
    bodyLimit: BODY_LIMIT,
    // The operators' pool has its own claims, and the 401 has to say where to sign in.
    authentication: 'own',
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
    ...(parts.logStream ? { logStream: parts.logStream } : {}),
  });
  const { userPoolId, clientIds, resourceUrl } = config;
  const scope = mcpScope(resourceUrl);
  const tools = toolsFrom(CONTRACTS as readonly AdminContract[], operations ? (id) => operations.includes(id) : undefined);
  const callTool = createCallTool({
    api,
    passkeys: parts.passkeys ?? new ApiOperatorPasskeys(api),
    budget: new CallBudget(CALLS_PER_SECOND),
    approvalUrl: (confirmationId) => new URL(`/approve/${encodeURIComponent(confirmationId)}`, config.dashboardUrl).href,
    now: parts.now,
  });
  const mcp = createBackofficeMcp({
    version: config.version,
    tools,
    listTools: createListTools(tools, callTool),
    callTool,
    // The message may carry what the client sent.
    onerror: (error) => app.log.warn({ operation: 'mcp', error_type: error.name }, 'mcp request refused'),
  });
  registerMcpRoutes(app, {
    resource: { url: resourceUrl, issuer: `https://cognito-idp.${userPoolId.split('_')[0]}.amazonaws.com/${userPoolId}`, scope },
    authenticator: parts.authenticator ?? new CognitoOperatorAuthenticator({ userPoolId, clientIds, resource: resourceUrl, scope }),
    mcp,
  });
  return app;
};
