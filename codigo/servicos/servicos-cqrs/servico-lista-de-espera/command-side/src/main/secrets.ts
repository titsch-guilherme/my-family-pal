/** Secret variables the service reads from Secrets Manager when the IaC passes only their id (`<NAME>_ID`). */
const SECRET_VARIABLES = ['WAITLIST_SECRET', 'PSEUDONYM_SECRET'] as const;

type Vars = Readonly<Record<string, string | undefined>>;

/**
 * Fills `WAITLIST_SECRET` and `PSEUDONYM_SECRET` from Secrets Manager at cold start, so their values never sit in the
 * Lambda configuration (anyone with `lambda:GetFunctionConfiguration` would read them and could forge links). A value
 * already present (local runs) wins; the AWS SDK is only loaded when there is an id to read.
 */
export const resolveSecrets = async (vars: Vars, read?: (secretId: string) => Promise<string>): Promise<Vars> => {
  const pending = SECRET_VARIABLES.filter((name) => !vars[name] && vars[`${name}_ID`]);
  if (pending.length === 0) return vars;
  const reader = read ?? (await import('../adapters/outbound/secrets/secrets-manager.ts')).createSecretReader();
  const values = await Promise.all(pending.map((name) => reader(vars[`${name}_ID`] as string)));
  return { ...vars, ...Object.fromEntries(pending.map((name, index) => [name, values[index]])) };
};
