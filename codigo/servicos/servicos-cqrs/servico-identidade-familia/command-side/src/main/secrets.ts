import { MIN_TEST_KEY_LENGTH, type Config } from './config.ts';

export type SecretReader = (secretId: string) => Promise<string>;

/**
 * Cold start of the Lambda: reads the key of the E2E test account API from Secrets Manager (ADR-0066), so the value
 * never sits in the function's environment variables. Without `TEST_ACCOUNT_KEY_SECRET_ID` (local and tests, where the
 * key comes from `TEST_ACCOUNT_KEY`) or without the capability, the configuration is returned as it is.
 */
export const withTestAccountKey = async (config: Config, read?: SecretReader): Promise<Config> => {
  const secretId = config.testAccounts?.keySecretId;
  if (!config.testAccounts || !secretId) return config;
  const reader = read ?? (await import('../adapters/outbound/secrets/secrets-manager.ts')).createSecretReader();
  const key = await reader(secretId);
  if (key.length < MIN_TEST_KEY_LENGTH) throw new Error(`The test account key in Secrets Manager needs at least ${MIN_TEST_KEY_LENGTH} characters.`);
  return { ...config, testAccounts: { ...config.testAccounts, key } };
};
