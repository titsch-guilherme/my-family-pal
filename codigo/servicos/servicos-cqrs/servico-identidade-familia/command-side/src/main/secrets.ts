import { MIN_SIGNING_KEY_LENGTH, MIN_TEST_KEY_LENGTH, type Config } from './config.ts';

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

/**
 * Cold start: reads the sign-up signing key (ADR-0071, section 3) from Secrets Manager, so the value never sits in the
 * function's variables. Local and test runs use the development key of `loadConfig`.
 */
export const withSigningKey = async (config: Config, read?: SecretReader): Promise<Config> => {
  const secretId = config.passwordSignIn.signingKeySecretId;
  if (!secretId) return config;
  const reader = read ?? (await import('../adapters/outbound/secrets/secrets-manager.ts')).createSecretReader();
  const signingKey = await reader(secretId);
  if (signingKey.length < MIN_SIGNING_KEY_LENGTH) throw new Error(`The sign-up signing key needs at least ${MIN_SIGNING_KEY_LENGTH} characters.`);
  return { ...config, passwordSignIn: { ...config.passwordSignIn, signingKey } };
};

/** Every secret of the cold start. */
export const withSecrets = async (config: Config, read?: SecretReader): Promise<Config> => withSigningKey(await withTestAccountKey(config, read), read);
