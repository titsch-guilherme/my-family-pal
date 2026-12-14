import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';

/** Reads a secret string from AWS Secrets Manager. The value stays in memory: never logged, never in a variable. */
export const createSecretReader =
  (client = new SecretsManagerClient({})) =>
  async (secretId: string): Promise<string> => {
    const { SecretString } = await client.send(new GetSecretValueCommand({ SecretId: secretId }));
    if (!SecretString) throw new Error(`Secret ${secretId} has no string value.`);
    return SecretString;
  };
