import type { Fetch } from '@mfp/api-agente/tools';
import { createServiceApp, ulid, type ServiceApp } from '@mfp/service-kit';
import { createMembersMcp } from '../adapters/inbound/http/mcp-server.ts';
import { registerMcpRoutes } from '../adapters/inbound/http/routes.ts';
import { createAssistantToolbox } from '../adapters/outbound/assistant/assistant-toolbox.ts';
import { CognitoMemberAuthenticator } from '../adapters/outbound/auth/cognito-member-authenticator.ts';
import { createCallTool } from '../application/call-tool.ts';
import { createListTools } from '../application/list-tools.ts';
import type { ActionRecords } from '../ports/action-records.ts';
import type { AssistantControlsReader } from '../ports/assistant-controls.ts';
import type { MemberAccess } from '../ports/member-access.ts';
import type { MemberAuthenticator } from '../ports/member-authenticator.ts';
import type { MemberStore } from '../ports/member-store.ts';
import type { ServiceTokens } from '../ports/service-tokens.ts';
import type { Config } from './config.ts';

const SERVICE_NAME = 'mcp-membros';

/**
 * Scope of the families' pool that a token for this server carries. Cognito writes the audience only when the scope is of
 * the resource the client asked for, so the resource is named by the address (DEC-1463).
 */
export const mcpScope = (resourceUrl: string): string => `${resourceUrl}/use`;

/** What has no default: without the real one, there is no server (ADR-0067). */
export interface AppParts {
  readonly access: MemberAccess;
  readonly controls: AssistantControlsReader;
  readonly tokens: ServiceTokens;
  readonly store: MemberStore;
  readonly records: ActionRecords;
  readonly authenticator?: MemberAuthenticator;
  readonly fetcher?: Fetch;
  readonly now?: () => Date;
  readonly logStream?: { write(message: string): void };
}

export const buildApp = (config: Config, parts: AppParts): ServiceApp => {
  const { access, controls, tokens, store, records, fetcher, now = () => new Date() } = parts;
  const app = createServiceApp({
    service: SERVICE_NAME,
    side: 'agent',
    env: config.env,
    version: config.version,
    // The families' pool gives these clients a token of their own, and the 401 has to say where to sign in.
    authentication: 'own',
    ...(config.logLevel ? { logLevel: config.logLevel } : {}),
    ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
    ...(parts.logStream ? { logStream: parts.logStream } : {}),
  });
  const { userPoolId, clients, testClientId, resourceUrl } = config;
  const scope = mcpScope(resourceUrl);
  const toolbox = createAssistantToolbox({ apiBaseUrl: config.apiBaseUrl, fetcher, now });
  const deps = { access, controls, tokens, toolbox, store, records, now, newId: () => ulid(), appOrigin: new URL(resourceUrl).origin };
  const mcp = createMembersMcp({
    version: config.version,
    tools: toolbox.tools,
    listTools: createListTools(deps),
    callTool: createCallTool(deps),
    // The message may carry what the client sent.
    onerror: (error) => app.log.warn({ operation: 'mcp', error_type: error.name }, 'mcp request refused'),
  });
  registerMcpRoutes(app, {
    resource: { url: resourceUrl, issuer: `https://cognito-idp.${userPoolId.split('_')[0]}.amazonaws.com/${userPoolId}`, scope },
    authenticator: parts.authenticator ?? new CognitoMemberAuthenticator({ userPoolId, clients, testClientId, resource: resourceUrl, scope }),
    mcp,
  });
  return app;
};
