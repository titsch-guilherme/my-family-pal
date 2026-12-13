import { createSesNotificationHandler } from '../adapters/inbound/sqs/ses-notification-handler.ts';
import { loadConfig } from './config.ts';
import { resolveSecrets } from './secrets.ts';
import { createContainer } from './container.ts';
import { workerFor } from './worker.ts';

// Lambda of the SES bounces and complaints: configuration set -> SNS -> SQS -> delete the entry.
const config = loadConfig(await resolveSecrets(process.env));
const container = await createContainer(config);

export const handler = createSesNotificationHandler(container.handlers.removeRejected, workerFor(config, 'notifications'));
