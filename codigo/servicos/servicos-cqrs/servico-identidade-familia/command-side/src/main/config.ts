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
  /** Terms of Use / Privacy Policy version in force (RN-IDF-AUTH-011; texts still to be written, PQ-051). */
  readonly termsVersion: string;
  /** Origin of invite links (RN-IDF-CONVITE-006): the environment's own domain. */
  readonly inviteBaseUrl: string;
}

/** Placeholder version until the texts exist (PQ-051); the clients send the version they showed. */
export const DEFAULT_TERMS_VERSION = 'terms-draft-2026-12';

const INVITE_ORIGINS: Readonly<Record<string, string>> = {
  prod: 'https://my-family-pal.com',
  dev: 'https://dev.my-family-pal.com',
  local: 'http://localhost:4000',
  test: 'https://test.my-family-pal.invalid',
};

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
    port: Number(vars.PORT ?? 3000),
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
    termsVersion: vars.TERMS_VERSION ?? DEFAULT_TERMS_VERSION,
    inviteBaseUrl: vars.INVITE_BASE_URL ?? INVITE_ORIGINS[env] ?? INVITE_ORIGINS.dev ?? '',
  };
};
