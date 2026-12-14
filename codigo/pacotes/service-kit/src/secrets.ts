/** Reads one string secret by name or ARN. */
export type SecretReader = (secretId: string) => Promise<string>;

type Vars = Readonly<Record<string, string | undefined>>;

/** Secret variables every service reads: the HMAC key of `actor_hash`/`family_hash` (ADR-0014). */
export const DEFAULT_SECRET_VARIABLES = ['PSEUDONYM_SECRET'] as const;

/** Secrets Manager reader of the Lambda (the SDK is loaded only when there is a secret to read). */
export const createSecretsManagerReader = async (): Promise<SecretReader> => {
  const { GetSecretValueCommand, SecretsManagerClient } = await import('@aws-sdk/client-secrets-manager');
  const client = new SecretsManagerClient({});
  return async (secretId) => {
    const result = await client.send(new GetSecretValueCommand({ SecretId: secretId }));
    if (!result.SecretString) throw new Error(`Secret ${secretId} has no string value.`);
    return result.SecretString;
  };
};

/**
 * Cold start of a Lambda: fills each `<NAME>` from Secrets Manager when the IaC passes only `<NAME>_ID`, so the value
 * never sits in the function's configuration (anyone with `lambda:GetFunctionConfiguration` would read it; TRV-009). A
 * value already present (local runs, tests) wins.
 */
export const resolveSecretVariables = async (vars: Vars, names: readonly string[] = DEFAULT_SECRET_VARIABLES, read?: SecretReader): Promise<Vars> => {
  const pending = names.filter((name) => !vars[name] && vars[`${name}_ID`]);
  if (pending.length === 0) return vars;
  const reader = read ?? (await createSecretsManagerReader());
  const values = await Promise.all(pending.map((name) => reader(vars[`${name}_ID`] as string)));
  return { ...vars, ...Object.fromEntries(pending.map((name, index) => [name, values[index]])) };
};
