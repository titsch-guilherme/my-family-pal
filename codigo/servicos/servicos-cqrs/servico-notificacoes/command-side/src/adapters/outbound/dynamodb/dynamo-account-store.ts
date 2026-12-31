import { DeleteCommand, GetCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import type { IdempotencyRecord } from '@mfp/service-kit';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import { ACCESS_SK, choicesKey, DEFAULT_CHOICES, DEVICE_PREFIX, deviceKey, ownerKey, userAccessKey, userKey, type Key, type ReminderChoices } from '@mfp/servico-notificacoes-shared';
import { readAll, type DocumentClientLike } from '@mfp/servico-notificacoes-shared/dynamodb';
import type { Device } from '../../../domain/reminder.ts';
import { ConcurrentUpdateError, type Account, type AccountStore, type Registration } from '../../../ports/account-store.ts';
import { toCloudEvent, toOutboxItem } from '../outbox/cloud-event.ts';
import { putAccess, type Access } from './access.ts';
import { idempotencyItem } from './dynamo-idempotency-store.ts';

type StoredChoices = Key & ReminderChoices & { readonly version: number };

/** Why each write of a cancelled transaction was refused; `undefined` for any other error. */
const cancellationCodes = (error: unknown): ReadonlyArray<string | undefined> | undefined =>
  error instanceof Error && error.name === 'TransactionCanceledException' ? (error as { CancellationReasons?: ReadonlyArray<{ Code?: string }> }).CancellationReasons?.map(({ Code }) => Code) : undefined;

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
      blocked: items.some((item) => item.SK === ACCESS_SK && (item as unknown as Access).blocked),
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
      ...leaving.flatMap((id) => [
        gone(deviceKey(userId, id)),
        { Delete: { TableName: this.#table, Key: ownerKey(id), ConditionExpression: 'attribute_not_exists(PK) OR userId = :u', ExpressionAttributeValues: { ':u': userId } } },
      ]),
      ...(event ? [{ Put: { TableName: this.#table, Item: toOutboxItem(toCloudEvent(event, meta)) } }] : []),
    ]);
  }

  async unregister(userId: string, deviceId: string): Promise<void> {
    await this.#release(userId, deviceId);
  }

  async dropRefused(userId: string, { deviceId, pushToken }: Device): Promise<void> {
    // Somebody writing it at this moment: it has another token, or the next reminder finds it refused again.
    await this.#release(userId, deviceId, ['pushToken = :x', pushToken]).catch((error: unknown) => {
      if (!(error instanceof ConcurrentUpdateError)) throw error;
    });
  }

  async endSessions(userId: string, at: string): Promise<void> {
    const before = (await this.account(userId)).devices.filter(({ registeredAt }) => registeredAt <= at);
    for (const { deviceId, registeredAt } of before) await this.#release(userId, deviceId, ['registeredAt = :x', registeredAt]);
  }

  async setBlocked(userId: string, blocked: boolean, order: string): Promise<void> {
    await putAccess(this.#client, this.#table, userAccessKey(userId), blocked, order);
  }

  async erase(userId: string): Promise<void> {
    for (const { deviceId } of (await this.account(userId)).devices) await this.#release(userId, deviceId);
    for (const key of [choicesKey(userId), userAccessKey(userId)]) await this.#client.send(new DeleteCommand({ TableName: this.#table, Key: key }));
  }

  /**
   * The device and whose it is leave together or not at all: apart, one of them could stay behind and the next account
   * on the device would get the reminders of this one. Nothing happens when it is of somebody else by now.
   */
  async #release(userId: string, deviceId: string, still?: readonly [condition: string, value: string]): Promise<void> {
    const gone = (Key: Key, ConditionExpression: string, value: string) => ({ Delete: { TableName: this.#table, Key, ConditionExpression, ExpressionAttributeValues: { ':x': value } } });
    const device = deviceKey(userId, deviceId);
    const writes = [gone(ownerKey(deviceId), 'userId = :x', userId), still ? gone(device, ...still) : { Delete: { TableName: this.#table, Key: device } }];
    try {
      await this.#client.send(new TransactWriteCommand({ TransactItems: writes }));
    } catch (error) {
      const codes = cancellationCodes(error);
      if (codes?.includes('ConditionalCheckFailed')) return;
      if (codes?.includes('TransactionConflict')) throw new ConcurrentUpdateError();
      throw error;
    }
  }

  /** The Idempotency-Key goes first, so that its reason is the first one when the transaction is cancelled. */
  async #transact(idempotency: IdempotencyRecord, writes: ReadonlyArray<object>): Promise<void> {
    const once = { Put: { TableName: this.#table, Item: idempotencyItem(idempotency), ConditionExpression: 'attribute_not_exists(PK)' } };
    try {
      await this.#client.send(new TransactWriteCommand({ TransactItems: [once, ...writes] as never }));
    } catch (error) {
      const codes = cancellationCodes(error);
      if (codes?.[0] === 'ConditionalCheckFailed') throw new DuplicateRequestError();
      if (codes?.some((code) => code === 'ConditionalCheckFailed' || code === 'TransactionConflict')) throw new ConcurrentUpdateError();
      throw error;
    }
  }
}
