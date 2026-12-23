import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

/** What the adapters need from `DynamoDBDocumentClient` (allows mocking in tests). */
export interface DocumentClientLike {
  send(command: unknown): Promise<unknown>;
}

/** Real client (credentials and region come from the runtime environment / local profile). */
export const createDocumentClient = (): DocumentClientLike =>
  DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } });
