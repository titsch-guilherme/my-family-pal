// Asked by the MCP server of the members, by its name and with IAM: no route leads here (ADR-0084 §3).
import { ulid } from '@mfp/service-kit';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoIdentityRepository } from '../adapters/outbound/dynamodb/dynamo-identity-repository.ts';
import { DynamoMcpUses } from '../adapters/outbound/dynamodb/dynamo-mcp-uses.ts';
import { createMcpGate } from '../application/mcp-gate.ts';
import type { McpLogin } from '../application/mcp-admission.ts';
import type { McpAdmission } from '../domain/mcp-connections.ts';
import { MCP_NOTICE_VERSION } from './config.ts';
import { systemEnvelope } from './system-envelope.ts';

const { TABLE_NAME, READ_TABLE_NAME } = process.env;
if (!TABLE_NAME || !READ_TABLE_NAME) throw new Error('TABLE_NAME and READ_TABLE_NAME are required.');

const client = createDocumentClient();
const admit = createMcpGate({
  repo: new DynamoIdentityRepository(client, TABLE_NAME),
  clock: { now: () => new Date() },
  ids: { next: () => ulid() },
  uses: new DynamoMcpUses(client, READ_TABLE_NAME),
  noticeVersion: MCP_NOTICE_VERSION,
  envelope: (operation, subject) => systemEnvelope(operation, subject, 'system-mcp-gate'),
  onUseLost: (error) => console.error(JSON.stringify({ level: 'error', msg: 'last use of an MCP client not recorded', error_type: (error as Error | undefined)?.name })),
});

export const handler = (event: McpLogin): Promise<McpAdmission> => admit(event);
