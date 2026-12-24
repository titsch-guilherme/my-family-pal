import { CognitoIdentityProviderClient } from '@aws-sdk/client-cognito-identity-provider';

/** What the adapters need from the Cognito client (allows mocking in tests). */
export interface CognitoClientLike {
  send(command: unknown): Promise<unknown>;
}

export const createCognitoClient = (): CognitoClientLike => new CognitoIdentityProviderClient({}) as unknown as CognitoClientLike;
