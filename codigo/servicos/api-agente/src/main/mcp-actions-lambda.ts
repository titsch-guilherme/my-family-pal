import { createWorker } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createMcpActionsHandler } from '../adapters/inbound/sqs/mcp-actions-handler.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoActionLog } from '../adapters/outbound/dynamodb/dynamo-action-log.ts';
import { createMcpActionRecorder } from '../application/record-mcp-action.ts';

// Lambda of the actions of the MCP server of the members: SQS (rule `mfp.mcp.MemberActionRecorded.*`) -> table of the assistant.
const vars = await resolveSecretVariables(process.env);
if (!vars.TABLE_NAME) throw new Error('TABLE_NAME is required by the MCP actions.');
const env = vars.SERVICE_ENV ?? 'local';
if (env === 'prod' && !vars.PSEUDONYM_SECRET) throw new Error('PSEUDONYM_SECRET is required in prod.');

const worker = createWorker({
  service: 'api-agente-mcp-actions',
  metricsService: 'api-agente',
  side: 'command',
  env,
  version: vars.SERVICE_VERSION ?? 'dev',
  ...(vars.LOG_LEVEL ? { logLevel: vars.LOG_LEVEL } : {}),
  ...(vars.PSEUDONYM_SECRET ? { pseudonymSecret: vars.PSEUDONYM_SECRET } : {}),
});

export const handler = createMcpActionsHandler(createMcpActionRecorder(new DynamoActionLog(createDocumentClient(), vars.TABLE_NAME)), worker);
