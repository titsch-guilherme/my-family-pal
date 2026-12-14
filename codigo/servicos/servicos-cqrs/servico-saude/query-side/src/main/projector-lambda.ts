import { createWorker } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createProjectorHandler } from '../adapters/inbound/sqs/projector-handler.ts';
import { SERVICE_NAME } from '../service-info.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';

// Projector Lambda entry point (SQS -> `-read` table). Its own IAM role: read/write on `-read`, read on `-write`.
// JSON logs and EMF metrics of the service kit (padroes-obrigatorios §1 and §6): no payload, no exception message.
const config = loadConfig(await resolveSecretVariables(process.env));
const container = await createContainer(config);
const worker = createWorker({
  service: `${SERVICE_NAME}-projector`,
  metricsService: SERVICE_NAME,
  side: 'query',
  env: config.env,
  version: config.version,
  ...(config.logLevel ? { logLevel: config.logLevel } : {}),
  ...(config.pseudonymSecret ? { pseudonymSecret: config.pseudonymSecret } : {}),
});

export const handler = createProjectorHandler(container.project, worker);
