import { dataExportLambda } from '@mfp/service-kit/data-export/aws';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoActionLog } from '../adapters/outbound/dynamodb/dynamo-action-log.ts';
import { DynamoConversationRepository } from '../adapters/outbound/dynamodb/dynamo-conversation-repository.ts';
import { createPersonalData } from '../application/personal-data.ts';

// Part of the assistant in the copy of the data a person asked for: SQS (rule `mfp.family.UserDataExportRequested.*`) -> bucket
// of the exports (RF-BKO-ACAO-007). Its role only reads the table; what the person
// sent to the team is a copy of a conversation that is already there.
export const handler = await dataExportLambda('agent', 'api-agente', ({ TABLE_NAME, SHARED_TABLE_NAME }) => {
  if (!TABLE_NAME || !SHARED_TABLE_NAME) throw new Error('TABLE_NAME and SHARED_TABLE_NAME are required by the data export.');
  const client = createDocumentClient();
  return createPersonalData(new DynamoConversationRepository(client, TABLE_NAME, SHARED_TABLE_NAME), new DynamoActionLog(client, TABLE_NAME));
});
