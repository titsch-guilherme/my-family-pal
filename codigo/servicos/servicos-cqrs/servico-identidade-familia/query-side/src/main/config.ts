export type StoreKind = 'memory' | 'dynamodb';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (ambiente é parâmetro). */
  readonly env: string;
  readonly store: StoreKind;
  /** Tabela `mfp-<env>-<servico>-read` (injetada pelo IaC). */
  readonly tableName: string | undefined;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
  /** Command side's table, read by the projector (`WRITE_TABLE_NAME`, injected by the IaC). */
  readonly writeTableName: string | undefined;
}

/** Lê a configuração do ambiente (variáveis do Lambda definidas no IaC) e valida combinações perigosas. */
export const loadConfig = (vars: Readonly<Record<string, string | undefined>>): Config => {
  const env = vars.SERVICE_ENV ?? 'local';
  const local = env === 'local' || env === 'test';
  const store = (vars.STORE ?? (local ? 'memory' : 'dynamodb')) as StoreKind;
  if (store !== 'memory' && store !== 'dynamodb') throw new Error(`STORE inválido: ${String(store)}`);
  if (store === 'memory' && !local) throw new Error(`STORE=memory só é permitido em local/test (env=${env}).`);
  const tableName = vars.TABLE_NAME;
  if (store === 'dynamodb' && !tableName) throw new Error('TABLE_NAME é obrigatório com STORE=dynamodb.');
  const writeTableName = vars.WRITE_TABLE_NAME ?? tableName?.replace(/-read$/, '-write');
  return {
    env,
    store,
    tableName,
    port: Number(vars.PORT ?? 3001),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    writeTableName,
  };
};
