import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { createDeliveryConsumer, measureOf, workerOf } from '../adapters/inbound/sqs/consumers.ts';
import { loadConfig } from './config.ts';
import { composeDelivery } from './container.ts';

// Lambda of the reminders whose time came (SQS): checks them again and sends them through FCM (ADR-0089).
const config = loadConfig(await resolveSecretVariables(process.env));
const worker = workerOf('delivery', config);

export const handler = createDeliveryConsumer(await composeDelivery(config, measureOf(worker)), worker);
