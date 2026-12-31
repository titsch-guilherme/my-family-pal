import { DeleteCommand, GetCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import type { IdempotencyRecord } from '@mfp/service-kit';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import { choicesKey, DEFAULT_CHOICES, DEVICE_PREFIX, deviceKey, ownerKey, userKey, type Key, type ReminderChoices } from '@mfp/servico-notificacoes-shared';
import { readAll, type DocumentClientLike } from '@mfp/servico-notificacoes-shared/dynamodb';
import type { Device } from '../../../domain/reminder.ts';
import { ConcurrentUpdateError, type Account, type AccountStore, type Registration } from '../../../ports/account-store.ts';
import { toCloudEvent, toOutboxItem } from '../outbox/cloud-event.ts';
import { idempotencyItem } from './dynamo-idempotency-store.ts';

type StoredChoices = Key & ReminderChoices & { readonly version: number };

const failedCondition = (error: unknown): boolean => error instanceof Error && error.name === 'ConditionalCheckFailedException';

export class DynamoAccountStore implements AccountStore {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  async account(userId: string): Promise<Account> {
    const items = await readAll<Key>(this.#client, this.#table, userKey(userId));
    const stored = items.find((item) => item.SK === choicesKey(userId).SK) as StoredChoices | undefined;
    const { chores, events, hideDetails } = stored ?? DEFAULT_CHOICES;
    const devices = items.filter((item) => item.SK.startsWith(DEVICE_PREFIX)) as unknown as ReadonlyArray<Device>;
    return {
      choices: { chores, events, hideDetails },
      version: stored?.version ?? 0,
      devices: devices.map(({ deviceId, platform, pushToken, locale, registeredAt }) => ({ deviceId, platform, pushToken, locale, registeredAt })),
    };
  }

  async ownerOf(deviceId: string): Promise<string | undefined> {
    const { Item } = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: ownerKey(deviceId), ConsistentRead: true }))) as { Item?: { userId: string } };
    return Item?.userId;
  }

  async saveChoices({ userId, choices, version, idempotency }: Parameters<AccountStore['saveChoices']>[0]): Promise<void> {
    await this.#transact(idempotency, [
      {
        Put: {
          TableName: this.#table,
          Item: { ...choicesKey(userId), entity: 'Choices', ...choices, version: version + 1 },
          ...(version === 0 ? { ConditionExpression: 'attribute_not_exists(PK)' } : { ConditionExpression: 'version = :v', ExpressionAttributeValues: { ':v': version } }),
        },
      },
    ]);
  }

  async register({ userId, device, previousOwner, leaving, event, meta, idempotency }: Registration): Promise<void> {
    const gone = (key: Key) => ({ Delete: { TableName: this.#table, Key: key } });
    await this.#transact(idempotency, [
      {
        Put: {
          TableName: this.#table,
          Item: { ...ownerKey(device.deviceId), entity: 'DeviceOwner', userId },
          ...(previousOwner === undefined ? { ConditionExpression: 'attribute_not_exists(PK)' } : { ConditionExpression: 'userId = :u', ExpressionAttributeValues: { ':u': previousOwner } }),
        },
      },
      { Put: { TableName: this.#table, Item: { ...deviceKey(userId, device.deviceId), entity: 'Device', ...device } } },
      ...(previousOwner !== undefined && previousOwner !== userId ? [gone(deviceKey(previousOwner, device.deviceId))] : []),
      ...leaving.flatMap((id) => [gone(deviceKey(userId, id)), gone(ownerKey(id))]),
      ...(event ? [{ Put: { TableName: this.#table, Item: toOutboxItem(toCloudEvent(event, meta)) } }] : []),
    ]);
  }

  async unregister(userId: string, deviceId: string): Promise<void> {
    // First whose it is: if the device changed hands in the meantime, it stays with the new account.
    await this.#deleteIf(ownerKey(deviceId), 'userId = :x', userId);
    await this.#client.send(new DeleteCommand({ TableName: this.#table, Key: deviceKey(userId, deviceId) }));
  }

  async dropRefused(userId: string, { deviceId, pushToken }: Device): Promise<void> {
    if (await this.#deleteIf(deviceKey(userId, deviceId), 'pushToken = :x', pushToken)) await this.#deleteIf(ownerKey(deviceId), 'userId = :x', userId);
  }

  async erase(userId: string): Promise<void> {
    for (const { deviceId } of (await this.account(userId)).devices) await this.unregister(userId, deviceId);
    await this.#client.send(new DeleteCommand({ TableName: this.#table, Key: choicesKey(userId) }));
  }

  async #deleteIf(Key: Key, ConditionExpression: string, value: string): Promise<boolean> {
    try {
      await this.#client.send(new DeleteCommand({ TableName: this.#table, Key, ConditionExpression, ExpressionAttributeValues: { ':x': value } }));
      return true;
    } catch (error) {
      if (failedCondition(error)) return false;
      throw error;
    }
  }

  /** The Idempotency-Key goes first, so that its reason is the first one when the transaction is cancelled. */
  async #transact(idempotency: IdempotencyRecord, writes: ReadonlyArray<object>): Promise<void> {
    const once = { Put: { TableName: this.#table, Item: idempotencyItem(idempotency), ConditionExpression: 'attribute_not_exists(PK)' } };
    try {
      await this.#client.send(new TransactWriteCommand({ TransactItems: [once, ...writes] as never }));
    } catch (error) {
      const reasons = (error as { CancellationReasons?: ReadonlyArray<{ Code?: string }> }).CancellationReasons;
      if (!(error instanceof Error) || error.name !== 'TransactionCanceledException' || !reasons) throw error;
      if (reasons[0]?.Code === 'ConditionalCheckFailed') throw new DuplicateRequestError();
      if (reasons.some(({ Code }) => Code === 'ConditionalCheckFailed' || Code === 'TransactionConflict')) throw new ConcurrentUpdateError();
      throw error;
    }
  }
}
