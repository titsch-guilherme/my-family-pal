// Issuer of the tokens of the MCP server of the members (ADR-0084 §5): the only one that may sign with the key.
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoIdentityRepository } from '../adapters/outbound/dynamodb/dynamo-identity-repository.ts';
import { createKmsClient, createKmsTokenSigner } from '../adapters/outbound/kms/kms-token-key.ts';
import { createMcpTokenIssuer, type McpTokenRequest } from '../application/mcp-tokens.ts';
import { MCP_NOTICE_VERSION } from './config.ts';
import { mcpTokenPlace, requiredVariables } from './mcp-token-config.ts';

const { SERVICE_ENV, TABLE_NAME, MCP_TOKEN_KEY_ID } = requiredVariables('SERVICE_ENV', 'TABLE_NAME', 'MCP_TOKEN_KEY_ID');

const issue = createMcpTokenIssuer({
  repo: new DynamoIdentityRepository(createDocumentClient(), TABLE_NAME),
  clock: { now: () => new Date() },
  signer: createKmsTokenSigner(createKmsClient(), MCP_TOKEN_KEY_ID),
  place: mcpTokenPlace(SERVICE_ENV),
  noticeVersion: MCP_NOTICE_VERSION,
});

export const handler = (event: McpTokenRequest): Promise<{ readonly token: string }> => issue(event);
