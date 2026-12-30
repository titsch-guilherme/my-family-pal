// The members of a family that a service keeps from the identity events (`SK=DIRECTORY` of its read table). A deleted
// family leaves a mark, so an event of it that arrives late, by either path of ADR-0094, never brings the members back.
import { PutCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';

export interface DirectoryClient {
  send(command: unknown): Promise<unknown>;
}

const SK = 'DIRECTORY';
const DELETED_SK = 'DIRECTORY#DELETED';
/** Longer than an event can wait in a queue and in its DLQ (14 days). DynamoDB TTL on `expiresAt`. */
const MARK_TTL_S = 30 * 24 * 3600;

/** `conflict`: another version was stored meanwhile. `deleted`: the family is gone for good. */
export type DirectoryWrite = 'stored' | 'conflict' | 'deleted';

interface FamilyItem {
  readonly PK: string;
  readonly SK: string;
  readonly [attribute: string]: unknown;
}

/** Item kept from events alone, with an optimistic version in `versionAttribute`. It is only created while the family exists. */
export const putFamilyItem = async (
  client: DirectoryClient,
  TableName: string,
  item: FamilyItem,
  versionAttribute: string,
  expectedVersion: number | undefined,
): Promise<DirectoryWrite> => {
  const Item = { ...item, [versionAttribute]: (expectedVersion ?? 0) + 1 };
  try {
    if (expectedVersion !== undefined) {
      await client.send(new PutCommand({ TableName, Item, ConditionExpression: `${versionAttribute} = :v`, ExpressionAttributeValues: { ':v': expectedVersion } }));
      return 'stored';
    }
    const ConditionExpression = 'attribute_not_exists(PK)';
    await client.send(
      new TransactWriteCommand({
        TransactItems: [{ ConditionCheck: { TableName, Key: { PK: item.PK, SK: DELETED_SK }, ConditionExpression } }, { Put: { TableName, Item, ConditionExpression } }],
      }),
    );
    return 'stored';
  } catch (error) {
    const { name, CancellationReasons: reasons = [] } = error as { name?: string; CancellationReasons?: { Code?: string }[] };
    if (name === 'ConditionalCheckFailedException') return 'conflict';
    if (name !== 'TransactionCanceledException') throw error;
    if (reasons[0]?.Code === 'ConditionalCheckFailed') return 'deleted';
    if (reasons.some(({ Code }) => Code === 'ConditionalCheckFailed' || Code === 'TransactionConflict')) return 'conflict';
    throw error;
  }
};

export const putFamilyDirectory = (
  client: DirectoryClient,
  TableName: string,
  PK: string,
  content: Readonly<Record<string, unknown>>,
  expectedVersion: number | undefined,
): Promise<DirectoryWrite> => putFamilyItem(client, TableName, { PK, SK, entity: 'Directory', ...content }, 'directoryVersion', expectedVersion);

export const deleteFamilyDirectory = async (client: DirectoryClient, TableName: string, PK: string): Promise<void> => {
  const expiresAt = Math.floor(Date.now() / 1000) + MARK_TTL_S;
  await client.send(
    new TransactWriteCommand({
      TransactItems: [{ Put: { TableName, Item: { PK, SK: DELETED_SK, entity: 'DeletedDirectory', expiresAt } } }, { Delete: { TableName, Key: { PK, SK } } }],
    }),
  );
};
