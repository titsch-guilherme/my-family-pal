import { createProjectorHandler } from '../adapters/inbound/sqs/projector-handler.ts';
import { SERVICE_NAME } from '../service-info.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';

// Entrada Lambda do projetor (SQS -> tabela `-read`). Role IAM própria: só leitura/escrita na `-read`.
const config = loadConfig(process.env);
const container = await createContainer(config);

export const handler = createProjectorHandler(container.handlers.projectItemCreated, (messageId, error) => {
  // Sem payload nem mensagem da exceção (podem conter dados do usuário): só ids técnicos e o tipo do erro.
  console.error(
    JSON.stringify({
      level: 'ERROR',
      timestamp: new Date().toISOString(),
      service: `${SERVICE_NAME}-projector`,
      side: 'query',
      env: config.env,
      version: config.version,
      message: 'projection failed',
      message_id: messageId,
      outcome: 'error',
      error_code: error instanceof Error ? error.name : 'unknown',
    }),
  );
});
