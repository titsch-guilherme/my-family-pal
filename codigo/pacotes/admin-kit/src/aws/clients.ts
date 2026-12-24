import { CognitoIdentityProviderClient } from '@aws-sdk/client-cognito-identity-provider';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

/** What the adapters need from an AWS client (allows mocking in tests). */
export interface AwsClientLike {
  send(command: unknown): Promise<unknown>;
}

export const createCognitoClient = (): AwsClientLike => new CognitoIdentityProviderClient({}) as unknown as AwsClientLike;

export const createDocumentClient = (): AwsClientLike => DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } });
