import type { SqsEventLike } from '@mfp/service-kit';
import { assertLocalEnv, createLocalFieldCipher } from '@mfp/service-kit/local';
import { createDocumentClient } from '@mfp/servico-notificacoes-shared/dynamodb';
import { createDeliveryConsumer, measureOf, workerOf } from '../adapters/inbound/sqs/consumers.ts';
import { LocalSchedules } from '../adapters/outbound/dynamodb/local-schedules.ts';
import { logPushSender } from '../adapters/outbound/memory/log-push-sender.ts';
import { SqsDeliveryQueue } from '../adapters/outbound/sqs/sqs-delivery-queue.ts';
import { loadConfig } from './config.ts';
import { composeDelivery } from './container.ts';

// The reminders in the local environment: the same handler, with the local key, and the notification goes to the log.
// Called with no messages, it does what the EventBridge Scheduler does in AWS.
const config = loadConfig(process.env);
assertLocalEnv(config.env);
const worker = workerOf('delivery', config);
const queue = new SqsDeliveryQueue(config.deliveryQueueUrl as string);
const schedules = new LocalSchedules(createDocumentClient(), config.tableName as string);
const consume = createDeliveryConsumer(
  await composeDelivery(config, measureOf(worker), { push: logPushSender, queue, cipher: createLocalFieldCipher(process.env.REMINDER_LOCAL_KEY as string) }),
  worker,
);

export const handler = async (event: SqsEventLike | { readonly Records?: undefined }) => (event.Records ? consume(event) : schedules.sweep(queue, new Date()));
