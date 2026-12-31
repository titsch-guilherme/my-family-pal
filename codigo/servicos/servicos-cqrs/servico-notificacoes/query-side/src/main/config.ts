export type StoreKind = 'memory' | 'dynamodb';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  readonly store: StoreKind;
  /** The only table of the service, `mfp-<env>-notificacoes-write` (injected by the IaC). */
  readonly tableName: string | undefined;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
}

/** Reads the environment configuration (Lambda variables set in IaC) and validates dangerous combinations. */
export const loadConfig = (vars: Readonly<Record<string, string | undefined>>): Config => {
  const env = vars.SERVICE_ENV ?? 'local';
  const local = env === 'local' || env === 'test';
  const store = (vars.STORE ?? (local ? 'memory' : 'dynamodb')) as StoreKind;
  if (store !== 'memory' && store !== 'dynamodb') throw new Error(`Invalid STORE: ${String(store)}`);
  if (store === 'memory' && !local) throw new Error(`STORE=memory is only allowed in local/test (env=${env}).`);
  const tableName = vars.TABLE_NAME;
  if (store === 'dynamodb' && !tableName) throw new Error('TABLE_NAME is required with STORE=dynamodb.');
  return {
    env,
    store,
    tableName,
    port: Number(vars.PORT ?? 3001),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
  };
};
