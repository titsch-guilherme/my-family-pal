import { DeleteCommand, GetCommand, PutCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { deleteFamilyDirectory, whileFamilyExists } from '@mfp/service-kit/family-directory';
import { cancellationCodes, sendPastConflicts } from '@mfp/service-kit/transactions';
import { familyAccessKey, familyKey, MEMBER_PREFIX, memberKey, reminderKey, sentKey } from '@mfp/servico-notificacoes-shared';
import { readAll, type DocumentClientLike } from '@mfp/servico-notificacoes-shared/dynamodb';
import type { Member, Reminder } from '../../../domain/reminder.ts';
import type { ReminderStore } from '../../../ports/reminder-store.ts';
import { putAccess, type Access } from './access.ts';

type Stored<T> = T & { readonly PK: string; readonly SK: string; readonly entity: string };

const withoutKeys = <T>({ PK: _pk, SK: _sk, entity: _entity, ...rest }: Stored<T>): T => rest as T;

export class DynamoReminderStore implements ReminderStore {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  async members(familyId: string): Promise<ReadonlyArray<Member>> {
    return (await readAll<Member>(this.#client, this.#table, familyKey(familyId), MEMBER_PREFIX)).map(({ memberId, userId, active }) => ({ memberId, userId, active }));
  }

  async saveMember(familyId: string, member: Member, order: string): Promise<void> {
    const Item = { ...memberKey(familyId, member.memberId), entity: 'Member', ...member, changeOrder: order };
    const Put = { TableName: this.#table, Item, ConditionExpression: 'attribute_not_exists(PK) OR changeOrder < :x', ExpressionAttributeValues: { ':x': order } };
    try {
      await sendPastConflicts(this.#client, new TransactWriteCommand({ TransactItems: [whileFamilyExists(this.#table, familyKey(familyId)), { Put }] }));
    } catch (error) {
      if (!cancellationCodes(error).includes('ConditionalCheckFailed')) throw error;
    }
  }

  async deleteMembers(familyId: string): Promise<void> {
    // The mark first: from then on no late event brings a member back.
    await deleteFamilyDirectory(this.#client, this.#table, familyKey(familyId));
    for (const { memberId } of await this.members(familyId)) await this.#client.send(new DeleteCommand({ TableName: this.#table, Key: memberKey(familyId, memberId) }));
  }

  async isBlocked(familyId: string): Promise<boolean> {
    const { Item } = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: familyAccessKey(familyId), ConsistentRead: true }))) as { Item?: Access };
    return Item?.blocked === true;
  }

  async setBlocked(familyId: string, blocked: boolean, order: string): Promise<void> {
    await putAccess(this.#client, this.#table, familyAccessKey(familyId), blocked, order);
  }

  async reminder(familyId: string, reminderId: string): Promise<Reminder | undefined> {
    const { Item } = (await this.#client.send(new GetCommand({ TableName: this.#table, Key: reminderKey(familyId, reminderId), ConsistentRead: true }))) as { Item?: Stored<Reminder> };
    return Item && withoutKeys(Item);
  }

  async save(reminder: Reminder): Promise<{ readonly saved: boolean; readonly before?: Reminder }> {
    // The same event again passes: what comes after the write may not have been done.
    const out = await this.#put({ ...reminderKey(reminder.familyId, reminder.reminderId), entity: 'Reminder', ...reminder }, 'attribute_not_exists(PK) OR lastEventId <= :x', reminder.lastEventId);
    return out ? { saved: true, ...(out.Attributes ? { before: withoutKeys(out.Attributes as Stored<Reminder>) } : {}) } : { saved: false };
  }

  async claim({ familyId, reminderId, fireAt, expiresAt }: Reminder, deviceId: string): Promise<boolean> {
    return (await this.#put({ ...sentKey(familyId, reminderId, fireAt, deviceId), entity: 'Sent', expiresAt }, 'attribute_not_exists(PK)')) !== undefined;
  }

  async release({ familyId, reminderId, fireAt }: Reminder, deviceId: string): Promise<void> {
    await this.#client.send(new DeleteCommand({ TableName: this.#table, Key: sentKey(familyId, reminderId, fireAt, deviceId) }));
  }

  /** `undefined` when the condition does not hold. */
  async #put(Item: object, ConditionExpression: string, value?: string): Promise<{ Attributes?: object } | undefined> {
    try {
      return (await this.#client.send(
        new PutCommand({ TableName: this.#table, Item, ConditionExpression, ReturnValues: 'ALL_OLD', ...(value === undefined ? {} : { ExpressionAttributeValues: { ':x': value } }) }),
      )) as { Attributes?: object };
    } catch (error) {
      if (error instanceof Error && error.name === 'ConditionalCheckFailedException') return undefined;
      throw error;
    }
  }
}
