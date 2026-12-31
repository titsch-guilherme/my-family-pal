import { dataExportLambda } from '@mfp/service-kit/data-export/aws';
import { createDocumentClient } from '@mfp/servico-notificacoes-shared/dynamodb';
import { DynamoAccountStore } from '../adapters/outbound/dynamodb/dynamo-account-store.ts';
import { exportNotifications } from '../application/data-export.ts';
import { SERVICE_NAME } from '../service-info.ts';

// SQS (rule `mfp.family.UserDataExportRequested.*`) -> bucket of the exports (RF-BKO-ACAO-007). Its role only reads the table.
export const handler = await dataExportLambda('notifications', SERVICE_NAME, ({ TABLE_NAME }) => {
  if (!TABLE_NAME) throw new Error('TABLE_NAME is required by the data export.');
  return exportNotifications(new DynamoAccountStore(createDocumentClient(), TABLE_NAME));
});
