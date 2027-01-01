// Erasure of what a service keeps about a family that was deleted (RN-IDF-FAMILIA-009, RNF-PRIV-006): every item of its
// partitions, the outbox included. Or only about a member who is no longer in it (RN-IDF-FAMILIA-008, RN-IDF-AUTH-010). The event comes minutes late on purpose, so what was under way has already landed.
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { BatchWriteCommand, DynamoDBDocumentClient, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import type { CloudEvent } from '@mfp/contracts';
import { eventLambda, type Variables } from './event-lambda.ts';
import { DELETED_SK, DIRECTORY_SK, deleteFamilyDirectory } from './family-directory.ts';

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
/** Whoever deletes the account leaves the family first. The id of a member is never used again. */
const MEMBER_GONE = /^mfp\.family\.Member(Left|Removed)\.v\d+$/;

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

export interface StoredItem extends Key {
  readonly version?: number;
  readonly [attribute: string]: unknown;
}

/** Whether the data of an event name the member, alone or with others. Who did something (`…By`) does not count (PQ-215). */
const names = (data: unknown, memberId: string): boolean =>
  data === memberId || (typeof data === 'object' && data !== null && Object.entries(data).some(([key, value]) => !key.endsWith('By') && names(value, memberId)));

/**
 * Whether the item is of the member alone: the id in its key starts with theirs (`<KIND>#<memberId>…`), or its content is
 * about them. An event of the outbox goes as soon as it names them: it was already published, and nobody reads it again.
 */
export const isOfMember = (item: StoredItem, memberId: string): boolean => {
  const about = (content: unknown) => (content as { readonly memberId?: unknown } | null | undefined)?.memberId === memberId;
  const { data, detail } = item as { readonly data?: unknown; readonly detail?: { readonly data?: unknown } };
  return item.SK.split('#')[1] === memberId || about(item) || about(data) || names(detail?.data, memberId);
};

/** Each item of the family: of the member alone it goes, and a shared one is written again without them. */
const eraseMember = async (client: ErasureClient, TableName: string, PK: string, memberId: string, without: MemberErasure): Promise<void> => {
  let start: Record<string, unknown> | undefined;
  do {
    const page = (await client.send(
      new QueryCommand({ TableName, KeyConditionExpression: 'PK = :pk', ExpressionAttributeValues: { ':pk': PK }, ConsistentRead: true, ...(start ? { ExclusiveStartKey: start } : {}) }),
    )) as { Items?: StoredItem[]; LastEvaluatedKey?: Record<string, unknown> };
    const left = (page.Items ?? []).map((item) => [item, without(item, memberId)] as const);
    await deleteItems(client, TableName, left.flatMap(([item, after]) => (after === undefined ? [item] : [])));
    for (const [item, after] of left) {
      if (!after || after === item) continue;
      // Somebody may be changing it: the condition fails, and the event is tried again.
      await client.send(new PutCommand({ TableName, Item: after, ConditionExpression: 'version = :v', ExpressionAttributeValues: { ':v': item.version } }));
    }
    start = page.LastEvaluatedKey;
  } while (start);
};

/**
 * Whether the service still has the member as active. What is erased does not come back, and a projector that is late
 * still lets their commands in, which would leave something behind for ever.
 */
const isActive = async (client: ErasureClient, TableName: string, PK: string, memberId: string): Promise<boolean> => {
  const { Items: [item] = [] } = (await client.send(
    new QueryCommand({ TableName, KeyConditionExpression: 'PK = :pk AND SK = :sk', ExpressionAttributeValues: { ':pk': PK, ':sk': DIRECTORY_SK }, ConsistentRead: true }),
  )) as { Items?: StoredItem[] };
  if (!item) return false;
  // Each service keeps the directory its own way: in the item, or in an attribute of it.
  const { members } = (item['directory'] ?? item) as { readonly members?: ReadonlyArray<{ readonly memberId: string; readonly status: string }> };
  if (!Array.isArray(members)) throw new Error('DIRECTORY without members.');
  return members.some((member) => member.memberId === memberId && member.status === 'active');
};

/** What is left of an item without a member: nothing, the same item, or another one in its place. */
export type MemberErasure = (item: StoredItem, memberId: string) => StoredItem | undefined;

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
  /** Also reacts to a member who left or was removed. */
  readonly withoutMember?: MemberErasure;
  /** What the service changes by its own commands, before anything is erased. It runs in every try, so what is done stays as it is. */
  readonly beforeMember?: (familyId: string, memberId: string) => Promise<void>;
  /** What follows from the items written again without a member. It runs in every try, so it has to give the same twice. */
  readonly afterMember?: (familyId: string) => Promise<void>;
}

export type ErasureOutcome = 'erased' | 'ignored';

/** Reaction to `FamilyDeleted` and, with `withoutMember`, to `MemberLeft` and `MemberRemoved`. Erasing again what is already gone changes nothing. */
export const createFamilyErasure =
  (client: ErasureClient, { tables, directoryTable, before, withoutMember, beforeMember, afterMember }: FamilyErasureOptions) =>
  async ({ type, data, familyid }: Pick<CloudEvent, 'type' | 'data' | 'familyid'>): Promise<ErasureOutcome> => {
    if (withoutMember && MEMBER_GONE.test(type)) {
      const { memberId } = (data ?? {}) as { readonly memberId?: unknown };
      if (typeof memberId !== 'string' || memberId === '' || !familyid) throw new Error('Event of a member without memberId or family.');
      const PK = `FAMILY#${familyid}`;
      if (await isActive(client, directoryTable, PK, memberId)) throw new Error('The member is still active in the family: nothing was erased.');
      await beforeMember?.(familyid, memberId);
      for (const table of tables) await eraseMember(client, table, PK, memberId, withoutMember);
      await afterMember?.(familyid);
      return 'erased';
    }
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
