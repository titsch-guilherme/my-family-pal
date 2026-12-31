export type StoreKind = 'memory' | 'dynamodb';

export interface Config {
  /** `local` | `test` | `dev` | `prod` (ambiente é parâmetro). */
  readonly env: string;
  readonly store: StoreKind;
  /** Tabela `mfp-<env>-<servico>-write` (injetada pelo IaC). */
  readonly tableName: string | undefined;
  readonly port: number;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
  /** Query side's `-read` table, where the projector keeps the family projection (`READ_TABLE_NAME`). */
  readonly readTableName: string | undefined;
  /** Key of the links and tokens of connected calendars (ADR-0088): KMS in AWS, a random one in local/test. */
  readonly calendarKeyId: string | undefined;
  /** Queue of the calendar synchronization; without it, in local/test, nobody is told. */
  readonly syncQueueUrl: string | undefined;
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
  if (!local && (!vars.CALENDAR_KMS_KEY_ID || !vars.CALENDAR_SYNC_QUEUE_URL)) throw new Error('CALENDAR_KMS_KEY_ID and CALENDAR_SYNC_QUEUE_URL are required outside local/test (ADR-0088).');
  return {
    env,
    store,
    tableName,
    port: Number(vars.PORT ?? 3000),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    readTableName: vars.READ_TABLE_NAME ?? tableName?.replace(/-write$/, '-read'),
    calendarKeyId: vars.CALENDAR_KMS_KEY_ID,
    syncQueueUrl: vars.CALENDAR_SYNC_QUEUE_URL,
  };
};
