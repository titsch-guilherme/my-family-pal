import { ulid } from '@mfp/service-kit';
import { createFieldCipher } from '@mfp/service-kit/crypto';
import { createReminders, type ReminderDeps, type Reminders } from '../application/reminders.ts';
import type { Config } from './config.ts';

/**
 * Composition root of the reminders function, with a key and a queue the commands do not have (ADR-0089). As in
 * `container.ts`, only DynamoDB adapters; the local composition gives the key of the local environment.
 */
export const composeReminders = async (config: Config, overrides: Partial<ReminderDeps> = {}): Promise<Reminders> => {
  const { tableName, readTableName, reminderQueueUrl } = config;
  if (config.store !== 'dynamodb' || !tableName || !readTableName || !reminderQueueUrl) throw new Error('The reminders need STORE=dynamodb, TABLE_NAME and REMINDER_QUEUE_URL.');
  const { createDocumentClient } = await import('@mfp/servico-tarefas-e-calendario-shared/dynamodb');
  const { DynamoTaskRepository, DynamoMemberDirectory } = await import('../adapters/outbound/dynamodb/dynamo-task-repository.ts');
  const { DynamoReminderPlans } = await import('../adapters/outbound/dynamodb/dynamo-reminder-plans.ts');
  const { SqsPlanRequests } = await import('../adapters/outbound/sqs/sqs-plan-requests.ts');
  const client = createDocumentClient();
  return createReminders({
    repo: new DynamoTaskRepository(client, tableName),
    directory: new DynamoMemberDirectory(client, readTableName),
    plans: new DynamoReminderPlans(client, tableName),
    cipher: overrides.cipher ?? (await createFieldCipher({ env: config.env, mode: 'kms', kmsKeyId: config.reminderKeyId })),
    clock: { now: () => new Date() },
    ids: { next: () => ulid() },
    requests: new SqsPlanRequests(reminderQueueUrl),
    ...overrides,
  });
};
