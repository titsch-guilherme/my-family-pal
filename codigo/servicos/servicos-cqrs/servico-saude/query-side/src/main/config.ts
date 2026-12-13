export type StoreKind = 'memory' | 'dynamodb';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (environment is a parameter). */
  readonly env: string;
  readonly store: StoreKind;
  /** Table `mfp-<env>-servico-saude-read` (injected by the IaC). */
  readonly tableName: string | undefined;
  /** Command side's table `mfp-<env>-servico-saude-write`, read by the projector and the active session (`WRITE_TABLE_NAME`). */
  readonly writeTableName: string | undefined;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
  /** `memory` store only: start with the sample family of the prototypes (`SEED_SAMPLE_FAMILY=false` turns it off). */
  readonly seedSampleFamily: boolean;
}

/** Reads the configuration from the environment (Lambda variables set by the IaC) and refuses dangerous combinations. */
export const loadConfig = (vars: Readonly<Record<string, string | undefined>>): Config => {
  const env = vars.SERVICE_ENV ?? 'local';
  const local = env === 'local' || env === 'test';
  const store = (vars.STORE ?? (local ? 'memory' : 'dynamodb')) as StoreKind;
  if (store !== 'memory' && store !== 'dynamodb') throw new Error(`STORE inválido: ${String(store)}`);
  if (store === 'memory' && !local) throw new Error(`STORE=memory só é permitido em local/test (env=${env}).`);
  const tableName = vars.TABLE_NAME;
  if (store === 'dynamodb' && !tableName) throw new Error('TABLE_NAME é obrigatório com STORE=dynamodb.');
  return {
    env,
    store,
    tableName,
    writeTableName: vars.WRITE_TABLE_NAME ?? tableName?.replace(/-read$/, '-write'),
    port: Number(vars.PORT ?? 3001),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    seedSampleFamily: store === 'memory' && vars.SEED_SAMPLE_FAMILY !== 'false',
  };
};
