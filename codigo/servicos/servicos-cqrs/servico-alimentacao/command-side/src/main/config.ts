export type StoreKind = 'memory' | 'dynamodb';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (ambiente é parâmetro). */
  readonly env: string;
  readonly store: StoreKind;
  /** Tabela `mfp-<env>-<servico>-write` (injetada pelo IaC). */
  readonly tableName: string | undefined;
  /** Bus where the commands publish their events themselves (ADR-0019, evolution of 2026-12-28); without it, only the Pipe does. */
  readonly eventBusName?: string | undefined;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
  /** Query side's table, where its projector keeps the family directory (`READ_TABLE_NAME`). */
  readonly readTableName: string | undefined;
  /** Branded products of Open Food Facts (`BRANDED_TABLE_NAME`); an environment without them leaves it out. */
  readonly brandedTableName?: string | undefined;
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
  return {
    env,
    store,
    tableName,
    eventBusName: vars.EVENT_BUS_NAME,
    port: Number(vars.PORT ?? 3000),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    readTableName: vars.READ_TABLE_NAME ?? tableName?.replace(/-write$/, '-read'),
    brandedTableName: vars.BRANDED_TABLE_NAME,
  };
};
