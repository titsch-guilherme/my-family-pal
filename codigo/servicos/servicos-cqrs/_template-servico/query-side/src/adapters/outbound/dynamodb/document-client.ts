import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

/** O que os adaptadores precisam do `DynamoDBDocumentClient` (permite mock nos testes). */
export interface DocumentClientLike {
  send(command: unknown): Promise<unknown>;
}

/** Cliente real (credenciais e região vêm do ambiente Lambda / perfil local). */
export const createDocumentClient = (): DocumentClientLike =>
  DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } });
