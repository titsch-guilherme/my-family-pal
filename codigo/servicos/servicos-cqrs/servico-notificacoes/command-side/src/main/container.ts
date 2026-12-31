import { ulid, type IdempotencyStore, type LocalIdentity } from '@mfp/service-kit';
import { createFieldCipher } from '@mfp/service-kit/crypto';
import { createDocumentClient, type DocumentClientLike } from '@mfp/servico-notificacoes-shared/dynamodb';
import { DynamoAccountStore } from '../adapters/outbound/dynamodb/dynamo-account-store.ts';
import { DynamoIdempotencyStore } from '../adapters/outbound/dynamodb/dynamo-idempotency-store.ts';
import { DynamoReminderStore } from '../adapters/outbound/dynamodb/dynamo-reminder-store.ts';
import { createCommandHandlers, type CommandHandlers } from '../application/commands.ts';
import { createDelivery, type Deliver, type DeliveryDeps } from '../application/delivery.ts';
import { createIntake, type Intake, type IntakeDeps } from '../application/intake.ts';
import type { Clock, IdGenerator } from '../ports/clock.ts';
import type { Config } from './config.ts';

export interface Container {
  readonly config: Config;
  /** Identity outside the JWT authorizer: only the local composition (`local.ts`) sets it. */
  readonly localIdentity?: LocalIdentity;
  readonly idempotencyStore: IdempotencyStore;
  readonly handlers: CommandHandlers;
}

export interface Overrides {
  readonly localIdentity?: LocalIdentity;
  readonly client?: DocumentClientLike;
  readonly clock?: Clock;
  readonly ids?: IdGenerator;
}

const systemClock: Clock = { now: () => new Date() };

/** The table, by the adapters of DynamoDB; the local composition may give another client, in memory (ADR-0067). */
const storesOf = ({ store, tableName }: Config, client?: DocumentClientLike) => {
  if (!client && (store !== 'dynamodb' || !tableName)) throw new Error(`STORE=${store}: the AWS composition only uses DynamoDB; the table in memory comes from main/local.ts (ADR-0067)`);
  const table = tableName ?? 'memory';
  const documents = client ?? createDocumentClient();
  return { accounts: new DynamoAccountStore(documents, table), reminders: new DynamoReminderStore(documents, table), idempotencyStore: new DynamoIdempotencyStore(documents, table) };
};

/** Composition root of the commands. */
export const createContainer = (config: Config, overrides: Overrides = {}): Container => {
  const { idempotencyStore, ...stores } = storesOf(config, overrides.client);
  return {
    config,
    ...(overrides.localIdentity ? { localIdentity: overrides.localIdentity } : {}),
    idempotencyStore,
    handlers: createCommandHandlers({ ...stores, clock: overrides.clock ?? systemClock, ids: overrides.ids ?? { next: () => ulid() } }),
  };
};

const queueOf = async ({ deliveryQueueUrl }: Config) => {
  if (!deliveryQueueUrl) throw new Error('DELIVERY_QUEUE_URL is required.');
  const { SqsDeliveryQueue } = await import('../adapters/outbound/sqs/sqs-delivery-queue.ts');
  return new SqsDeliveryQueue(deliveryQueueUrl);
};

/** Composition root of the intake: it makes the schedules, and neither opens a title nor sends. */
export const composeIntake = async (config: Config, overrides: Partial<IntakeDeps> = {}): Promise<Intake> => {
  const stores = storesOf(config);
  let { schedules } = overrides;
  if (!schedules) {
    if (!config.scheduler) throw new Error('SCHEDULE_GROUP, SCHEDULE_ROLE_ARN and DELIVERY_QUEUE_ARN are required.');
    const { EventBridgeSchedules } = await import('../adapters/outbound/scheduler/eventbridge-schedules.ts');
    schedules = new EventBridgeSchedules(config.scheduler, await queueOf(config), systemClock);
  }
  return createIntake({ ...stores, clock: systemClock, ...overrides, schedules });
};

/** Composition root of the delivery: the only one with the key of the titles and access to FCM. */
export const composeDelivery = async (config: Config, measure: DeliveryDeps['measure'], overrides: Partial<DeliveryDeps> = {}): Promise<Deliver> => {
  let { push } = overrides;
  if (!push && config.fcm) {
    const { FcmPushSender } = await import('../adapters/outbound/push/fcm-push-sender.ts');
    const { googleAccess } = await import('../adapters/outbound/push/google-access.ts');
    push = new FcmPushSender(config.fcm.projectId, googleAccess(config.fcm.credentials));
  }
  return createDelivery({
    ...storesOf(config),
    cipher: overrides.cipher ?? (await createFieldCipher({ env: config.env, mode: 'kms', kmsKeyId: config.reminderKeyId })),
    queue: overrides.queue ?? (await queueOf(config)),
    clock: systemClock,
    measure,
    push,
  });
};
