// Erasure of what a service keeps about a family that was deleted (RN-IDF-FAMILIA-009, RNF-PRIV-006): every item of its
// partitions, the outbox included. The event comes minutes late on purpose, so what was under way has already landed.
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { BatchWriteCommand, DynamoDBDocumentClient, QueryCommand } from '@aws-sdk/lib-dynamodb';
import type { CloudEvent } from '@mfp/contracts';
import { eventLambda, type Variables } from './event-lambda.ts';
import { DELETED_SK, deleteFamilyDirectory } from './family-directory.ts';

export interface ErasureClient {
  send(command: unknown): Promise<unknown>;
}

interface Key {
  readonly PK: string;
  readonly SK: string;
}

const BATCH = 25;
const PARALLEL = 4;
const ATTEMPTS = 8;
const FAMILY_DELETED = /^mfp\.family\.FamilyDeleted\.v\d+$/;

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Deletes items by key, 25 at a time, and sends again what the table did not take. */
export const deleteItems = async (client: ErasureClient, TableName: string, keys: ReadonlyArray<Key>, wait = pause): Promise<void> => {
  const deleteBatch = async (batch: ReadonlyArray<Key>): Promise<void> => {
    let left: unknown[] = batch.map(({ PK, SK }) => ({ DeleteRequest: { Key: { PK, SK } } }));
    for (let attempt = 1; left.length > 0; attempt += 1) {
      if (attempt > ATTEMPTS) throw new Error('The table left items to delete.');
      if (attempt > 1) await wait(25 * 2 ** attempt * (0.5 + Math.random()));
      const out = (await client.send(new BatchWriteCommand({ RequestItems: { [TableName]: left } as never }))) as { UnprocessedItems?: Record<string, unknown[]> };
      left = out.UnprocessedItems?.[TableName] ?? [];
    }
  };
  const batches = Array.from({ length: Math.ceil(keys.length / BATCH) }, (_, i) => keys.slice(i * BATCH, (i + 1) * BATCH));
  for (let i = 0; i < batches.length; i += PARALLEL) await Promise.all(batches.slice(i, i + PARALLEL).map(deleteBatch));
};

/** Page by page, so that a run cut short has already erased something and the next one goes on from there. */
const erasePartition = async (client: ErasureClient, TableName: string, PK: string, keeps: (SK: string) => boolean): Promise<void> => {
  let start: Record<string, unknown> | undefined;
  do {
    const page = (await client.send(
      new QueryCommand({ TableName, KeyConditionExpression: 'PK = :pk', ExpressionAttributeValues: { ':pk': PK }, ProjectionExpression: 'PK, SK', ConsistentRead: true, ...(start ? { ExclusiveStartKey: start } : {}) }),
    )) as { Items?: Key[]; LastEvaluatedKey?: Record<string, unknown> };
    await deleteItems(client, TableName, (page.Items ?? []).filter(({ SK }) => !keeps(SK)));
    start = page.LastEvaluatedKey;
  } while (start);
};

export interface FamilyErasureOptions {
  /** Every table with a partition `FAMILY#<familyId>`. */
  readonly tables: ReadonlyArray<string>;
  /** The one of them with the members of the family, which keeps the mark of the deleted family. */
  readonly directoryTable: string;
  /**
   * What the service keeps outside the partition of the family, erased first because the partition is what leads to it.
   * Answers the kinds (`SK=<KIND>#…`) something else still needs: they stay, and the event is tried again.
   */
  readonly before?: (familyId: string) => Promise<ReadonlyArray<string>>;
}

export type ErasureOutcome = 'erased' | 'ignored';

/** Reaction to `FamilyDeleted`. Erasing again what is already gone changes nothing. */
export const createFamilyErasure =
  (client: ErasureClient, { tables, directoryTable, before }: FamilyErasureOptions) =>
  async ({ type, data, familyid }: Pick<CloudEvent, 'type' | 'data' | 'familyid'>): Promise<ErasureOutcome> => {
    if (!FAMILY_DELETED.test(type)) return 'ignored';
    const { familyId } = (data ?? {}) as { readonly familyId?: unknown };
    // What is erased does not come back: an event that is not consistent about its family erases nothing.
    if (typeof familyId !== 'string' || familyId === '' || familyid !== familyId) throw new Error('FamilyDeleted without familyId, or with another one in the envelope.');
    const PK = `FAMILY#${familyId}`;
    await deleteFamilyDirectory(client, directoryTable, PK);
    const needed = (await before?.(familyId)) ?? [];
    for (const table of tables) await erasePartition(client, table, PK, (SK) => (table === directoryTable && SK === DELETED_SK) || needed.includes(SK.split('#', 1)[0] as string));
    if (needed.length > 0) throw new Error(`Still needed, to erase in the next try: ${needed.join(', ')}.`);
    return 'erased';
  };

/** SQS (rule `mfp.family.FamilyDeleted.*`, 15 minutes late) -> the tables of the service. */
export const dataErasureLambda = (serviceName: string, options: (variables: Variables, client: ErasureClient) => FamilyErasureOptions) =>
  eventLambda('data-erasure', serviceName, (variables) => {
    const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
    return createFamilyErasure(client, options(variables, client));
  });

/** Options of a service with a write table and a read table, the members in the second one. */
export const writeAndReadTables = ({ TABLE_NAME, READ_TABLE_NAME }: Variables): FamilyErasureOptions => {
  if (!TABLE_NAME || !READ_TABLE_NAME) throw new Error('TABLE_NAME and READ_TABLE_NAME are required by the data erasure.');
  return { tables: [TABLE_NAME, READ_TABLE_NAME], directoryTable: READ_TABLE_NAME };
};
