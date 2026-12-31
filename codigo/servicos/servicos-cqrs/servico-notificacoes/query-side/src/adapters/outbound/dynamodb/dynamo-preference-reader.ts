import { CHOICES_SK, DEFAULT_CHOICES, DEVICE_PREFIX, familyKey, MEMBER_PREFIX, userKey, type DeviceSummary, type ReminderChoices } from '@mfp/servico-notificacoes-shared';
import { readAll, type DocumentClientLike } from '@mfp/servico-notificacoes-shared/dynamodb';
import type { PreferenceReader } from '../../../ports/preference-reader.ts';

type Item = { readonly SK: string } & Partial<ReminderChoices> & Partial<DeviceSummary>;

/**
 * Reads the only table of the service, with consistent reads: a choice publishes no event (it is in the contract), so
 * there is nothing to project from. The tokens stay in the table: this side never asks for them.
 */
export class DynamoPreferenceReader implements PreferenceReader {
  readonly #client: DocumentClientLike;
  readonly #table: string;

  constructor(client: DocumentClientLike, table: string) {
    this.#client = client;
    this.#table = table;
  }

  async read(userId: string): Promise<ReminderChoices & { readonly devices: ReadonlyArray<DeviceSummary> }> {
    const items = await readAll<Item>(this.#client, this.#table, userKey(userId), '', ['SK', 'chores', 'events', 'hideDetails', 'deviceId', 'platform']);
    const { chores, events, hideDetails } = { ...DEFAULT_CHOICES, ...items.find((item) => item.SK === CHOICES_SK) };
    const devices = items.filter((item) => item.SK.startsWith(DEVICE_PREFIX)) as unknown as ReadonlyArray<DeviceSummary>;
    return { chores, events, hideDetails, devices: devices.map(({ deviceId, platform }) => ({ deviceId, platform })) };
  }

  async isMember(familyId: string, userId: string): Promise<boolean> {
    const members = await readAll<{ readonly userId: string | null; readonly active: boolean }>(this.#client, this.#table, familyKey(familyId), MEMBER_PREFIX, ['userId', 'active']);
    return members.some((m) => m.active && m.userId === userId);
  }
}
