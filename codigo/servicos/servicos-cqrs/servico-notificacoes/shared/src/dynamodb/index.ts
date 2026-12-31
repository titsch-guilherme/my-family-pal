import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand } from '@aws-sdk/lib-dynamodb';

/** What the adapters need from `DynamoDBDocumentClient` (the tests and the memory store pass another one). */
export interface DocumentClientLike {
  send(command: unknown): Promise<unknown>;
}

/** Real client: credentials and region come from the Lambda environment or the local profile. */
export const createDocumentClient = (): DocumentClientLike =>
  DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } });

/** Every item of a partition whose sort key starts with `prefix`, read consistently; `fields` leaves the others in the table. */
export const readAll = async <T>(client: DocumentClientLike, table: string, pk: string, prefix = '', fields?: ReadonlyArray<string>): Promise<T[]> => {
  const items: T[] = [];
  let ExclusiveStartKey: Record<string, unknown> | undefined;
  do {
    const page = (await client.send(
      new QueryCommand({
        TableName: table,
        ConsistentRead: true,
        KeyConditionExpression: prefix ? 'PK = :pk AND begins_with(SK, :sk)' : 'PK = :pk',
        ExpressionAttributeValues: { ':pk': pk, ...(prefix ? { ':sk': prefix } : {}) },
        ...(fields ? { ProjectionExpression: fields.map((_, i) => `#f${i}`).join(', '), ExpressionAttributeNames: Object.fromEntries(fields.map((f, i) => [`#f${i}`, f])) } : {}),
        ...(ExclusiveStartKey ? { ExclusiveStartKey } : {}),
      }),
    )) as { Items?: T[]; LastEvaluatedKey?: Record<string, unknown> };
    items.push(...(page.Items ?? []));
    ExclusiveStartKey = page.LastEvaluatedKey;
  } while (ExclusiveStartKey);
  return items;
};
