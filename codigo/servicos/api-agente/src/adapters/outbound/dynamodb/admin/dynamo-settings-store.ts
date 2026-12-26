import { GetCommand, QueryCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import type { IdempotencyRecord, IdempotencyStore } from '@mfp/service-kit';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import type { SettingChange, SettingsInForce, SettingsStore, SettingsUpdate } from '../../../../ports/admin/settings-store.ts';
import type { UsageSettingsReader } from '../../../../ports/usage-settings.ts';
import { settingsOf, type StoredSettings, type UsageSettings } from '../../../../domain/usage-settings.ts';
import type { DocumentClientLike } from '../document-client.ts';

const CURRENT = { PK: 'SETTINGS', SK: 'USAGE' };
const CHANGES = 'SETTINGS#CHANGES';

/** The answer of a command, in the transaction of its change. */
export const idempotencyPut = (TableName: string, record: IdempotencyRecord) => ({
  Put: { TableName, Item: { PK: `IDEMPOTENCY#${record.scope}`, SK: record.key, record, ttl: record.expiresAt }, ConditionExpression: 'attribute_not_exists(PK)' },
});

/** One line of the history. */
export const changePut = (TableName: string, changeId: string, change: SettingChange) => ({
  Put: { TableName, Item: { PK: CHANGES, SK: `${changeId}#${change.field ?? change.setting}`, ...change } },
});

interface StoredItem extends StoredSettings {
  readonly lastChanges?: SettingsInForce['lastChanges'];
  readonly version?: number;
}

const readItem = async (client: DocumentClientLike, table: string): Promise<StoredItem> =>
  ((await client.send(new GetCommand({ TableName: table, Key: CURRENT, ConsistentRead: true }))) as { Item?: StoredItem }).Item ?? {};

/** The settings as the assistant reads them. */
export class DynamoUsageSettingsReader implements UsageSettingsReader {
  readonly #client: DocumentClientLike;
  readonly #tableName: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#tableName = tableName;
  }

  async read(): Promise<UsageSettings> {
    return settingsOf(await readItem(this.#client, this.#tableName));
  }
}

/**
 * In the table of the agent:
 * - the settings in force: `PK=SETTINGS`, `SK=USAGE`, with `version`;
 * - the history, which never expires: `PK=SETTINGS#CHANGES`, `SK=<changeId>#<field>` (time order);
 * - the answers of the commands: `PK=IDEMPOTENCY#<operator>`, `SK=<key>`, with `ttl`.
 */
export class DynamoSettingsStore implements SettingsStore, IdempotencyStore {
  readonly mode = 'transactional';
  readonly #client: DocumentClientLike;
  readonly #tableName: string;

  constructor(client: DocumentClientLike, tableName: string) {
    this.#client = client;
    this.#tableName = tableName;
  }

  async inForce(): Promise<SettingsInForce> {
    const item = await readItem(this.#client, this.#tableName);
    return { settings: settingsOf(item), lastChanges: item.lastChanges ?? {}, version: item.version ?? 0 };
  }

  async update({ settings, lastChanges, version, changeId, changes, idempotency }: SettingsUpdate): Promise<boolean> {
    const TableName = this.#tableName;
    try {
      await this.#client.send(
        new TransactWriteCommand({
          TransactItems: [
            {
              Put: {
                TableName,
                Item: { ...CURRENT, ...settings, lastChanges, version: version + 1 },
                ConditionExpression: version === 0 ? 'attribute_not_exists(PK)' : '#version = :version',
                ...(version === 0 ? {} : { ExpressionAttributeNames: { '#version': 'version' }, ExpressionAttributeValues: { ':version': version } }),
              },
            },
            idempotencyPut(TableName, idempotency),
            ...changes.map((change) => changePut(TableName, changeId, change)),
          ],
        }),
      );
      return true;
    } catch (error) {
      if ((error as Error).name !== 'TransactionCanceledException') throw error;
      const [settingsReason, idempotencyReason] = (error as { CancellationReasons?: ReadonlyArray<{ Code?: string }> }).CancellationReasons ?? [];
      if (idempotencyReason?.Code === 'ConditionalCheckFailed') throw new DuplicateRequestError();
      if (settingsReason?.Code === 'ConditionalCheckFailed' || settingsReason?.Code === 'TransactionConflict') return false;
      throw error;
    }
  }

  async changes(limit: number, cursor?: string): Promise<{ items: SettingChange[]; nextCursor: string | null }> {
    const { Items = [], LastEvaluatedKey } = (await this.#client.send(
      new QueryCommand({
        TableName: this.#tableName,
        KeyConditionExpression: cursor === undefined ? 'PK = :pk' : 'PK = :pk AND SK < :before',
        ExpressionAttributeValues: { ':pk': CHANGES, ...(cursor === undefined ? {} : { ':before': cursor }) },
        ScanIndexForward: false,
        ConsistentRead: true,
        Limit: limit,
      }),
    )) as { Items?: Array<SettingChange & { PK: string; SK: string }>; LastEvaluatedKey?: { SK: string } };
    return { items: Items.map(({ PK: _pk, SK: _sk, ...change }) => change), nextCursor: LastEvaluatedKey?.SK ?? null };
  }

  async find(scope: string, key: string): Promise<IdempotencyRecord | undefined> {
    const { Item } = (await this.#client.send(
      new GetCommand({ TableName: this.#tableName, Key: { PK: `IDEMPOTENCY#${scope}`, SK: key }, ConsistentRead: true }),
    )) as { Item?: { record: IdempotencyRecord } };
    // DynamoDB deletes late.
    return Item && Item.record.expiresAt > Date.now() / 1_000 ? Item.record : undefined;
  }

  save(): Promise<void> {
    return Promise.reject(new Error('The record goes with the change, in `update`.'));
  }
}
