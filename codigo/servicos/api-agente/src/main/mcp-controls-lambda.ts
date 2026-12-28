// Asked by the MCP server of the members on every call, by its name and with IAM: no route leads here (ADR-0084).
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoControlsStore } from '../adapters/outbound/dynamodb/admin/dynamo-controls-store.ts';
import { createMcpControls, type McpControls } from '../application/mcp-controls.ts';

const { TABLE_NAME } = process.env;
if (!TABLE_NAME) throw new Error('TABLE_NAME is required by the MCP controls.');

const read = createMcpControls({ controls: new DynamoControlsStore(createDocumentClient(), TABLE_NAME), clock: { now: () => new Date() } });

export const handler = (event: { readonly familyId: string; readonly personId: string }): Promise<McpControls> => read(event);
