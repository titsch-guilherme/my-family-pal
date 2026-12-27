import { createWorker } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createAccountErasureHandler } from '../adapters/inbound/sqs/account-erasure-handler.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoControlsStore } from '../adapters/outbound/dynamodb/admin/dynamo-controls-store.ts';
import { DynamoConversationRepository } from '../adapters/outbound/dynamodb/dynamo-conversation-repository.ts';
import { DynamoUsageRepository } from '../adapters/outbound/dynamodb/dynamo-usage-repository.ts';
import { createAccountErasure } from '../application/erase-account.ts';

// Lambda of the account erasure: SQS (rule `mfp.family.UserAccountDeleted.*`) -> tables of the assistant.
const vars = await resolveSecretVariables(process.env);
if (!vars.TABLE_NAME || !vars.SHARED_TABLE_NAME) throw new Error('TABLE_NAME and SHARED_TABLE_NAME are required by the account erasure.');
const env = vars.SERVICE_ENV ?? 'local';
if (env === 'prod' && !vars.PSEUDONYM_SECRET) throw new Error('PSEUDONYM_SECRET is required in prod.');

const worker = createWorker({
  service: 'api-agente-account-erasure',
  metricsService: 'api-agente',
  side: 'command',
  env,
  version: vars.SERVICE_VERSION ?? 'dev',
  ...(vars.LOG_LEVEL ? { logLevel: vars.LOG_LEVEL } : {}),
  ...(vars.PSEUDONYM_SECRET ? { pseudonymSecret: vars.PSEUDONYM_SECRET } : {}),
});

const client = createDocumentClient();
export const handler = createAccountErasureHandler(createAccountErasure(new DynamoConversationRepository(client, vars.TABLE_NAME, vars.SHARED_TABLE_NAME), new DynamoUsageRepository(client, vars.TABLE_NAME), new DynamoControlsStore(client, vars.TABLE_NAME)), worker);
