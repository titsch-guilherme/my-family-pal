import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';

/** Reads a string secret by name or ARN (once per Lambda instance, at cold start). */
export const createSecretReader = (client = new SecretsManagerClient({})) => async (secretId: string): Promise<string> => {
  const result = await client.send(new GetSecretValueCommand({ SecretId: secretId }));
  if (!result.SecretString) throw new Error(`Secret ${secretId} has no string value.`);
  return result.SecretString;
};
