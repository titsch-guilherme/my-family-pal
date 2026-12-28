// Authorizer of the API that only the MCP server of the members calls: that API has the routes of the services, and takes no
// token of the user pool, as `/api` takes none of these (RN-IA-MCP-003).
import { createAuthorizerHandler } from '../adapters/inbound/authorizer/api-gateway-authorizer.ts';
import { createKmsClient, createKmsTokenVerifier } from '../adapters/outbound/kms/kms-token-key.ts';
import { createMcpAuthorizer } from '../application/mcp-tokens.ts';
import { mcpTokenPlace, requiredVariables } from './mcp-token-config.ts';

const { SERVICE_ENV, MCP_TOKEN_KEY_ID } = requiredVariables('SERVICE_ENV', 'MCP_TOKEN_KEY_ID');

export const handler = createAuthorizerHandler(
  createMcpAuthorizer({ clock: { now: () => new Date() }, verifier: createKmsTokenVerifier(createKmsClient(), MCP_TOKEN_KEY_ID), place: mcpTokenPlace(SERVICE_ENV) }),
);
